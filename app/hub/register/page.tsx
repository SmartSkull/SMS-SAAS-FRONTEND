'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HubAuthShell } from '@/components/hub/HubAuthShell';
import { hubError, hubInput, hubLabel } from '@/components/hub/formStyles';
import { studentAuthApi, studentErrorMessage } from '@/lib/studentApi';
import { CLASS_LEVELS, CLASS_LEVEL_LABELS, NIGERIA_STATES } from '@/lib/nigeriaStates';

export default function HubRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirm: '',
    classLevel: 'SS3',
    state: 'Lagos',
    schoolName: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await studentAuthApi.register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        classLevel: form.classLevel,
        state: form.state,
        schoolName: form.schoolName.trim() || undefined,
      });
      router.push(`/hub/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`);
    } catch (err) {
      setError(studentErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <HubAuthShell
      title="Create your student account"
      subtitle="Free to start. Prepare for JAMB, WAEC and NECO, explore institutions and practise CBT."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/hub/login" className="font-bold text-[#2563eb] hover:text-[#1d4ed8]">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className={hubError}>{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={hubLabel} htmlFor="firstName">First name</label>
            <input
              id="firstName"
              className={hubInput}
              value={form.firstName}
              onChange={e => set('firstName', e.target.value)}
              placeholder="Ada"
              required
              autoComplete="given-name"
            />
          </div>
          <div>
            <label className={hubLabel} htmlFor="lastName">Last name</label>
            <input
              id="lastName"
              className={hubInput}
              value={form.lastName}
              onChange={e => set('lastName', e.target.value)}
              placeholder="Obi"
              required
              autoComplete="family-name"
            />
          </div>
        </div>

        <div>
          <label className={hubLabel} htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className={hubInput}
            value={form.email}
            onChange={e => set('email', e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={hubLabel} htmlFor="classLevel">Class / level</label>
            <select
              id="classLevel"
              className={hubInput}
              value={form.classLevel}
              onChange={e => set('classLevel', e.target.value)}
            >
              {CLASS_LEVELS.map(level => (
                <option key={level} value={level}>{CLASS_LEVEL_LABELS[level]}</option>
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
            >
              {NIGERIA_STATES.map(state => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={hubLabel} htmlFor="schoolName">School name (optional)</label>
          <input
            id="schoolName"
            className={hubInput}
            value={form.schoolName}
            onChange={e => set('schoolName', e.target.value)}
            placeholder="Your secondary school"
            autoComplete="organization"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={hubLabel} htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className={hubInput}
              value={form.password}
              onChange={e => set('password', e.target.value)}
              placeholder="At least 8 characters"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className={hubLabel} htmlFor="confirm">Confirm password</label>
            <input
              id="confirm"
              type="password"
              className={hubInput}
              value={form.confirm}
              onChange={e => set('confirm', e.target.value)}
              placeholder="Repeat password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="jt-btn jt-btn-violet jt-btn-bold mt-2 w-full justify-center disabled:opacity-60"
        >
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </HubAuthShell>
  );
}
