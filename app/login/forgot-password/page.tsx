'use client';
import { useEffect, useState } from 'react';
import { api, endpoints } from '@/lib/api';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useSelectedSchool } from '@/hooks/useSelectedSchool';
import { AuthIllustration } from '@/components/ui/AuthIllustration';
import Link from 'next/link';
import { ArrowLeft, Download, Mail, X } from 'lucide-react';

const INPUT_STYLE: React.CSSProperties = {
  background: 'rgba(249,250,251,0.8)',
  border: '1px solid rgba(229,231,235,0.8)',
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const { state: pwaState, install: pwaInstall } = usePWAInstall();
  // Follow the school's selected brand colour (indigo fallback until a school is chosen).
  const { school, loading: schoolLoading } = useSelectedSchool();
  const primary = school?.primaryColor || '#4f46e5';
  const gradient = `linear-gradient(135deg, ${primary} 0%, ${primary}b3 100%)`;
  const heroGradient = `linear-gradient(160deg, ${primary} 0%, color-mix(in srgb, ${primary} 62%, #000) 100%)`;
  const gradientShadow = `0 4px 20px ${primary}73`;
  const heading = sent ? 'Check your email' : 'Forgot password?';
  const subheading = sent
    ? 'If that email is registered, a 6-digit reset code is on its way.'
    : 'Enter your email address and we’ll send you a reset code.';
  const [installModalOpen, setInstallModalOpen] = useState(false);

  // Offer the install prompt as a modal as soon as the page loads and the
  // browser has made it installable (or on iOS, where the steps are manual).
  useEffect(() => {
    setInstallModalOpen(pwaState === 'ready' || pwaState === 'ios');
  }, [pwaState]);

  if (schoolLoading) {
    return (
      <div
        className="min-h-screen w-full"
        style={{ backgroundColor: 'var(--school-primary, #ffffff)' }}
      />
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post(endpoints.auth.forgotPassword, { email });
      setSent(true);
    } catch (err: any) {
      setError(err?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const installModal = installModalOpen && (pwaState === 'ready' || pwaState === 'ios') ? (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Install Smart Campus app"
    >
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <img
            src="/images/logo2.png"
            alt="Smart Campus icon"
            className="w-12 h-12 rounded-xl object-cover border border-purple-100 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[#141414] font-extrabold text-base">Install Smart Campus</p>
            <p className="text-[#2d2933] text-sm font-medium mt-0.5">
              {pwaState === 'ios'
                ? 'Add it to your home screen for a faster, full-screen experience.'
                : 'Install for quick access — works offline, no app store required.'}
            </p>
          </div>
        </div>

        {pwaState === 'ios' && (
          <ol className="mt-4 space-y-1.5 text-sm text-gray-600">
            <li>1. Tap the <strong>Share</strong> button (⎋) in Safari&apos;s toolbar.</li>
            <li>2. Scroll down and tap <strong>&quot;Add to Home Screen&quot;</strong>.</li>
            <li>3. Tap <strong>&quot;Add&quot;</strong> to confirm.</li>
          </ol>
        )}

        <div className="mt-5 space-y-2">
          {pwaState === 'ready' && (
            <button
              type="button"
              onClick={() => { pwaInstall(); setInstallModalOpen(false); }}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl text-white font-extrabold text-sm transition-all"
              style={{ background: gradient, boxShadow: gradientShadow }}
            >
              <Download size={16} />
              Install App
            </button>
          )}
          <button
            type="button"
            onClick={() => setInstallModalOpen(false)}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl font-bold text-sm transition-all border border-gray-200 text-gray-600 hover:bg-gray-50"
          >
            <X size={16} />
            Remove
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* Left panel — forgot password form */}
      <div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col lg:p-8 lg:overflow-y-auto relative overflow-hidden">
        {/* Mobile hero — dark brand background above the form */}
        <div
          className="lg:hidden relative px-5 pt-6 pb-8 overflow-hidden"
          style={{ backgroundImage: heroGradient }}
        >
          <Link
            href="/login"
            className="flex items-center gap-1.5 text-sm text-white/80 hover:text-white mb-6 transition-colors w-fit"
          >
            <ArrowLeft size={15} /> Back to login
          </Link>

          <div className="mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white bg-white/15">
                <Mail size={18} />
              </div>
              <div>
                <p className="text-white font-extrabold text-sm">Smart Campus</p>
                <p className="text-white/80 text-xs font-medium">Account recovery</p>
              </div>
            </div>
          </div>

          <h1 className="text-white text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">{heading}</h1>
          <p className="text-white/85 text-sm font-medium">{subheading}</p>
        </div>

        <div className="w-full max-w-md mx-auto lg:my-auto px-5 pt-5 pb-8 lg:p-0 lg:py-10 relative z-10">
          <Link
            href="/login"
            className="hidden lg:flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors w-fit"
          >
            <ArrowLeft size={15} /> Back to login
          </Link>

          {/* Header (desktop) */}
          <div className="hidden lg:block mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white" style={{ background: gradient }}>
                <Mail size={18} />
              </div>
              <div>
                <p className="text-[#141414] font-extrabold text-sm">Smart Campus</p>
                <p className="text-[#2d2933] text-xs font-medium">Account recovery</p>
              </div>
            </div>
          </div>

          <h1 className="hidden lg:block text-[#141414] text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">{heading}</h1>
          <p className="hidden lg:block text-[#2d2933] text-sm font-medium mb-8">{subheading}</p>

          {sent ? (
            <>
              <p className="text-[#2d2933] text-sm font-medium mb-8">
                If <strong className="text-gray-700">{email}</strong> is registered, a 6-digit reset code has been sent. It expires in 15 minutes.
              </p>
              <Link
                href={`/login/reset-password?email=${encodeURIComponent(email)}`}
                className="w-full flex items-center justify-center py-3.5 rounded-3xl text-white font-extrabold text-sm transition-all"
                style={{ background: gradient, boxShadow: gradientShadow }}
              >
                Enter reset code
              </Link>
            </>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-[#2d2933] text-xs font-bold uppercase tracking-wider block mb-2">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-3xl px-4 py-3.5 text-gray-900 text-sm placeholder-gray-400 focus:outline-none transition-all"
                    style={INPUT_STYLE}
                    onFocus={(event) => {
                      event.currentTarget.style.borderColor = primary;
                      event.currentTarget.style.background = 'rgba(241, 245, 249, 0.8)';
                    }}
                    onBlur={(event) => {
                      event.currentTarget.style.borderColor = 'rgba(229, 231, 235, 0.8)';
                      event.currentTarget.style.background = 'rgba(249, 250, 251, 0.8)';
                    }}
                  />
                </div>
                {error && (
                  <p className="text-red-600 text-sm rounded-lg px-4 py-3" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-3xl text-white font-extrabold text-sm transition-all disabled:opacity-50 mt-4"
                  style={{ background: gradient, boxShadow: loading ? 'none' : gradientShadow }}
                >
                  {loading
                    ? <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Sending…
                      </span>
                    : 'Send reset code'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Right panel — gradient */}
      <div
        className="hidden lg:block lg:w-1/2 min-h-screen relative overflow-hidden rounded-l-[200px] border-y-[22px] border-transparent bg-clip-padding"
        style={{ backgroundImage: gradient }}
      >
        <AuthIllustration />
        <div className="absolute inset-0 flex items-center justify-center p-8">
          <div className="max-w-md text-center text-white">
            <h2 className="text-4xl xl:text-5xl font-black leading-[0.98] tracking-[-0.04em]">Account Recovery</h2>
            <p className="mt-4 text-lg xl:text-xl text-white/85">We&apos;ll email you a 6-digit code to reset your password.</p>
          </div>
        </div>
      </div>

      {installModal}
    </div>
  );
}
