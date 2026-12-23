'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HubAuthShell } from '@/components/hub/HubAuthShell';
import { hubError, hubInput, hubLabel } from '@/components/hub/formStyles';
import { studentAuthApi, studentErrorMessage } from '@/lib/studentApi';

export default function HubForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await studentAuthApi.forgotPassword(email.trim());
      router.push(`/hub/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (err) {
      setError(studentErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <HubAuthShell
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a 6-digit code to reset your password."
      footer={
        <>
          Remembered it?{' '}
          <Link href="/hub/login" className="font-bold text-[#2563eb] hover:text-[#1d4ed8]">
            Back to login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className={hubError}>{error}</p>}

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

        <button
          type="submit"
          disabled={busy}
          className="jt-btn jt-btn-violet jt-btn-bold w-full justify-center disabled:opacity-60"
        >
          {busy ? 'Sending…' : 'Send reset code'}
        </button>
      </form>
    </HubAuthShell>
  );
}
