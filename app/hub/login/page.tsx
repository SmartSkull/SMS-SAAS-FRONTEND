'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HubAuthShell } from '@/components/hub/HubAuthShell';
import { hubError, hubInput, hubLabel } from '@/components/hub/formStyles';
import { studentAuth } from '@/lib/studentAuth';
import { studentAuthApi, studentErrorMessage } from '@/lib/studentApi';

export default function HubLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await studentAuthApi.login(email.trim(), password);
      const data = res.data?.data;
      studentAuth.setSession(data.token, data.refreshToken, data.user);
      router.push('/hub/dashboard');
    } catch (err: any) {
      if (err?.response?.data?.code === 'EMAIL_NOT_VERIFIED') {
        router.push(`/hub/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`);
        return;
      }
      setError(studentErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <HubAuthShell
      title="Welcome back"
      subtitle="Log in to continue your exam preparation."
      footer={
        <>
          New to Student Hub?{' '}
          <Link href="/hub/register" className="font-bold text-[#2563eb] hover:text-[#1d4ed8]">
            Create a free account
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

        <div>
          <div className="flex items-center justify-between">
            <label className={hubLabel} htmlFor="password">Password</label>
            <Link
              href="/hub/forgot-password"
              className="mb-1.5 text-[12px] font-bold text-[#2563eb] hover:text-[#1d4ed8]"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            className={hubInput}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Your password"
            required
            autoComplete="current-password"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="jt-btn jt-btn-violet jt-btn-bold mt-2 w-full justify-center disabled:opacity-60"
        >
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </HubAuthShell>
  );
}
