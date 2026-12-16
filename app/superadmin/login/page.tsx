'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { BookOpen, Eye, EyeOff, MessageSquare, Shield, ShieldCheck } from 'lucide-react';
import { BubbleField } from '@/components/ui/BubbleField';
import { ChristmasDecor } from '@/components/ui/ChristmasDecor';

const PRIMARY = '#7c3aed';

export default function SuperAdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
      const res = await fetch(`${backendUrl}/auth/superadmin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message ?? 'Login failed');

      const { token, refresh_token } = json.data;
      Cookies.set('sa_token', token, { expires: 1, sameSite: 'strict' });
      Cookies.set('sa_refresh', refresh_token, { expires: 1, sameSite: 'strict' });
      router.push('/superadmin/dashboard');
    } catch (e: any) {
      setError(e?.message ?? 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="portal-theme min-h-screen w-full flex">
      <ChristmasDecor />

      {/* Left side - Login form (50% width on desktop) */}
      <div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col p-4 lg:p-8 lg:overflow-y-auto relative overflow-hidden">
        <BubbleField variant="light" primaryColor={PRIMARY} />
        <div className="w-full max-w-md mx-auto my-auto py-6 lg:py-10 relative z-10">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <img src="/images/logo.png" alt="Smart Campus logo" className="w-10 h-10 rounded-full object-cover" />
              <div className="flex-1">
                <p className="text-gray-900 font-bold text-sm">Smart Campus</p>
                <p className="text-gray-600 text-xs">Super Admin — developer access</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: PRIMARY }}>
                <ShieldCheck size={18} />
              </span>
            </div>
          </div>

          <h1 className="text-gray-900 text-3xl font-bold mb-2">
            Welcome back <span className="animate-wave">👋</span>
          </h1>
          <p className="text-gray-600 text-sm mb-8">Enter your details to login</p>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div>
              <label className="text-gray-600 text-xs font-semibold uppercase tracking-wider block mb-2">Email</label>
              <input
                type="email"
                placeholder="superadmin@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-lg px-4 py-3.5 text-gray-900 text-sm placeholder-gray-400 focus:outline-none transition-all"
                style={{
                  background: 'rgba(249, 250, 251, 0.8)',
                  border: '1px solid rgba(229, 231, 235, 0.8)',
                  color: '#111827',
                }}
                onFocus={(event) => {
                  event.currentTarget.style.borderColor = PRIMARY;
                  event.currentTarget.style.background = 'rgba(241, 245, 249, 0.8)';
                }}
                onBlur={(event) => {
                  event.currentTarget.style.borderColor = 'rgba(229, 231, 235, 0.8)';
                  event.currentTarget.style.background = 'rgba(249, 250, 251, 0.8)';
                }}
              />
            </div>

            {/* Password Input */}
            <div>
              <label className="text-gray-600 text-xs font-semibold uppercase tracking-wider block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-lg px-4 py-3.5 text-gray-900 text-sm placeholder-gray-400 focus:outline-none transition-all"
                  style={{
                    background: 'rgba(249, 250, 251, 0.8)',
                    border: '1px solid rgba(229, 231, 235, 0.8)',
                    color: '#111827',
                  }}
                  onFocus={(event) => {
                    event.currentTarget.style.borderColor = PRIMARY;
                    event.currentTarget.style.background = 'rgba(241, 245, 249, 0.8)';
                  }}
                  onBlur={(event) => {
                    event.currentTarget.style.borderColor = 'rgba(229, 231, 235, 0.8)';
                    event.currentTarget.style.background = 'rgba(249, 250, 251, 0.8)';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((value) => !value)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-lg text-white font-bold text-sm transition-all disabled:opacity-50 mt-4"
              style={{
                background: PRIMARY,
                boxShadow: loading ? 'none' : `0 4px 20px ${PRIMARY}66`,
              }}
            >
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                : 'Sign in as Super Admin'}
            </button>

            {/* Back to the school portal login */}
            <Link
              href="/login"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-lg font-bold text-sm transition-all border mt-2"
              style={{
                borderColor: `${PRIMARY}33`,
                color: PRIMARY,
                backgroundColor: `${PRIMARY}05`,
              }}
            >
              <Shield size={16} />
              School portal login
            </Link>
          </form>
        </div>
      </div>

      {/* Right side - Background image (50% width on desktop, hidden on mobile) */}
      <div className="hidden lg:block lg:w-1/2 min-h-screen relative">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('/images/studentgroup2.jpg')`,
          }}
        />
        <div className="absolute inset-0 bg-black/80" />
        <div className="absolute inset-0 flex items-center justify-center p-8">
          <div className="text-white max-w-md">
            <h2 className="text-3xl font-bold mb-4">Welcome to SmartCampus</h2>
            <p className="text-lg mb-8 text-gray-100">Join thousands of schools using our platform to manage academics, finances, and student life efficiently.</p>
            <div className="space-y-5">
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center mr-4 flex-shrink-0">
                  <BookOpen className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1 text-white">Comprehensive Academic Management</h3>
                  <p className="text-gray-100 text-sm">Manage grades, attendance, timetables, and curriculum all in one place.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center mr-4 flex-shrink-0">
                  <Shield className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1 text-white">Secure Financial Transactions</h3>
                  <p className="text-gray-100 text-sm">Process payments, track expenses, and manage school finances securely.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center mr-4 flex-shrink-0">
                  <MessageSquare className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1 text-white">Real-time Communication Tools</h3>
                  <p className="text-gray-100 text-sm">Connect with parents, staff, and students through instant messaging and notifications.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
