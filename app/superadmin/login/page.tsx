'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { Eye, EyeOff, Shield, ShieldCheck } from 'lucide-react';
import { AuthIllustration } from '@/components/ui/AuthIllustration';

const PRIMARY = '#4f46e5';
const GRADIENT = 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)';
const HERO_GRADIENT = 'linear-gradient(160deg, #4f46e5 0%, color-mix(in srgb, #4f46e5 62%, #000) 100%)';
const GRADIENT_SHADOW = '0 4px 20px rgba(109,40,217,0.45)';
const INPUT_STYLE: React.CSSProperties = {
  background: 'rgba(249,250,251,0.8)',
  border: '1px solid rgba(229,231,235,0.8)',
};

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
    <div className="min-h-screen w-full flex bg-white">
      {/* Left panel — login form */}
      <div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col lg:p-8 lg:overflow-y-auto relative overflow-hidden">
        {/* Mobile hero — dark brand background above the form */}
        <div
          className="lg:hidden relative px-5 pt-6 pb-8 overflow-hidden"
          style={{ backgroundImage: HERO_GRADIENT }}
        >
          <div className="mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white bg-white/15">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="text-white font-extrabold text-sm">Smart Campus</p>
                <p className="text-white/80 text-xs font-medium">Super Admin — developer access</p>
              </div>
            </div>
          </div>

          <h1 className="text-white text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">
            Welcome back <span className="animate-wave">👋</span>
          </h1>
          <p className="text-white/85 text-sm font-medium">Enter your details to login</p>
        </div>

        <div className="w-full max-w-md mx-auto lg:my-auto px-5 pt-5 pb-8 lg:p-0 lg:py-10 relative z-10">
          {/* Header (desktop) */}
          <div className="hidden lg:block mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white" style={{ background: GRADIENT }}>
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="text-[#141414] font-extrabold text-sm">Smart Campus</p>
                <p className="text-[#2d2933] text-xs font-medium">Super Admin — developer access</p>
              </div>
            </div>
          </div>

          <h1 className="hidden lg:block text-[#141414] text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">
            Welcome back <span className="animate-wave">👋</span>
          </h1>
          <p className="hidden lg:block text-[#2d2933] text-sm font-medium mb-8">Enter your details to login</p>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div>
              <label className="text-[#2d2933] text-xs font-bold uppercase tracking-wider block mb-2">Email</label>
              <input
                type="email"
                placeholder="superadmin@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-3xl px-4 py-3.5 text-gray-900 text-sm placeholder-gray-400 focus:outline-none transition-all"
                style={INPUT_STYLE}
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
              <label className="text-[#2d2933] text-xs font-bold uppercase tracking-wider block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-3xl px-4 py-3.5 text-gray-900 text-sm placeholder-gray-400 focus:outline-none transition-all"
                  style={INPUT_STYLE}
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
              <p className="text-red-600 text-sm rounded-lg px-4 py-3" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-3xl text-white font-extrabold text-sm transition-all disabled:opacity-50 mt-4"
              style={{ background: GRADIENT, boxShadow: loading ? 'none' : GRADIENT_SHADOW }}
            >
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying…
                  </span>
                : 'Sign in as Super Admin'}
            </button>

            {/* Back to the school portal login */}
            <Link
              href="/login"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl font-bold text-sm transition-all border mt-2"
              style={{
                borderColor: 'rgba(79,70,229,0.25)',
                color: PRIMARY,
                backgroundColor: 'rgba(79,70,229,0.04)',
              }}
            >
              <Shield size={16} />
              School portal login
            </Link>
          </form>
        </div>
      </div>

      {/* Right panel — gradient */}
      <div
        className="hidden lg:block lg:w-1/2 min-h-screen relative overflow-hidden rounded-l-[200px] border-y-[22px] border-transparent bg-clip-padding"
        style={{ backgroundImage: GRADIENT }}
      >
        <AuthIllustration />
        <div className="absolute inset-0 flex items-center justify-center p-8">
          <div className="max-w-md text-center text-white">
            <h2 className="text-4xl xl:text-5xl font-black leading-[0.98] tracking-[-0.04em]">Super Admin Console</h2>
            <p className="mt-4 text-lg xl:text-xl text-white/85">Manage every school on the platform from one place.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
