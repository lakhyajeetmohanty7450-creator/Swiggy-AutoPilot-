import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, LogIn, Sparkles, Utensils } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, demoLogin, isDemoMode } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin() {
    setError('');
    setSubmitting(true);
    try {
      await demoLogin();
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbfaf7] px-4 py-10">
      <div className="w-full max-w-md rounded-[13px] border border-[#eceae3] bg-white p-6 shadow-[0_2px_12px_rgba(38,38,34,0.04)] sm:p-8">
        <div className="flex items-center gap-2.5 text-[20px] font-extrabold tracking-[-0.8px] text-[#292923]">
          <span className="grid h-8 w-8 place-items-center rounded-[11px] bg-[#ee5b35] text-white">
            <Utensils className="h-[18px] w-[18px]" />
          </span>
          <span>
            swiggy<span className="text-[14px] font-medium text-[#9c9b94]"> schedule</span>
          </span>
        </div>

        <h1 className="mt-6 text-[22px] font-extrabold text-[#262622]">Welcome back</h1>
        <p className="mt-1 text-[13px] text-[#898982]">
          Sign in to manage your recurring lunch &amp; dinner schedules.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-[10px] border border-[#e8e6df] px-3.5 py-2.5 text-[13px] text-[#262622] focus:border-[#ee5b35] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-bold text-[#ee5b35] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[10px] border border-[#e8e6df] px-3.5 py-2.5 text-[13px] text-[#262622] focus:border-[#ee5b35] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#ee5b35] px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#dc4c27] disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Sign In
          </button>
        </form>

        {isDemoMode && (
          <div className="mt-4 border-t border-[#eceae3] pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={handleDemoLogin}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#eceae3] bg-[#faf8f4] px-4 py-2.5 text-[12px] font-bold text-[#262622] transition hover:bg-[#f4f2ed] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-[#ee5b35]" />
              Continue as Demo Student
            </button>
          </div>
        )}

        <p className="mt-5 text-center text-[12px] text-[#898982]">
          New to Swiggy Scheduled Meals?{' '}
          <Link to="/register" className="font-bold text-[#ee5b35] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
