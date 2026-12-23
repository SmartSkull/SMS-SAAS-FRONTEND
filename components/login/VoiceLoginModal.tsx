'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Mic, MicOff, Search, UserCheck, X } from 'lucide-react';
import { api, endpoints, getImageUrl } from '@/lib/api';
import { auth } from '@/lib/auth';
import type { ApiResponse } from '@/types';

type StudentSuggestion = {
  student_id: string;
  firstname: string;
  lastname: string;
  image?: string | null;
  class?: string | null;
};

type Phase = 'intro' | 'searching' | 'select' | 'password' | 'submitting' | 'success' | 'error' | 'manual';

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * iOS Safari only lets speech recognition start from a direct user gesture and
 * shares the audio session with speech synthesis, so listening needs a tap.
 */
function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
}

const FATAL_SPEECH_CODES = ['not-allowed', 'service-not-allowed', 'audio-capture', 'unsupported', 'start-failed'];

const AFRICAN_VOICE_HINTS = [
  'nigerian',
  'nigeria',
  'ezinne',
  'abeo',
  'africa',
  'african',
  'south africa',
  'kenya',
  'ghana',
  'naija',
];
const AFRICAN_LANG_PREFIXES = ['en-ng', 'en-za', 'en-ke', 'en-gh'];

let cachedVoices: SpeechSynthesisVoice[] = [];

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list.length) cachedVoices = list;
  } catch {
    /* ignore */
  }
  return cachedVoices;
}

/**
 * Prefer a Nigerian / African English voice if the device offers one, then
 * African English locales, then British English, then any English voice.
 */
function pickAfricanVoice(): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;
  const langOf = (v: SpeechSynthesisVoice) => (v.lang || '').toLowerCase().replace('_', '-');
  const labelOf = (v: SpeechSynthesisVoice) => `${v.name || ''} ${v.lang || ''}`.toLowerCase();

  const nigerian = voices.find(
    v =>
      langOf(v) === 'en-ng' ||
      (langOf(v).startsWith('en') && AFRICAN_VOICE_HINTS.some(hint => labelOf(v).includes(hint))),
  );
  if (nigerian) return nigerian;

  const african = voices.find(v => AFRICAN_LANG_PREFIXES.some(prefix => langOf(v).startsWith(prefix)));
  if (african) return african;

  const british = voices.find(v => langOf(v).startsWith('en-gb'));
  if (british) return british;

  return voices.find(v => langOf(v).startsWith('en')) ?? null;
}

const NUMBER_WORDS: Record<string, number> = {
  one: 0, first: 0,
  two: 1, second: 1,
  three: 2, third: 2,
  four: 3, fourth: 3,
  five: 4, fifth: 4,
  six: 5, sixth: 5,
  seven: 6, seventh: 6,
  eight: 7, eighth: 7,
};

function errorCode(err: unknown): string {
  return (err as { code?: string })?.code ?? '';
}

function parseSelection(text: string, matches: StudentSuggestion[]): number | null {
  const t = text.toLowerCase().trim();
  const digit = t.match(/\b([1-8])\b/);
  if (digit) {
    const index = Number(digit[1]) - 1;
    return index >= 0 && index < matches.length ? index : null;
  }
  for (const [word, index] of Object.entries(NUMBER_WORDS)) {
    if (new RegExp(`\\b${word}\\b`).test(t) && index < matches.length) return index;
  }
  for (let i = 0; i < matches.length; i++) {
    const first = (matches[i].firstname || '').trim().toLowerCase();
    const last = (matches[i].lastname || '').trim().toLowerCase();
    if ((first && t.includes(first)) || (last.length > 2 && t.includes(last))) return i;
  }
  return null;
}

function normalizeLetters(value: string): string {
  return value.toLowerCase().replace(/[^a-z]/g, '');
}

function bigrams(value: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < value.length - 1; i++) out.push(value.slice(i, i + 2));
  return out;
}

/** Dice bigram similarity between two strings (0..1). */
function similarity(a: string, b: string): number {
  const x = normalizeLetters(a);
  const y = normalizeLetters(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (x.length >= 3 && y.length >= 3 && (x.includes(y) || y.includes(x))) {
    const ratio = Math.min(x.length, y.length) / Math.max(x.length, y.length);
    return Math.max(0.6, ratio);
  }
  const bx = bigrams(x);
  const by = bigrams(y);
  if (!bx.length || !by.length) return 0;
  const counts = new Map<string, number>();
  for (const g of bx) counts.set(g, (counts.get(g) ?? 0) + 1);
  let overlap = 0;
  for (const g of by) {
    const c = counts.get(g) ?? 0;
    if (c > 0) {
      overlap++;
      counts.set(g, c - 1);
    }
  }
  return (2 * overlap) / (bx.length + by.length);
}

function scoreCandidate(spoken: string, student: StudentSuggestion): number {
  const full = `${student.firstname} ${student.lastname}`.trim();
  const reversed = `${student.lastname} ${student.firstname}`.trim();
  const direct = Math.max(similarity(spoken, full), similarity(spoken, reversed));
  const spokenTokens = spoken.toLowerCase().split(/\s+/).filter(t => t.length >= 2);
  if (!spokenTokens.length) return direct;
  const candidateWords = full.toLowerCase().split(/\s+/).filter(Boolean);
  let total = 0;
  for (const token of spokenTokens) {
    let best = 0;
    for (const word of candidateWords) best = Math.max(best, similarity(token, word));
    total += best;
  }
  return Math.max(direct, total / spokenTokens.length);
}

interface VoiceLoginModalProps {
  open: boolean;
  onClose: () => void;
  schoolSlug?: string;
  primary: string;
  gradient: string;
  shadow: string;
}

export function VoiceLoginModal({ open, onClose, schoolSlug, primary, gradient, shadow }: VoiceLoginModalProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('intro');
  const [status, setStatus] = useState('');
  const [transcript, setTranscript] = useState('');
  const [suggestions, setSuggestions] = useState<StudentSuggestion[]>([]);
  const [selected, setSelected] = useState<StudentSuggestion | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [voiceOk, setVoiceOk] = useState(true);
  const [voiceLabel, setVoiceLabel] = useState('');
  const [awaitingTap, setAwaitingTap] = useState(false);

  // Typing fallback
  const [manualName, setManualName] = useState('');
  const [manualSurname, setManualSurname] = useState('');
  const [manualMatches, setManualMatches] = useState<StudentSuggestion[]>([]);
  const [manualSelected, setManualSelected] = useState<StudentSuggestion | null>(null);
  const [manualBusy, setManualBusy] = useState(false);
  const [manualError, setManualError] = useState('');

  const runRef = useRef(0);
  const openRef = useRef(open);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const selectionRef = useRef<((index: number) => void) | null>(null);
  const tapRef = useRef<{ resolve: (text: string) => void; reject: (err: unknown) => void } | null>(null);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Preload the device's TTS voices (they arrive asynchronously in Chrome) and
  // refresh when the browser finishes loading them.
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const sync = () => {
      refreshVoices();
      const voice = pickAfricanVoice();
      setVoiceLabel(voice ? `${voice.name}${voice.lang ? ` — ${voice.lang}` : ''}` : '');
    };
    sync();
    const handler = () => sync();
    window.speechSynthesis.addEventListener?.('voiceschanged', handler);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
    };
  }, []);

  const isCurrentFactory = (runId: number) => () => openRef.current && runRef.current === runId;

  const cleanupVoice = () => {
    try {
      recognitionRef.current?.abort();
    } catch {
      /* ignore */
    }
    recognitionRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
  };

  const stop = () => {
    runRef.current += 1;
    const resolver = selectionRef.current;
    selectionRef.current = null;
    resolver?.(-1);
    const pendingTap = tapRef.current;
    tapRef.current = null;
    pendingTap?.reject(Object.assign(new Error('cancelled'), { code: 'cancelled' }));
    setAwaitingTap(false);
    cleanupVoice();
  };

  const speak = (text: string, isCurrent: () => boolean) =>
    new Promise<void>(resolve => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !isCurrent()) {
        resolve();
        return;
      }
      try {
        const synth = window.speechSynthesis;
        if (synth.speaking || synth.pending) synth.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voice = pickAfricanVoice();
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang || 'en-NG';
        } else {
          utter.lang = 'en-NG';
        }
        utter.rate = 0.98;
        utter.pitch = 1;
        let settled = false;
        const done = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        utter.onend = done;
        utter.onerror = done;
        // Small delay after cancel helps iOS Safari switch its audio session
        // from playback (TTS) to speech before the next utterance.
        setTimeout(() => {
          if (!isCurrent()) {
            done();
            return;
          }
          try {
            synth.speak(utter);
          } catch {
            done();
          }
        }, 80);
        setTimeout(done, Math.min(14000, 1400 + text.length * 75));
      } catch {
        resolve();
      }
    });

  const listenOnce = (lang = 'en-NG') =>
    new Promise<string>((resolve, reject) => {
      const Ctor = getRecognitionCtor();
      if (!Ctor) {
        reject(Object.assign(new Error('unsupported'), { code: 'unsupported' }));
        return;
      }
      try {
        recognitionRef.current?.abort();
      } catch {
        /* ignore */
      }
      let rec: SpeechRecognitionLike;
      try {
        rec = new Ctor();
      } catch {
        reject(Object.assign(new Error('unsupported'), { code: 'unsupported' }));
        return;
      }
      recognitionRef.current = rec;
      rec.lang = lang;
      rec.interimResults = false;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      let settled = false;
      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        if (recognitionRef.current === rec) recognitionRef.current = null;
        fn();
      };
      rec.onresult = (event: any) => {
        const text = Array.from(event.results as ArrayLike<any>)
          .map((r: any) => r?.[0]?.transcript ?? '')
          .join(' ')
          .trim();
        finish(() => resolve(text));
      };
      rec.onerror = (event: any) => {
        const code = event?.error || 'speech-error';
        // Some browsers don't recognise en-NG for recognition — retry with a
        // broadly supported English locale once.
        if (code === 'language-not-supported' && lang !== 'en-US') {
          finish(() => {
            listenOnce('en-US').then(resolve, reject);
          });
          return;
        }
        finish(() => reject(Object.assign(new Error(code), { code })));
      };
      rec.onend = () => finish(() => reject(Object.assign(new Error('no-speech'), { code: 'no-speech' })));
      try {
        rec.start();
      } catch {
        finish(() => reject(Object.assign(new Error('start-failed'), { code: 'start-failed' })));
      }
    });

  /**
   * Captures one utterance. On desktop the mic starts immediately; on iOS the
   * browser only allows speech recognition to start from a direct tap, so we
   * wait for the user to press the mic button (handleTapToSpeak starts it).
   */
  const captureOnce = (isCurrent: () => boolean): Promise<string> => {
    if (!isIOSDevice()) return listenOnce();
    return new Promise<string>((resolve, reject) => {
      if (!isCurrent()) {
        reject(Object.assign(new Error('cancelled'), { code: 'cancelled' }));
        return;
      }
      tapRef.current = { resolve, reject };
      setAwaitingTap(true);
    });
  };

  const handleTapToSpeak = () => {
    const pending = tapRef.current;
    if (!pending) return;
    tapRef.current = null;
    setAwaitingTap(false);
    setStatus('Listening…');
    listenOnce().then(
      text => pending.resolve(text),
      err => pending.reject(err),
    );
  };

  const searchStudents = async (query: string): Promise<StudentSuggestion[]> => {
    const res = await api.get<ApiResponse<StudentSuggestion[]>>('/public/students/search', {
      q: query,
      school: schoolSlug,
    });
    return (res.data ?? []).slice(0, 8);
  };

  /**
   * Tolerant name search for speech-to-text: try the exact query first; if the
   * recogniser misspelled the name, probe the endpoint with short prefixes of
   * each spoken word and rank the candidates by string similarity.
   */
  const smartSearchStudents = async (spoken: string): Promise<{ matches: StudentSuggestion[]; fuzzy: boolean }> => {
    const exact = await searchStudents(spoken);
    if (exact.length) return { matches: exact, fuzzy: false };

    const compact = normalizeLetters(spoken);
    const tokens = spoken
      .split(/\s+/)
      .map(token => normalizeLetters(token))
      .filter(token => token.length >= 2);
    const queries = new Set<string>();
    if (compact.length >= 3) queries.add(compact.slice(0, Math.min(10, compact.length)));
    for (const token of tokens) {
      queries.add(token.slice(0, Math.min(3, token.length)));
      if (token.length > 3) queries.add(token.slice(0, 2));
    }

    const candidates = new Map<string, StudentSuggestion>();
    for (const q of Array.from(queries).slice(0, 6)) {
      if (q.length < 2) continue;
      try {
        const found = await searchStudents(q);
        for (const s of found) candidates.set(s.student_id, s);
      } catch {
        /* ignore this probe */
      }
    }

    const ranked = Array.from(candidates.values())
      .map(student => ({ student, score: scoreCandidate(spoken, student) }))
      .filter(item => item.score >= 0.45)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map(item => item.student);

    return { matches: ranked, fuzzy: ranked.length > 0 };
  };

  const performLogin = async (student: StudentSuggestion, password: string) => {
    const res = await api.post<ApiResponse<{ token: string; refresh_token: string; user: any }>>(
      endpoints.auth.studentLogin,
      {
        name: student.student_id || `${student.firstname} ${student.lastname}`.trim(),
        password,
        school_slug: schoolSlug,
      },
    );
    if (!res.success) throw new Error('Invalid credentials');
    auth.setSession(res.data.token, res.data.refresh_token, res.data.user, 'student');
    return res.data.user;
  };

  const goManual = (message = '') => {
    stop();
    setErrorMsg(message);
    setPhase('manual');
  };

  const chooseSuggestion = (index: number) => {
    tapRef.current = null;
    setAwaitingTap(false);
    const resolver = selectionRef.current;
    selectionRef.current = null;
    resolver?.(index);
    try {
      recognitionRef.current?.abort();
    } catch {
      /* ignore */
    }
  };

  const pickSuggestion = async (matches: StudentSuggestion[], isCurrent: () => boolean): Promise<StudentSuggestion> => {
    setSuggestions(matches);
    setPhase('select');
    const needsTap = isIOSDevice();
    setStatus(needsTap ? 'Tap the mic and say the number — or tap your name below' : 'Say the number of your name, or tap your name below');
    const list = matches.map((m, i) => `${i + 1}. ${m.firstname} ${m.lastname}`.trim()).join('. ');
    await speak(
      `I found ${matches.length} ${matches.length === 1 ? 'student' : 'students'}. ${list}. Say the number of your name, or tap your name on the screen.`,
      isCurrent,
    );
    if (!isCurrent()) throw Object.assign(new Error('cancelled'), { code: 'cancelled' });

    for (let attempt = 0; attempt < 3; attempt++) {
      const index = await new Promise<number>(resolve => {
        let resolved = false;
        const finish = (value: number) => {
          if (resolved) return;
          resolved = true;
          selectionRef.current = null;
          resolve(value);
        };
        selectionRef.current = finish;
        captureOnce(isCurrent)
          .then(text => finish(parseSelection(text, matches) ?? -1))
          .catch(() => finish(-1));
      });
      if (!isCurrent()) throw Object.assign(new Error('cancelled'), { code: 'cancelled' });
      if (index >= 0 && index < matches.length) return matches[index];
      if (attempt < 2) {
        setStatus(needsTap ? 'Tap the mic and say the number — or tap your name below' : 'Say the number of your name, or tap it below');
        await speak('Please say the number of your name, for example number two. Or tap your name.', isCurrent);
      }
    }
    throw Object.assign(new Error('selection failed'), { code: 'gave-up' });
  };

  const runVoiceFlow = async () => {
    if (!getRecognitionCtor()) {
      setVoiceOk(false);
      goManual('Voice input is not supported in this browser. Type your details below instead.');
      return;
    }
    const runId = ++runRef.current;
    const isCurrent = isCurrentFactory(runId);
    setErrorMsg('');
    setSuggestions([]);
    setTranscript('');
    setSelected(null);

    await speak("Great! I'm listening. What is your full name?", isCurrent);
    if (!isCurrent()) return;

    let chosen: StudentSuggestion | null = null;
    let nameAttempts = 0;
    const needsTap = isIOSDevice();

    while (!chosen && isCurrent() && nameAttempts < 4) {
      nameAttempts++;
      setPhase('searching');
      setStatus(needsTap ? 'Tap the mic and say your full name' : 'Listening for your name…');
      if (nameAttempts > 1) {
        await speak('Please say your full name again.', isCurrent);
        if (!isCurrent()) return;
      }

      let spokenName = '';
      try {
        spokenName = (await captureOnce(isCurrent)).trim();
      } catch (err) {
        if (FATAL_SPEECH_CODES.includes(errorCode(err))) throw err;
        setStatus(needsTap ? 'Tap the mic and say your full name' : 'Listening for your name…');
        await speak(
          needsTap
            ? "I didn't hear anything. Tap the mic and say your full name."
            : "I didn't catch that. Please say your full name.",
          isCurrent,
        );
        continue;
      }
      if (!isCurrent()) return;
      if (!spokenName) {
        setStatus(needsTap ? 'Tap the mic and say your full name' : 'Listening for your name…');
        await speak("I didn't hear a name. Please say your full name.", isCurrent);
        continue;
      }

      setTranscript(spokenName);
      setStatus(`Searching for "${spokenName}"…`);

      let matches: StudentSuggestion[] = [];
      let fuzzy = false;
      try {
        const result = await smartSearchStudents(spokenName);
        matches = result.matches;
        fuzzy = result.fuzzy;
      } catch {
        matches = [];
      }
      if (!isCurrent()) return;
      if (!matches.length) {
        await speak("Sorry, I couldn't find anyone with that name. Let's try again. Please say your full name.", isCurrent);
        continue;
      }
      if (fuzzy) {
        setStatus('Found close matches — say the number or tap your name');
        await speak(
          "I didn't get that spelling exactly, but I found some close matches. Listen carefully and pick your name.",
          isCurrent,
        );
        if (!isCurrent()) return;
      }

      chosen = await pickSuggestion(matches, isCurrent);
    }

    if (!chosen) {
      throw Object.assign(new Error('no student selected'), { code: 'gave-up' });
    }
    if (!isCurrent()) throw Object.assign(new Error('cancelled'), { code: 'cancelled' });

    const student = chosen;
    setSelected(student);
    setSuggestions([student]);
    setTranscript(`${student.firstname} ${student.lastname}`.trim());
    const firstName = (student.firstname || '').trim().split(' ')[0] || 'there';

    let loggedIn = false;
    let passwordAttempts = 0;
    const passwordNeedsTap = isIOSDevice();

    while (!loggedIn && isCurrent() && passwordAttempts < 3) {
      passwordAttempts++;
      setPhase('password');
      const prompt =
        passwordAttempts === 1
          ? `Hello ${firstName}. Please say your surname as your password.`
          : "That didn't match. Please say your surname again.";
      setStatus(passwordNeedsTap ? 'Tap the mic and say your surname' : 'Listening for your surname…');
      await speak(prompt, isCurrent);
      if (!isCurrent()) return;

      let heard = '';
      try {
        heard = (await captureOnce(isCurrent)).trim();
      } catch (err) {
        if (FATAL_SPEECH_CODES.includes(errorCode(err))) throw err;
        continue;
      }
      if (!isCurrent()) return;
      if (!heard) continue;
      setTranscript(heard);

      // Compare what was heard with the surname on the student record so common
      // speech-recognition misspellings still work.
      const surname = (student.lastname || '').trim();
      const compactHeard = heard.replace(/\s+/g, '');
      const heardMatchesSurname =
        !!surname && (similarity(heard, surname) >= 0.5 || similarity(compactHeard, surname) >= 0.5);
      if (surname && !heardMatchesSurname) {
        continue; // clearly not the surname — prompt asks again
      }

      setPhase('submitting');
      setStatus('Signing you in…');
      const candidatePasswords = Array.from(
        new Set([heard, compactHeard, surname].filter((value): value is string => Boolean(value))),
      );
      let user: any = null;
      for (const candidate of candidatePasswords) {
        try {
          user = await performLogin(student, candidate);
          break;
        } catch (err) {
          const message = String((err as Error)?.message ?? '').toLowerCase();
          if (!message.includes('credential')) throw err;
        }
      }

      if (user) {
        loggedIn = true;
        setPhase('success');
        setStatus('Signed in successfully');
        const welcomeName = user?.firstname || user?.firstName || firstName;
        await speak(`Welcome back, ${welcomeName}. Signing you in now.`, () => openRef.current);
        router.push('/student/dashboard');
        onClose();
        return;
      }
    }

    if (!loggedIn) {
      throw Object.assign(new Error('Login failed'), { code: 'gave-up' });
    }
  };

  const startVoice = async () => {
    setErrorMsg('');
    const before = runRef.current;
    try {
      await runVoiceFlow();
    } catch (err) {
      // Ignore stale errors from a flow that was stopped / replaced.
      if (runRef.current !== before + 1) return;
      const code = errorCode(err);
      if (code === 'cancelled') return;
      if (FATAL_SPEECH_CODES.includes(code)) {
        setVoiceOk(false);
        goManual('Microphone access is blocked or unavailable. You can type your details instead.');
        return;
      }
      setPhase('error');
      setStatus('');
      setErrorMsg((err as Error)?.message || 'I could not complete the voice login. Please try again or type your details.');
    }
  };

  // Greeting + reset whenever the modal opens; clean up when it closes.
  useEffect(() => {
    if (!open) {
      stop();
      return;
    }
    runRef.current += 1;
    const runId = runRef.current;
    setPhase('intro');
    setStatus('Voice assistant ready');
    setTranscript('');
    setSuggestions([]);
    setSelected(null);
    setErrorMsg('');
    setAwaitingTap(false);
    setManualName('');
    setManualSurname('');
    setManualMatches([]);
    setManualSelected(null);
    setManualError('');
    setManualBusy(false);
    const supported = !!getRecognitionCtor();
    setVoiceOk(supported);
    speak(
      "Hi! I'm your Smart Campus voice assistant. I can help you log in with your voice. Tap use voice assistant to start.",
      () => openRef.current && runRef.current === runId,
    );
    return () => {
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleManualSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = manualName.trim();
    if (q.length < 2) {
      setManualError('Type at least 2 letters of your name.');
      return;
    }
    setManualBusy(true);
    setManualError('');
    setManualSelected(null);
    try {
      const found = await searchStudents(q);
      setManualMatches(found);
      if (!found.length) setManualError('No students found with that name. Check the spelling and try again.');
    } catch (err) {
      setManualError((err as Error)?.message || 'Search failed. Please try again.');
    } finally {
      setManualBusy(false);
    }
  };

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualSelected || !manualSurname.trim()) return;
    setManualBusy(true);
    setManualError('');
    try {
      await performLogin(manualSelected, manualSurname.trim());
      setPhase('success');
      router.push('/student/dashboard');
      onClose();
    } catch (err) {
      setManualError((err as Error)?.message || 'Invalid credentials. Check your surname and try again.');
    } finally {
      setManualBusy(false);
    }
  };

  if (!open) return null;

  const listening = !awaitingTap && (phase === 'searching' || phase === 'password' || phase === 'select');
  const busy = phase === 'submitting' || phase === 'success';

  const suggestionButton = (s: StudentSuggestion, i: number, onPick: () => void) => {
    const fullName = [s.firstname, s.lastname].filter(Boolean).join(' ');
    const imgUrl = getImageUrl(s.image);
    return (
      <button
        key={s.student_id}
        type="button"
        onClick={onPick}
        className="flex w-full items-center gap-3 rounded-2xl border border-gray-200 bg-white px-3.5 py-3 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/60"
      >
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
          {imgUrl ? <img src={imgUrl} alt={fullName} className="h-full w-full object-cover" /> : fullName.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-gray-900">{fullName}</span>
          <span className="block truncate text-xs font-medium text-[#2d2933]">
            {s.class ? `${s.class} · ` : ''}ID: {s.student_id}
          </span>
        </span>
        <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-[11px] font-bold text-gray-600">
          {i + 1}
        </span>
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[9998] flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Voice login assistant"
    >
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
          <span
            className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-white"
            style={{ background: gradient, boxShadow: shadow }}
          >
            <Mic size={17} />
            {listening && (
              <span
                className="absolute inset-0 animate-ping rounded-full opacity-40"
                style={{ background: primary }}
              />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[#141414] text-sm font-extrabold">Voice Login Assistant</p>
            <p className="text-[#2d2933] text-xs font-medium">Log in by speaking — name first, then surname</p>
          </div>
          <button
            type="button"
            onClick={() => {
              stop();
              onClose();
            }}
            aria-label="Close voice assistant"
            className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {phase === 'manual' ? (
            <div className="space-y-4">
              {!voiceOk && (
                <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                  <MicOff size={14} className="mt-0.5 flex-shrink-0" />
                  Voice input isn&apos;t available here. You can still log in by typing below.
                </p>
              )}
              {errorMsg && (
                <p className="rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                  {errorMsg}
                </p>
              )}

              {!manualSelected ? (
                <>
                  <form onSubmit={handleManualSearch} className="space-y-2">
                    <label className="text-[#2d2933] text-xs font-bold uppercase tracking-wider block">
                      Step 1 — Find your name
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={manualName}
                        onChange={e => setManualName(e.target.value)}
                        placeholder="Type your full name"
                        className="flex-1 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-gray-400"
                        autoComplete="off"
                      />
                      <button
                        type="submit"
                        disabled={manualBusy}
                        className="flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-extrabold text-white disabled:opacity-50"
                        style={{ background: gradient }}
                      >
                        {manualBusy ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                        Search
                      </button>
                    </div>
                  </form>

                  {manualMatches.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#2d2933]">
                        Select your name ({manualMatches.length} found)
                      </p>
                      {manualMatches.map((s, i) =>
                        suggestionButton(s, i, () => {
                          setManualSelected(s);
                          setManualSurname('');
                          setManualError('');
                        }),
                      )}
                    </div>
                  )}
                </>
              ) : (
                <form onSubmit={handleManualLogin} className="space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 px-3.5 py-3">
                    <UserCheck size={16} className="flex-shrink-0 text-indigo-700" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {manualSelected.firstname} {manualSelected.lastname}
                      </p>
                      <p className="truncate text-xs font-medium text-[#2d2933]">ID: {manualSelected.student_id}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setManualSelected(null);
                        setManualError('');
                      }}
                      className="text-xs font-bold text-indigo-700 underline-offset-2 hover:underline"
                    >
                      Change
                    </button>
                  </div>

                  <label className="text-[#2d2933] text-xs font-bold uppercase tracking-wider block">
                    Step 2 — Enter your surname as password
                  </label>
                  <input
                    type="text"
                    value={manualSurname}
                    onChange={e => setManualSurname(e.target.value)}
                    placeholder="Surname"
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-gray-400"
                    autoComplete="off"
                  />
                  <button
                    type="submit"
                    disabled={manualBusy || !manualSurname.trim()}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white transition-all disabled:opacity-50"
                    style={{ background: gradient, boxShadow: shadow }}
                  >
                    {manualBusy ? <Loader2 size={16} className="animate-spin" /> : <Mic size={16} />}
                    {manualBusy ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>
              )}

              {manualError && (
                <p className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {manualError}
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Assistant status */}
              <div className="flex flex-col items-center rounded-2xl border border-gray-100 bg-gray-50/70 px-4 py-5 text-center">
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-full text-white"
                  style={{ background: gradient, boxShadow: shadow }}
                >
                  {busy ? <Loader2 size={22} className="animate-spin" /> : <Mic size={22} />}
                </span>
                <p className="mt-3 text-[#141414] text-sm font-extrabold">
                  {phase === 'intro'
                    ? 'Ready to help you log in'
                    : phase === 'error'
                      ? 'Something went wrong'
                      : phase === 'success'
                        ? 'Welcome back!'
                        : status || 'Working…'}
                </p>
                {listening && (
                  <p className="mt-1 text-[#2d2933] text-xs font-medium">Listening… speak clearly</p>
                )}
                {phase === 'intro' && (
                  <p className="mt-1 max-w-xs text-[#2d2933] text-xs font-medium">
                    The assistant will ask for your full name, find your student record, and ask you to say your surname as your password.
                  </p>
                )}
                {phase === 'intro' && voiceLabel && (
                  <p className="mt-2 max-w-full truncate rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-[#6e6e73]">
                    Voice: {voiceLabel}
                  </p>
                )}
                {awaitingTap && (
                  <button
                    type="button"
                    onClick={handleTapToSpeak}
                    className="mt-4 flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white transition-transform active:scale-95"
                    style={{ background: gradient, boxShadow: shadow }}
                  >
                    <Mic size={18} />
                    Tap to speak
                  </button>
                )}
              </div>

              {transcript && (
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Heard</p>
                  <p className="mt-0.5 text-sm font-semibold text-gray-900">&ldquo;{transcript}&rdquo;</p>
                </div>
              )}

              {phase === 'error' && errorMsg && (
                <p className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {errorMsg}
                </p>
              )}

              {phase === 'select' && suggestions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[#2d2933] text-xs font-bold uppercase tracking-wider">
                    Select your name
                  </p>
                  {suggestions.map((s, i) =>
                    suggestionButton(s, i, () => chooseSuggestion(i)),
                  )}
                </div>
              )}

              {phase === 'password' && selected && (
                <p className="text-center text-xs font-medium text-[#2d2933]">
                  Signing in as{' '}
                  <span className="font-bold text-gray-900">
                    {selected.firstname} {selected.lastname}
                  </span>
                </p>
              )}

              {!voiceOk && phase !== 'error' && (
                <p className="rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                  Voice input isn&apos;t supported in this browser. Use the type option instead.
                </p>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="space-y-2 border-t border-gray-100 px-5 py-4">
          {phase === 'intro' && (
            <>
              <button
                type="button"
                onClick={startVoice}
                className="flex w-full items-center justify-center gap-2 rounded-3xl py-3.5 text-sm font-extrabold text-white transition-all"
                style={{ background: gradient, boxShadow: shadow }}
              >
                <Mic size={16} />
                Use voice assistant
              </button>
              <button
                type="button"
                onClick={() => goManual()}
                className="w-full rounded-3xl border border-gray-200 py-3 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-50"
              >
                Type instead
              </button>
            </>
          )}

          {phase === 'error' && (
            <>
              <button
                type="button"
                onClick={startVoice}
                className="flex w-full items-center justify-center gap-2 rounded-3xl py-3.5 text-sm font-extrabold text-white transition-all"
                style={{ background: gradient, boxShadow: shadow }}
              >
                <Mic size={16} />
                Try again
              </button>
              <button
                type="button"
                onClick={() => goManual()}
                className="w-full rounded-3xl border border-gray-200 py-3 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-50"
              >
                Type instead
              </button>
            </>
          )}

          {phase !== 'intro' && phase !== 'error' && phase !== 'manual' && phase !== 'success' && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  stop();
                  setPhase('intro');
                  setStatus('Voice assistant ready');
                  setTranscript('');
                  setSuggestions([]);
                  setSelected(null);
                }}
                className="flex-1 rounded-3xl border border-gray-200 py-3 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-50"
              >
                Stop
              </button>
              <button
                type="button"
                onClick={() => goManual()}
                className="flex-1 rounded-3xl border border-gray-200 py-3 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-50"
              >
                Type instead
              </button>
            </div>
          )}

          {phase === 'manual' && voiceOk && (
            <button
              type="button"
              onClick={() => {
                setPhase('intro');
                setManualError('');
                startVoice();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-3xl py-3 text-sm font-bold transition-colors"
              style={{ color: primary, backgroundColor: `${primary}0f` }}
            >
              <Mic size={15} />
              Use voice assistant instead
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
