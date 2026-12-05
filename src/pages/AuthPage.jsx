import { useState, useEffect } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, User, CheckCircle2 } from 'lucide-react';
import useAdminStore from '../store/useAdminStore';
import { supabase, syncUserProfile } from '../lib/supabase';

const AuthPage = ({ initialMode = 'signin', onBack, onAuthSuccess }) => {
  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup' | 'forgot' | 'recovery'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const footerBranding = useAdminStore((s) => s.config.landing.footerBranding);
  const isSignUp = mode === 'signup';
  const isForgot = mode === 'forgot';
  const isRecovery = mode === 'recovery';

  const handleGoogleAuth = async () => {
    setError('');
    setInfo('');
    if (!supabase) {
      setError('Supabase is not configured. Check your .env keys.');
      return;
    }
    setLoading(true);
    try {
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (oauthErr) throw oauthErr;
    } catch (err) {
      setError(err?.message || 'Google sign-in failed.');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    if (isForgot) {
      if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setError('Please enter your account email address.');
        return;
      }
      if (!supabase) {
        setError('Supabase is not configured. Check your .env keys.');
        return;
      }
      setLoading(true);
      try {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: `${window.location.origin}/login`,
        });
        if (resetErr) throw resetErr;
        setInfo('Password reset link sent! Please check your email inbox.');
      } catch (err) {
        setError(err?.message || 'Could not send reset link.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (isRecovery) {
      if (password.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (!supabase) {
        setError('Supabase is not configured.');
        return;
      }
      setLoading(true);
      try {
        const { data, error: updErr } = await supabase.auth.updateUser({ password });
        if (updErr) throw updErr;
        const supaUser = data?.user;
        const nextUser = {
          id: supaUser?.id,
          name: supaUser?.user_metadata?.full_name || supaUser?.email?.split('@')[0] || 'User',
          email: supaUser?.email || '',
          signedInAt: new Date().toISOString(),
        };
        if (onAuthSuccess) onAuthSuccess(nextUser);
      } catch (err) {
        setError(err?.message || 'Could not update password.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (isSignUp && !trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (supabase) {
      setLoading(true);
      try {
        if (isSignUp) {
          const { data, error: signUpErr } = await supabase.auth.signUp({
            email: trimmedEmail,
            password,
            options: {
              data: { full_name: trimmedName },
              emailRedirectTo: `${window.location.origin}/dashboard`,
            },
          });
          if (signUpErr) throw signUpErr;
          if (data?.user && !data?.session) {
            setInfo('Account created! Check your email to confirm your account, or disable "Confirm email" in Supabase Auth settings for instant login.');
            setMode('signin');
            setLoading(false);
            return;
          }
          const supaUser = data?.user;
          const user = {
            id: supaUser?.id,
            name: trimmedName,
            email: trimmedEmail,
            signedInAt: new Date().toISOString(),
          };
          await syncUserProfile(supaUser?.id, user);
          if (onAuthSuccess) onAuthSuccess(user);
        } else {
          const { data, error: signInErr } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          });
          if (signInErr) throw signInErr;
          const supaUser = data?.user;
          const user = {
            id: supaUser?.id,
            name: supaUser?.user_metadata?.full_name || trimmedEmail.split('@')[0],
            email: supaUser?.email || trimmedEmail,
            signedInAt: new Date().toISOString(),
          };
          await syncUserProfile(supaUser?.id, user);
          if (onAuthSuccess) onAuthSuccess(user);
        }
      } catch (err) {
        setError(err?.message || 'Authentication failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    const user = {
      name: isSignUp ? trimmedName : trimmedEmail.split('@')[0],
      email: trimmedEmail,
      signedInAt: new Date().toISOString(),
    };

    if (onAuthSuccess) {
      onAuthSuccess(user);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-white text-[#1A1C1E] font-sans antialiased flex flex-col justify-between px-4 py-5 md:px-8 md:py-7 selection:bg-[#58828B] selection:text-white">
      <style>{`
        .font-display-tight {
          font-family: 'Anton', sans-serif;
          letter-spacing: 0.015em;
          line-height: 0.94;
        }
      `}</style>

      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1A1C1E] bg-[#F4F6F7] hover:bg-[#E8ECEF] px-4 py-2 rounded-full transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#58828B]" />
          Back to Home
        </button>

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-[#1A1C1E] text-white flex items-center justify-center shadow-xs">
            <span className="font-serif italic text-base leading-none pr-0.5">L</span>
          </div>
          <span className="font-bold text-sm tracking-tight text-[#1A1C1E]">Lexicon.</span>
        </div>
      </div>

      {/* Main Split Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-5xl mx-auto my-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[2rem] overflow-hidden bg-[#F4F6F7] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)]">
          {/* Left Branded Teal-Slate Visual Panel */}
          <div className="lg:col-span-5 bg-gradient-to-b from-[#658E97] via-[#58828B] to-[#466B73] text-white p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-56 h-56 rounded-full bg-[#F4C7CE]/25 blur-3xl pointer-events-none" />
            <div className="absolute bottom-6 -left-10 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 rounded-full px-3.5 py-1.5 mb-6">
                <span className="w-2 h-2 rounded-full bg-[#F4C7CE]" />
                <span className="text-[11px] font-bold uppercase tracking-wider">Lexicon Studio</span>
              </div>

              <h2 className="font-display-tight text-4xl sm:text-5xl uppercase tracking-tight text-white">
                {isSignUp ? 'START YOUR CAREER UPGRADE' : 'WELCOME BACK TO LEXICON'}
              </h2>
              <p className="text-white/85 text-xs sm:text-sm leading-relaxed mt-3">
                Import your existing resume, polish bullets with AI, run ATS diagnostics, and export clean A4 PDFs.
              </p>
            </div>

            <div className="relative z-10 mt-8 space-y-2.5">
              {[
                'Smart PDF, DOCX & TXT import (up to 5 MB)',
                '110+ templates with 1-page A4 auto-fit',
                '0–100 ATS keyword & impact diagnostics',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs rounded-xl px-3.5 py-2.5 text-xs text-white/95"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#F4C7CE] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-10 flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto">
              <div className="mb-6">
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-[#EEF3F4] px-3 py-1 rounded-full mb-2.5">
                  {isSignUp ? 'Create Account' : 'Account Access'}
                </span>
                <h1 className="font-display-tight text-3xl sm:text-4xl uppercase text-[#1A1C1E]">
                  {isSignUp ? 'SIGN UP FOR LEXICON' : 'SIGN IN TO STUDIO'}
                </h1>
              </div>

              {/* Mode Toggle */}
              <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#F4F6F7] rounded-full mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError('');
                  }}
                  className={`relative py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-colors cursor-pointer ${
                    !isSignUp ? 'text-white' : 'text-[#5A6068] hover:text-[#1A1C1E]'
                  }`}
                >
                  {!isSignUp && (
                    <motion.span
                      layoutId="authModePill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 bg-[#1A1C1E] rounded-full shadow-xs"
                    />
                  )}
                  <span className="relative z-10">Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`relative py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-colors cursor-pointer ${
                    isSignUp ? 'text-white' : 'text-[#5A6068] hover:text-[#1A1C1E]'
                  }`}
                >
                  {isSignUp && (
                    <motion.span
                      layoutId="authModePill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 bg-[#1A1C1E] rounded-full shadow-xs"
                    />
                  )}
                  <span className="relative z-10">Sign Up</span>
                </button>
              </div>

              {/* Google OAuth Button */}
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={loading}
                className="w-full py-3 px-4 rounded-full bg-white border border-[#E2E6E8] hover:border-[#1A1C1E] hover:bg-[#F8FAFB] text-[#1A1C1E] text-xs font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.05 21.18 7.21 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.03 14.02A7.18 7.18 0 0 1 4.65 12c0-.7.13-1.38.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.16l4-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.82 1.03 6.84l4 3.14c.98-2.94 3.73-5.23 6.97-5.23Z" />
                </svg>
                {isSignUp ? 'Continue with Google' : 'Sign in with Google'}
              </button>

              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-[#E8ECEF]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">or with email</span>
                <div className="flex-1 h-px bg-[#E8ECEF]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence initial={false}>
                  {isSignUp && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A6068] mb-1.5">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#58828B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Alex Morgan"
                          className="w-full pl-10 pr-4 py-3 bg-[#F4F6F7] rounded-xl text-sm text-[#1A1C1E] outline-none focus:bg-white focus:ring-2 focus:ring-[#58828B] transition-all"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {!isRecovery && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A6068] mb-1.5">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#58828B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-3 bg-[#F4F6F7] rounded-xl text-sm text-[#1A1C1E] outline-none focus:bg-white focus:ring-2 focus:ring-[#58828B] transition-all"
                      />
                    </div>
                  </div>
                )}

                {!isForgot && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A6068]">
                        {isRecovery ? 'New Password' : 'Password'}
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot');
                            setError('');
                            setInfo('');
                          }}
                          className="text-[11px] font-bold text-[#58828B] hover:underline cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#58828B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 bg-[#F4F6F7] rounded-xl text-sm text-[#1A1C1E] outline-none focus:bg-white focus:ring-2 focus:ring-[#58828B] transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6068] hover:text-[#1A1C1E] cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-[#FBF2F4] text-[#A85D50] text-xs font-semibold rounded-xl px-4 py-2.5">
                    {error}
                  </div>
                )}

                {info && (
                  <div className="bg-[#EEF3F4] text-[#466B73] text-xs font-semibold rounded-xl px-4 py-2.5">
                    {info}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-[#1A1C1E] hover:bg-[#58828B] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50"
                >
                  {loading
                    ? 'Please wait...'
                    : isForgot
                      ? 'Send Reset Link'
                      : isRecovery
                        ? 'Update Password'
                        : isSignUp
                          ? 'Create Account'
                          : 'Sign In'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                {(isForgot || isRecovery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setError('');
                      setInfo('');
                    }}
                    className="w-full text-center text-xs font-bold text-[#5A6068] hover:text-[#1A1C1E] pt-1 cursor-pointer"
                  >
                    ← Back to Sign In
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <div className="text-center text-xs text-[#5A6068]">
        © {new Date().getFullYear()} Lexicon Systems.{' '}
        <strong className="text-[#1A1C1E]">{footerBranding}</strong>
      </div>
    </div>
    </MotionConfig>
  );
};

export default AuthPage;
