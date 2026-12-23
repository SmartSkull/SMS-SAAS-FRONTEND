'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { HubAuthShell } from '@/components/hub/HubAuthShell';
import { hubError, hubInput, hubLabel, hubSuccess } from '@/components/hub/formStyles';
import { studentAuthApi, studentErrorMessage } from '@/lib/studentApi';

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') ?? '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const res = await studentAuthApi.verifyEmail({ email: email.trim(), code });
      setInfo(res.data?.message ?? 'Email verified! Redirecting to login…');
      setTimeout(() => router.push('/hub/login'), 900);
    } catch (err) {
      setError(studentErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    if (!email.trim()) {
      setError('Enter your email first so we can resend the code.');
      return;
    }
    setError('');
    setInfo('');
    setResending(true);
    try {
      const res = await studentAuthApi.resendVerification(email.trim());
      setInfo(res.data?.message ?? 'A new code has been sent.');
    } catch (err) {
      setError(studentErrorMessage(err));
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className={hubError}>{error}</p>}
      {info && <p className={hubSuccess}>{info}</p>}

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
        <label className={hubLabel} htmlFor="code">Verification code</label>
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

      <button
        type="submit"
        disabled={busy || code.length !== 6}
        className="jt-btn jt-btn-violet jt-btn-bold w-full justify-center disabled:opacity-60"
      >
        {busy ? 'Verifying…' : 'Verify email'}
      </button>

      <button
        type="button"
        onClick={handleResend}
        disabled={resending}
        className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm w-full justify-center disabled:opacity-60"
      >
        {resending ? 'Sending…' : 'Resend code'}
      </button>
    </form>
  );
}

export default function HubVerifyEmailPage() {
  return (
    <HubAuthShell
      title="Verify your email"
      subtitle="We sent a 6-digit code to your email address. Enter it below to activate your account."
      footer={
        <>
          Already verified?{' '}
          <Link href="/hub/login" className="font-bold text-[#2563eb] hover:text-[#1d4ed8]">
            Log in
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="text-[14px] font-medium text-[#6e6e73]">Loading…</p>}>
        <VerifyForm />
      </Suspense>
    </HubAuthShell>
  );
}
