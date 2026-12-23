'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { HubAuthShell } from '@/components/hub/HubAuthShell';
import { hubError, hubInput, hubLabel, hubSuccess } from '@/components/hub/formStyles';
import { studentAuthApi, studentErrorMessage } from '@/lib/studentApi';

function ResetForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await studentAuthApi.resetPassword({ email: email.trim(), code, password });
      setDone(res.data?.message ?? 'Password updated — you can now log in.');
      setCode('');
      setPassword('');
      setConfirm('');
    } catch (err) {
      setError(studentErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className={hubError}>{error}</p>}
      {done && (
        <div className={`${hubSuccess} space-y-1`}>
          <p>{done}</p>
          <Link href="/hub/login" className="font-black underline-offset-4 hover:underline">
            Go to login →
          </Link>
        </div>
      )}

      <div>
        <label className={hubLabel} htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          className={hubInput}
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          autoComplete="email"
        />
      </div>

      <div>
        <label className={hubLabel} htmlFor="code">Reset code</label>
        <input
          id="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          className={`${hubInput} text-center text-[20px] font-black tracking-[0.45em]`}
          value={code}
          onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder="000000"
          required
        />
      </div>

      <div>
        <label className={hubLabel} htmlFor="password">New password</label>
        <input
          id="password"
          type="password"
          className={hubInput}
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>

      <div>
        <label className={hubLabel} htmlFor="confirm">Confirm new password</label>
        <input
          id="confirm"
          type="password"
          className={hubInput}
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Repeat password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>

      <button
        type="submit"
        disabled={busy || code.length !== 6}
        className="jt-btn jt-btn-violet jt-btn-bold w-full justify-center disabled:opacity-60"
      >
        {busy ? 'Updating…' : 'Reset password'}
      </button>
    </form>
  );
}

export default function HubResetPasswordPage() {
  return (
    <HubAuthShell
      title="Set a new password"
      subtitle="Enter the reset code we emailed you and choose a new password."
      footer={
        <>
          Back to{' '}
          <Link href="/hub/login" className="font-bold text-[#2563eb] hover:text-[#1d4ed8]">
            Log in
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="text-[14px] font-medium text-[#6e6e73]">Loading…</p>}>
        <ResetForm />
      </Suspense>
    </HubAuthShell>
  );
}
