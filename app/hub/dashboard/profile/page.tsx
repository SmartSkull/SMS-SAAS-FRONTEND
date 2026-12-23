'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { hubError, hubInput, hubLabel, hubSuccess } from '@/components/hub/formStyles';
import { studentAuth } from '@/lib/studentAuth';
import { studentProfileApi, studentErrorMessage } from '@/lib/studentApi';
import { CLASS_LEVELS, CLASS_LEVEL_LABELS, NIGERIA_STATES } from '@/lib/nigeriaStates';

export default function HubProfilePage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    schoolName: '',
    classLevel: 'SS3',
    state: 'Lagos',
  });
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  const set = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  useEffect(() => {
    let alive = true;
    const cached = studentAuth.getUser();
    if (cached) {
      setForm({
        firstName: cached.firstName || '',
        lastName: cached.lastName || '',
        schoolName: cached.schoolName || '',
        classLevel: cached.classLevel || 'SS3',
        state: cached.state || 'Lagos',
      });
      setEmail(cached.email);
    }
    (async () => {
      try {
        const res = await studentProfileApi.get();
        if (!alive) return;
        const data = res.data?.data;
        if (data?.email) setEmail(data.email);
        if (data?.profile) {
          setForm({
            firstName: data.profile.firstName || '',
            lastName: data.profile.lastName || '',
            schoolName: data.profile.schoolName || '',
            classLevel: data.profile.classLevel || 'SS3',
            state: data.profile.state || 'Lagos',
          });
        }
      } catch {
        /* 401 handling is done by the api interceptor */
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaved('');
    setBusy(true);
    try {
      const res = await studentProfileApi.update({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        schoolName: form.schoolName.trim(),
        classLevel: form.classLevel,
        state: form.state,
      });
      const updated = res.data?.data;
      if (updated) {
        const cached = studentAuth.getUser();
        studentAuth.setSession(studentAuth.getToken(), studentAuth.getRefreshToken(), {
          id: cached?.id ?? '',
          email: cached?.email ?? email,
          firstName: updated.firstName ?? form.firstName.trim(),
          lastName: updated.lastName ?? form.lastName.trim(),
          schoolName: updated.schoolName ?? form.schoolName.trim(),
          classLevel: updated.classLevel ?? form.classLevel,
          state: updated.state ?? form.state,
        });
      }
      setSaved(res.data?.message ?? 'Profile updated');
    } catch (err) {
      setError(studentErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[640px] space-y-6">
      <div>
        <Link
          href="/hub/dashboard"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#2563eb] hover:text-[#1d4ed8]"
        >
          <ArrowLeft size={14} /> Back to dashboard
        </Link>
        <h1 className="mt-3 text-[clamp(1.8rem,4vw,2.4rem)] font-black leading-[1.05] tracking-[-0.04em] text-[#19171c]">
          Edit your profile
        </h1>
        <p className="mt-2 text-[14px] font-medium text-[#6e6e73]">
          Signed in as <span className="font-bold text-[#19171c]">{email || '…'}</span>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[1.75rem] border border-[#e5e4e7] bg-white p-6 sm:p-8"
      >
        {error && <p className={hubError}>{error}</p>}
        {saved && <p className={hubSuccess}>{saved}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={hubLabel} htmlFor="firstName">First name</label>
            <input
              id="firstName"
              className={hubInput}
              value={form.firstName}
              onChange={e => set('firstName', e.target.value)}
              disabled={loading}
              required
            />
          </div>
          <div>
            <label className={hubLabel} htmlFor="lastName">Last name</label>
            <input
              id="lastName"
              className={hubInput}
              value={form.lastName}
              onChange={e => set('lastName', e.target.value)}
              disabled={loading}
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={hubLabel} htmlFor="classLevel">Class / level</label>
            <select
              id="classLevel"
              className={hubInput}
              value={form.classLevel}
              onChange={e => set('classLevel', e.target.value)}
              disabled={loading}
            >
              {CLASS_LEVELS.map(level => (
                <option key={level} value={level}>
                  {CLASS_LEVEL_LABELS[level]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={hubLabel} htmlFor="state">State</label>
            <select
              id="state"
              className={hubInput}
              value={form.state}
              onChange={e => set('state', e.target.value)}
              disabled={loading}
            >
              {NIGERIA_STATES.map(state => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={hubLabel} htmlFor="schoolName">School name</label>
          <input
            id="schoolName"
            className={hubInput}
            value={form.schoolName}
            onChange={e => set('schoolName', e.target.value)}
            placeholder="Your secondary school"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={busy || loading}
          className="jt-btn jt-btn-violet jt-btn-bold w-full justify-center disabled:opacity-60"
        >
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
