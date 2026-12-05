import { useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, User, CheckCircle2 } from 'lucide-react';
import useAdminStore from '../store/useAdminStore';

const AuthPage = ({ initialMode = 'signin', onBack, onAuthSuccess }) => {
  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const footerBranding = useAdminStore((s) => s.config.landing.footerBranding);
  const isSignUp = mode === 'signup';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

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
                Import your existing resume, polish bullets with AI, run ATS diagnostics, and export clean PDF &amp; DOCX files.
              </p>
            </div>

            <div className="relative z-10 mt-8 space-y-2.5">
              {[
                'Smart PDF, DOCX & TXT import (up to 5 MB)',
                '5 precision templates with 1-page auto-fit',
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

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5A6068] mb-1.5">
                    Password
                  </label>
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

                {error && (
                  <div className="bg-[#FBF2F4] text-[#A85D50] text-xs font-semibold rounded-xl px-4 py-2.5">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#1A1C1E] hover:bg-[#58828B] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  {isSignUp ? 'Create Account' : 'Sign In'}
                  <ArrowRight className="w-4 h-4" />
                </button>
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
