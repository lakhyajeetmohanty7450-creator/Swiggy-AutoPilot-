import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, UserPlus, Utensils } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register(name.trim(), email.trim(), password);
      if (res.needsEmailConfirm) {
        setNotice('Account created! Please check your email to confirm, then sign in.');
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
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

        <h1 className="mt-6 text-[22px] font-extrabold text-[#262622]">Create your account</h1>
        <p className="mt-1 text-[13px] text-[#898982]">
          Plan recurring lunches &amp; dinners with full daily control.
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

        {notice && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-[10px] border border-emerald-200 bg-[#eef4e9] px-3.5 py-2.5 text-xs font-semibold text-[#46643d]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Arjun Sharma"
              className="w-full rounded-[10px] border border-[#e8e6df] px-3.5 py-2.5 text-[13px] text-[#262622] focus:border-[#ee5b35] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
            >
              Email
            </label>
            <input
              id="reg-email"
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
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
            >
              Password (min 6 chars)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[10px] border border-[#e8e6df] px-3.5 py-2.5 text-[13px] text-[#262622] focus:border-[#ee5b35] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
            >
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
              <UserPlus className="h-4 w-4" />
            )}
            Create Account
          </button>
        </form>

        <p className="mt-5 text-center text-[12px] text-[#898982]">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#ee5b35] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
