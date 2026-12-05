import { useState, useEffect } from 'react';
import { ArrowLeft, User, LogOut, Download, Upload, RotateCcw, Check } from 'lucide-react';

export default function ProfilePage({
  onBack,
  user,
  onUpdateUser,
  onSignOut,
  onSignIn,
  resumeData,
  activeTemplate,
  pageCapacity,
  versionsCount,
  visual,
  onUpdateRole,
  onRestoreBackup,
  onResetResume,
}) {
  const [name, setName] = useState(user?.name || resumeData?.personalInfo?.fullName || '');
  const [email, setEmail] = useState(user?.email || resumeData?.personalInfo?.email || '');
  const [role, setRole] = useState(resumeData?.personalInfo?.role || '');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setName(user?.name || resumeData?.personalInfo?.fullName || '');
    setEmail(user?.email || resumeData?.personalInfo?.email || '');
    setRole(resumeData?.personalInfo?.role || '');
  }, [user, resumeData]);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateUser({
      ...(user || {}),
      name: name.trim() || 'User',
      email: email.trim(),
    });
    onUpdateRole(role.trim());
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleDownloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      activeTemplate,
      visual,
      resumeData,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (resumeData?.personalInfo?.fullName || 'Resume').replace(/\s+/g, '_');
    a.download = `${safeName}_Backup.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.resumeData) {
          onRestoreBackup(parsed.resumeData, parsed.activeTemplate);
        } else if (parsed.personalInfo) {
          onRestoreBackup(parsed);
        }
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2000);
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const avatarPhoto = resumeData?.personalInfo?.photo;

  return (
    <div className="min-h-screen bg-[#F4F6F7] text-[#1A1C1E] font-sans">
      {/* Top Bar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#E8ECEF] sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#1A1C1E] hover:text-[#58828B] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Studio
          </button>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#58828B]">
            Profile &amp; Account
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-8 space-y-6">
        {/* Profile Header Card */}
        <section className="bg-white rounded-3xl border border-[#E8ECEF] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {avatarPhoto ? (
              <img
                src={avatarPhoto}
                alt="Profile"
                className="w-16 h-16 rounded-2xl object-cover border border-zinc-200 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#1A1C1E] text-white flex items-center justify-center text-2xl font-bold shrink-0">
                {(name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1A1C1E] tracking-tight">
                {name || 'Guest Profile'}
              </h1>
              <p className="text-sm text-[#5A6068]">{email || 'Not signed in'}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:w-auto">
            <div className="bg-[#F8FAFB] border border-[#E8ECEF] rounded-2xl px-3.5 py-2.5 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Template</div>
              <div className="text-xs font-black text-[#1A1C1E] truncate mt-0.5 uppercase max-w-[80px]">{activeTemplate}</div>
            </div>
            <div className="bg-[#F8FAFB] border border-[#E8ECEF] rounded-2xl px-3.5 py-2.5 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Page Fill</div>
              <div className="text-xs font-black text-[#1A1C1E] mt-0.5">{pageCapacity}%</div>
            </div>
            <div className="bg-[#F8FAFB] border border-[#E8ECEF] rounded-2xl px-3.5 py-2.5 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Versions</div>
              <div className="text-xs font-black text-[#1A1C1E] mt-0.5">{versionsCount}</div>
            </div>
          </div>
        </section>

        {/* Account Details Form */}
        <section className="bg-white rounded-3xl border border-[#E8ECEF] p-6 sm:p-8 shadow-xs">
          <h2 className="text-base font-bold text-[#1A1C1E] mb-4">Account Details</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFB] border border-[#E8ECEF] text-sm font-medium text-[#1A1C1E] focus:outline-none focus:border-[#58828B] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFB] border border-[#E8ECEF] text-sm font-medium text-[#1A1C1E] focus:outline-none focus:border-[#58828B] focus:bg-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                Target Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Full-Stack Engineer"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFB] border border-[#E8ECEF] text-sm font-medium text-[#1A1C1E] focus:outline-none focus:border-[#58828B] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#1A1C1E] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {savedNotice ? <Check className="w-4 h-4 text-emerald-400" /> : null}
              {savedNotice ? 'Profile Saved' : 'Save Profile Changes'}
            </button>
          </form>
        </section>

        {/* Resume Backup & Workspace */}
        <section className="bg-white rounded-3xl border border-[#E8ECEF] p-6 sm:p-8 shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#1A1C1E]">Resume Backup &amp; Workspace</h2>
            <p className="text-xs text-[#5A6068] mt-0.5">Export or restore your resume data as a JSON file, or reset your workspace.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="px-5 py-2.5 rounded-full bg-[#EEF3F4] hover:bg-[#DCE6E8] text-[#1A1C1E] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#58828B]" />
              Backup JSON
            </button>
            <label className="px-5 py-2.5 rounded-full bg-[#F4F6F7] hover:bg-[#E8ECEF] text-[#1A1C1E] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer">
              <Upload className="w-4 h-4" />
              Restore JSON
              <input type="file" accept=".json,application/json" className="hidden" onChange={handleImportBackup} />
            </label>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear current resume data and start fresh?')) {
                  onResetResume();
                  onBack();
                }
              }}
              className="px-5 py-2.5 rounded-full bg-white hover:bg-zinc-50 border border-[#E8ECEF] text-[#5A6068] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Start Fresh Resume
            </button>
          </div>
        </section>

        {/* Account Session */}
        <section className="bg-white rounded-3xl border border-[#E8ECEF] p-6 sm:p-8 shadow-xs flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#1A1C1E]">Session</h2>
            <p className="text-xs text-[#5A6068] mt-0.5">{user ? 'Signed in to your local studio session.' : 'Currently browsing as guest.'}</p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="px-5 py-2.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 rounded-full bg-[#1A1C1E] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" />
              Sign In / Create Account
            </button>
          )}
        </section>
      </main>
    </div>
  );
}
