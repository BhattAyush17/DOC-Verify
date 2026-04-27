'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';

export default function SignupPage() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const { error: authError } = await signUp(email, password);

    if (authError) {
      setError(authError.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-black">
      {/* ─── Left Panel (Branding) ─────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 border-r border-white/5 bg-[#050505]">
        <div className="absolute inset-0 bg-grid-pattern [mask-image:radial-gradient(ellipse_at_center,white,transparent_80%)] opacity-30 pointer-events-none" />

        <div className="relative z-10 max-w-md">
          <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center mb-8 shadow-xl shadow-white/10">
            <ShieldCheck size={28} strokeWidth={2.5} className="text-black" />
          </div>
          <h2 className="text-4xl font-medium mb-4 text-white">
            Join{' '}
            <span className="text-gray-500">DocVerify</span>
          </h2>
          <p className="text-gray-400 text-lg leading-relaxed font-light">
            Create your free account and start verifying documents with secure, expiring QR codes.
          </p>

          <div className="mt-10 space-y-5">
            {['Free tier friendly', 'SHA-256 integrity hashing', 'Custom QR expiration'].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-gray-400 font-light">
                <CheckCircle2 size={20} className="text-white" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Right Panel (Form) ────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-black">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-lg">
              <ShieldCheck size={20} strokeWidth={2.5} className="text-black" />
            </div>
            <span className="text-xl font-medium text-white">
              Doc<span className="text-gray-500">Verify</span>
            </span>
          </div>

          {success ? (
            <div className="text-center animate-scale-in">
              <div className="w-20 h-20 rounded-full bg-white/5 border border-white/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={36} className="text-white" />
              </div>
              <h1 className="text-3xl font-medium mb-3 text-white">Check Your Email</h1>
              <p className="text-gray-400 mb-8 font-light">
                We&apos;ve sent a confirmation link to <strong className="text-white">{email}</strong>.
                Please verify your email to continue.
              </p>
              <Link
                href="/login"
                className="inline-flex px-8 py-3.5 rounded-full font-medium bg-white text-black hover:bg-gray-200 transition-all"
              >
                Go to Login
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-medium mb-2 text-white">Create Account</h1>
              <p className="text-gray-400 mb-8 font-light">
                Start verifying documents in minutes
              </p>

              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm animate-scale-in">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2 text-gray-400">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-white/10 text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-white focus:border-white transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium mb-2 text-gray-400">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Min 6 characters"
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-white/10 text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-white focus:border-white transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2 text-gray-400">
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-white/10 text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-white focus:border-white transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl font-medium bg-white text-black hover:bg-gray-200 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin mr-2" />
                      Creating account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-gray-500">
                Already have an account?{' '}
                <Link href="/login" className="text-white hover:text-gray-300 font-medium transition-colors">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
