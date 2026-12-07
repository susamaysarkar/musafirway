import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../services/adminApi';
import { BrandMark } from '../../components/common/BrandMark';
import { SEOHead } from '../../components/common/SEOHead';

const DEV_ROLE_ACCOUNTS = [
  { label: 'Super Admin', email: 'admin@musafirway.com' },
  { label: 'Manager', email: 'priya.nair@musafirway.com' },
  { label: 'Sales (India)', email: 'kabir.sharma@musafirway.com' },
  { label: 'Booking Ops', email: 'vikram.rao@musafirway.com' },
  { label: 'Accountant', email: 'neha.kulkarni@musafirway.com' },
  { label: 'Content CMS', email: 'clara.conti@musafirway.com' },
];

export const AdminLoginPage: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<'login' | 'recover'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectPath = (location.state as { from?: string })?.from || '/admin';

  if (user) {
    return <Navigate to={redirectPath} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRecoveryMessage(null);
    setSubmitting(true);
    try {
      const res = await adminApi.requestPasswordReset(email);
      setRecoveryMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process password recovery.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Staff Sign In — MusafirWay Travel Management"
        description="Secure staff sign-in and password recovery for MusafirWay — Every Journey Has a Story."
        canonicalPath="/admin/login"
        noIndex
      />
      <div className="flex min-h-screen bg-slate-950 text-slate-900">
        {/* Left Brand Column */}
        <div className="hidden w-5/12 flex-col justify-between border-r border-white/10 bg-[#0F1E18] p-12 text-white lg:flex">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandMark className="h-10 w-10 shrink-0" variant="clay" />
              <div>
                <div className="font-serif text-2xl font-semibold leading-none">MusafirWay</div>
                <div className="mt-1 text-[10px] uppercase tracking-[0.18em] text-emerald-300/80">
                  Every Journey Has a Story.
                </div>
              </div>
            </Link>

            <h1 className="mt-16 font-serif text-4xl font-semibold leading-tight text-white">
              Unified CRM, Reservations, Finance &amp; Publishing.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Manage domestic Indian and international enquiries, convert qualified leads into
              confirmed bookings, issue GST tax invoices, coordinate group departures, and publish
              live destination content from a single MusafirWay workspace.
            </p>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-6 text-xs text-slate-400">
            <div className="flex items-center gap-2 text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>HTTP-Only JWT Session · Role-Based Access Control (7 Roles)</span>
            </div>
            <p>
              Authorized MusafirWay personnel only. All administrative actions are recorded in
              Activity Logs.
            </p>
          </div>
        </div>

        {/* Right Sign-In / Password Recovery Form */}
        <div className="flex flex-1 items-center justify-center bg-slate-50 p-6 sm:p-12">
          <div className="w-full max-w-md">
            <div className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
              <BrandMark className="h-9 w-9 shrink-0" />
              <div>
                <div className="font-serif text-xl font-semibold leading-none text-forest">
                  MusafirWay
                </div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                  Every Journey Has a Story.
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-forest/10 text-forest">
                <Lock className="h-5 w-5" />
              </div>

              {mode === 'login' ? (
                <>
                  <h2 className="mt-4 text-xl font-semibold text-slate-900">
                    Sign in to MusafirWay Admin
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter your employee credentials to access CRM, Bookings &amp; Studio CMS.
                  </p>

                  {error && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="admin-email"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Work Email
                      </label>
                      <input
                        id="admin-email"
                        type="email"
                        required
                        autoComplete="username"
                        placeholder="name@musafirway.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-forest focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="admin-password"
                          className="block text-xs font-medium text-slate-700"
                        >
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setRecoveryMessage(null);
                            setMode('recover');
                          }}
                          className="text-xs font-medium text-forest hover:underline"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <input
                        id="admin-password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-forest focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-light disabled:opacity-60"
                    >
                      <span>{submitting ? 'Signing in…' : 'Sign In to MusafirWay'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>

                  {/* Development-only role email helper (never bundled in production builds) */}
                  {import.meta.env.DEV && (
                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        <KeyRound className="h-3.5 w-3.5" /> Dev Role Selector (Local Only)
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {DEV_ROLE_ACCOUNTS.map((acc) => (
                          <button
                            key={acc.email}
                            type="button"
                            onClick={() => setEmail(acc.email)}
                            className={`rounded border px-2 py-1 text-[11px] font-medium transition ${
                              email === acc.email
                                ? 'border-forest bg-forest/10 text-forest'
                                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {acc.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <h2 className="mt-4 text-xl font-semibold text-slate-900">
                    MusafirWay Password Recovery
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter your MusafirWay work email to receive password recovery instructions.
                  </p>

                  {error && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {recoveryMessage && (
                    <div
                      role="status"
                      className="mt-4 flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{recoveryMessage}</span>
                    </div>
                  )}

                  <form onSubmit={handlePasswordRecovery} className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="recover-email"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Registered Work Email
                      </label>
                      <input
                        id="recover-email"
                        type="email"
                        required
                        placeholder="name@musafirway.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-forest focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-light disabled:opacity-60"
                    >
                      <span>
                        {submitting ? 'Sending instructions…' : 'Send Recovery Instructions'}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setRecoveryMessage(null);
                        setMode('login');
                      }}
                      className="flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-600 hover:text-forest"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
                    </button>
                  </form>
                </>
              )}
            </div>

            <div className="mt-5 text-center">
              <Link to="/" className="text-xs font-medium text-slate-500 hover:text-forest">
                ← Return to Public MusafirWay Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminLoginPage;
