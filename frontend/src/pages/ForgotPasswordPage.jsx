import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail, Utensils } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function ForgotPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { forgotPassword, resetPassword } = useAuth();

  const isResetMode = location.pathname === '/reset-password';

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      if (isResetMode) {
        if (newPassword.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await resetPassword(newPassword);
        setMessage('Password updated! Redirecting to dashboard...');
        setTimeout(() => navigate('/', { replace: true }), 1200);
      } else {
        const res = await forgotPassword(email.trim());
        setMessage(res.message || 'Check your email for a password reset link.');
      }
    } catch (err) {
      setError(err.message || 'Request failed');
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

        <h1 className="mt-6 text-[22px] font-extrabold text-[#262622]">
          {isResetMode ? 'Set a new password' : 'Reset your password'}
        </h1>
        <p className="mt-1 text-[13px] text-[#898982]">
          {isResetMode
            ? 'Enter your new password below.'
            : "Enter your account email and we'll send a password reset link."}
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

        {message && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-[10px] border border-emerald-200 bg-[#eef4e9] px-3.5 py-2.5 text-xs font-semibold text-[#46643d]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isResetMode ? (
            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
              >
                New Password (min 6 chars)
              </label>
              <input
                id="new-password"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-[10px] border border-[#e8e6df] px-3.5 py-2.5 text-[13px] text-[#262622] focus:border-[#ee5b35] focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label
                htmlFor="forgot-email"
                className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
              >
                Email
              </label>
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-[10px] border border-[#e8e6df] px-3.5 py-2.5 text-[13px] text-[#262622] focus:border-[#ee5b35] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#ee5b35] px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#dc4c27] disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            {isResetMode ? 'Update Password' : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-[12px] font-bold text-[#595950] hover:text-[#262622]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
