import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  FileText,
  Settings,
  Layout,
  Target,
  History,
  Cpu,
  Zap,
  MousePointer2,
  Sparkles,
  Upload,
  Eye,
  X,
  ChevronDown,
  LogOut,
  User,
} from 'lucide-react';

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import AdminPage from './pages/AdminPage';
import PremiumButton from './components/ui/PremiumButton';
import SidebarItem from './components/ui/SidebarItem';
import ResumeOutput from './components/resume/ResumeOutput';

import MasterContent from './components/tabs/MasterContent';
import AIPrecision from './components/tabs/AIPrecision';
import VisualEngine from './components/tabs/VisualEngine';
import ATSDiagnostics from './components/tabs/ATSDiagnostics';
import VersionHistory from './components/tabs/VersionHistory';
import SmartImport from './components/tabs/SmartImport';

import SecurityWrapper from './components/ui/SecurityWrapper';
import ProfilePage from './pages/ProfilePage';

import useResumeStore from './store/useResumeStore';
import useAdminStore from './store/useAdminStore';
import { PDFDocument } from './components/resume/PDFDocument';
import { pdf } from '@react-pdf/renderer';
import {
  supabase,
  loadUserCloudData,
  saveResumeToCloud,
  saveVersionToCloud,
  saveAtsReportToCloud,
  syncUserProfile,
} from './lib/supabase';

function getRouteFromPath(pathname) {
  if (pathname === '/admin') return { view: 'admin', authMode: 'signin' };
  if (pathname === '/login') return { view: 'auth', authMode: 'signin' };
  if (pathname === '/signup') return { view: 'auth', authMode: 'signup' };
  if (pathname === '/dashboard') return { view: 'dashboard', authMode: 'signin' };
  if (pathname === '/profile') return { view: 'profile', authMode: 'signin' };
  return { view: 'landing', authMode: 'signin' };
}

export default function App() {
  const [view, setView] = useState(() =>
    typeof window !== 'undefined' ? getRouteFromPath(window.location.pathname).view : 'landing'
  );
  const [authMode, setAuthMode] = useState(() =>
    typeof window !== 'undefined' ? getRouteFromPath(window.location.pathname).authMode : 'signin'
  );
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('lexicon_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authChecking, setAuthChecking] = useState(Boolean(supabase));
  const [activeTab, setActiveTab] = useState('content');
  const [isCompiling, setIsCompiling] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 768px)').matches);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [pageCapacity, setPageCapacity] = useState(0);
  const [fitScale, setFitScale] = useState(1);
  const [contentScale, setContentScale] = useState(1);

  const resumeData = useResumeStore(s => s.resumeData);
  const activeTemplate = useResumeStore(s => s.activeTemplate);
  const visual = useResumeStore(s => s.visual);
  const saveVersion = useResumeStore(s => s.saveVersion);
  const versions = useResumeStore(s => s.versions);
  const setResumeData = useResumeStore(s => s.setResumeData);
  const updatePersonalInfo = useResumeStore(s => s.updatePersonalInfo);
  const setActiveTemplate = useResumeStore(s => s.setActiveTemplate);
  const atsResults = useResumeStore(s => s.atsResults);
  const hydrateFromCloud = useResumeStore(s => s.hydrateFromCloud);
  const adminConfig = useAdminStore(s => s.config);
  const recordEvent = useAdminStore(s => s.recordEvent);

  const navigateTo = useCallback((nextView, mode = null) => {
    const pathMap = {
      landing: '/',
      dashboard: '/dashboard',
      admin: '/admin',
      profile: '/profile',
      auth: mode === 'signup' ? '/signup' : '/login',
    };
    const nextPath = pathMap[nextView] || '/';
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    if (mode) setAuthMode(mode);
    setView(nextView);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const route = getRouteFromPath(window.location.pathname);
      setView(route.view);
      setAuthMode(route.authMode);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Panel Resizing State
  const [sidebarWidth, setSidebarWidth] = useState(288); // 288px = w-72
  const [previewWidth, setPreviewWidth] = useState(() =>
    window.matchMedia('(max-width: 768px)').matches ? 0 : window.innerWidth * 0.45
  );

  const sidebarRef = useRef(null);
  const previewRef = useRef(null);

  // Mobile detection
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const handler = (e) => {
      setIsMobile(e.matches);
      if (!e.matches) {
        setPreviewWidth((prev) => (prev === 0 ? window.innerWidth * 0.45 : prev));
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);



  // Calculate fit scale based on available container width
  useEffect(() => {
    const calculateScale = () => {
      if (!isMobile && previewRef.current) {
        // Desktop has p-10 (40px on each side)
        const availableWidth = previewRef.current.offsetWidth - 80;
        setFitScale(availableWidth / 794);
      } else if (isMobile) {
        // Mobile container has px-4 (16px on each side)
        const mobileContainer = document.getElementById('mobile-preview-container');
        if (mobileContainer) {
          const availableWidth = mobileContainer.offsetWidth - 32;
          setFitScale(availableWidth / 794);
        }
      }
    };
    calculateScale();
    // Re-calculate after a slight delay to ensure flex layouts have settled
    const timer = setTimeout(calculateScale, 100);
    window.addEventListener('resize', calculateScale);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calculateScale);
    };
  }, [previewWidth, isMobile, showMobilePreview, view]);

  // Measure content to calculate one-page auto-fit scale
  useEffect(() => {
    const timer = setTimeout(() => {
      const measureArea = document.getElementById('resume-measure-area');
      if (measureArea) {
        // Measure the inner rendered resume height at 794px A4 width
        const H = measureArea.firstElementChild?.scrollHeight || measureArea.scrollHeight;
        const capacity = Math.round((H / 1123) * 100);
        setPageCapacity(capacity);

        if (H > 1123) {
          // Strict scale to shrink overflowing content onto 1 A4 page
          setContentScale(1123 / H);
        } else if (H > 550 && H < 1070) {
          // Auto-fill A4 page cleanly (~97% height) with no wasted bottom space
          setContentScale(Math.min(1.18, 1090 / H));
        } else {
          setContentScale(1);
        }
      }
    }, 400); // Allow fonts to settle
    return () => clearTimeout(timer);
  }, [resumeData, activeTemplate, visual]);

  const startSidebarResizer = useCallback((e) => {
    if (isMobile) return;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarRef.current ? sidebarRef.current.offsetWidth : 288;
    let finalWidth = startWidth;

    const onMouseMove = (moveEvent) => {
      finalWidth = startWidth + (moveEvent.clientX - startX);
      if (finalWidth > 150 && finalWidth < 600) {
        if (sidebarRef.current) sidebarRef.current.style.width = `${finalWidth}px`;
      }
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = 'default';
      setSidebarWidth(finalWidth);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.style.cursor = 'col-resize';
  }, [isMobile]);

  const startPreviewResizer = useCallback((e) => {
    if (isMobile) return;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = previewRef.current ? previewRef.current.offsetWidth : (window.innerWidth * 0.45);
    let finalWidth = startWidth;

    const onMouseMove = (moveEvent) => {
      finalWidth = startWidth - (moveEvent.clientX - startX);
      if (finalWidth > 300 && finalWidth < window.innerWidth - 300) {
        if (previewRef.current) previewRef.current.style.width = `${finalWidth}px`;
      }
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = 'default';
      setPreviewWidth(finalWidth);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.style.cursor = 'col-resize';
  }, [isMobile]);

  // Compilation simulation
  useEffect(() => {
    if (view === 'dashboard') {
      const startTimer = setTimeout(() => setIsCompiling(true), 0);
      const timer = setTimeout(() => setIsCompiling(false), 800);
      return () => {
        clearTimeout(startTimer);
        clearTimeout(timer);
      };
    }
  }, [resumeData, activeTemplate, view, visual]);

  const triggerBlobDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const openPrintToPdfFallback = () => {
    const previewEl = document.querySelector('#resume-measure-area');
    if (!previewEl) return false;
    const win = window.open('', '_blank', 'width=900,height=1100');
    if (!win) return false;
    const headStyles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((el) => el.outerHTML)
      .join('\n');
    const printScale = contentScale || 1;
    win.document.write(`<!DOCTYPE html><html><head><title>${resumeData?.personalInfo?.fullName || 'Resume'}</title>${headStyles}<style>@page{size:A4;margin:0;}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}html,body{margin:0;padding:0;width:210mm;background:#fff;}.print-fit{width:${(100 / printScale).toFixed(2)}%;transform:scale(${printScale});transform-origin:top left;}</style></head><body><div class="print-fit">${previewEl.innerHTML}</div></body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 350);
    return true;
  };

  const handleExportPDF = async () => {
    // Non-dense templates (Two-Column, Top Banner, Swiss, etc.) export directly from the live template HTML
    if (activeTemplate && activeTemplate !== 'dense') {
      if (openPrintToPdfFallback()) {
        recordEvent('pdfExports', 'Exported resume as PDF');
        return;
      }
    }
    try {
      const safeName = String(resumeData?.personalInfo?.fullName || 'Resume').trim().replace(/\s+/g, '_') || 'Resume';
      const blob = await pdf(<PDFDocument data={resumeData} visual={visual} scale={contentScale} />).toBlob();
      triggerBlobDownload(blob, `${safeName}.pdf`);
      recordEvent('pdfExports', 'Exported resume as PDF');
    } catch (err) {
      console.error('PDF engine failed, opening print-to-PDF fallback', err);
      if (openPrintToPdfFallback()) return;
      alert(`Failed to generate PDF: ${err?.message || 'Unknown error'}`);
    }
  };

  // Restore Supabase session & cloud data on load / auth state changes
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const applySession = async (session) => {
      if (!active || !session?.user) return;
      const supaUser = session.user;
      const nextUser = {
        id: supaUser.id,
        name: supaUser.user_metadata?.full_name || supaUser.email?.split('@')[0] || 'User',
        email: supaUser.email || '',
      };
      setUser(nextUser);
      try {
        localStorage.setItem('lexicon_user', JSON.stringify(nextUser));
      } catch {
        // Ignore storage errors
      }
      await syncUserProfile(supaUser.id, {
        fullName: nextUser.name,
        email: nextUser.email,
        avatarUrl: supaUser.user_metadata?.avatar_url || '',
      });
      const cloud = await loadUserCloudData(supaUser.id);
      if (active && cloud) {
        hydrateFromCloud(cloud);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) {
        applySession(data.session);
      }
      if (active) setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('recovery');
        setView('auth');
        if (active) setAuthChecking(false);
        return;
      }
      if (session) {
        applySession(session);
      }
      if (active) setAuthChecking(false);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [hydrateFromCloud]);

  // Auto-save resumeData, visual, and activeTemplate to Supabase (debounced)
  useEffect(() => {
    if (!supabase || !user?.id) return;
    const timer = setTimeout(() => {
      saveResumeToCloud(user.id, { resumeData, visual, activeTemplate });
    }, 1200);
    return () => clearTimeout(timer);
  }, [user?.id, resumeData, visual, activeTemplate]);

  // Auto-save ATS diagnostics report to Supabase when generated
  useEffect(() => {
    if (!supabase || !user?.id || !atsResults) return;
    saveAtsReportToCloud(user.id, '', atsResults);
  }, [user?.id, atsResults]);

  const handleAuthSuccess = async (signedInUser) => {
    setUser(signedInUser);
    try {
      localStorage.setItem('lexicon_user', JSON.stringify(signedInUser));
    } catch {
      // Ignore storage errors
    }
    if (signedInUser?.id) {
      const cloud = await loadUserCloudData(signedInUser.id);
      if (cloud) hydrateFromCloud(cloud);
    }
    // New signups start on Smart Import; returning logins go straight to Master Content
    setActiveTab(authMode === 'signup' ? 'import' : 'content');
    navigateTo('dashboard');
  };

  const handleSignOut = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore signOut errors
      }
    }
    setUser(null);
    try {
      localStorage.removeItem('lexicon_user');
    } catch {
      // Ignore storage errors
    }
    navigateTo('landing');
  };

  if (view === 'admin') {
    return (
      <AdminPage
        user={user}
        onExitAdmin={() => navigateTo('landing')}
      />
    );
  }

  if (adminConfig.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#1A1C1E] text-white flex items-center justify-center font-serif italic text-xl mb-5">
          L
        </div>
        <h1 className="text-2xl font-display-tight uppercase text-[#1A1C1E] mb-2">Under Maintenance</h1>
        <p className="text-sm text-[#5A6068] max-w-md">{adminConfig.maintenanceMessage}</p>
      </div>
    );
  }

  if (view === 'landing') {
    return (
      <LandingPage
        isAuthenticated={Boolean(user)}
        onStart={() => navigateTo(user ? 'dashboard' : 'auth', 'signup')}
        onSignIn={() => navigateTo('auth', 'signin')}
        onSignUp={() => navigateTo('auth', 'signup')}
      />
    );
  }

  // Enforce strict authentication for /dashboard and /profile
  if ((view === 'dashboard' || view === 'profile') && !user) {
    if (authChecking) {
      return (
        <div className="min-h-screen bg-[#F4F6F7] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-10 h-10 rounded-full border-2 border-[#58828B]/30 border-t-[#58828B] animate-spin mb-3" />
          <p className="text-xs font-bold uppercase tracking-widest text-[#5A6068]">Restoring Session...</p>
        </div>
      );
    }
    return (
      <AuthPage
        initialMode="signin"
        onBack={() => navigateTo('landing')}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  if (view === 'profile') {
    return (
      <ProfilePage
        onBack={() => navigateTo('dashboard')}
        user={user}
        onUpdateUser={(nextUser) => {
          setUser(nextUser);
          try {
            localStorage.setItem('lexicon_user', JSON.stringify(nextUser));
          } catch {
            // Ignore storage errors
          }
          if (nextUser?.id) {
            syncUserProfile(nextUser.id, {
              fullName: nextUser.name,
              email: nextUser.email,
              targetRole: resumeData?.personalInfo?.role || '',
            });
          }
        }}
        onSignOut={handleSignOut}
        onSignIn={() => navigateTo('auth', 'signin')}
        resumeData={resumeData}
        activeTemplate={activeTemplate}
        pageCapacity={pageCapacity}
        versionsCount={versions.length}
        visual={visual}
        onUpdateRole={(roleVal) => updatePersonalInfo('role', roleVal)}
        onRestoreBackup={(restoredData, restoredTemplate) => {
          setResumeData(restoredData);
          if (restoredTemplate) setActiveTemplate(restoredTemplate);
        }}
        onResetResume={() => {
          setResumeData({
            personalInfo: {
              fullName: '',
              role: '',
              email: '',
              phone: '',
              location: '',
              linkedin: '',
              github: '',
              website: '',
              photo: '',
              logo: '',
            },
            education: [],
            summary: '',
            experience: [],
            projects: [],
            skills: {},
            achievements: [],
            sectionOrder: ['summary', 'education', 'experience', 'projects', 'skills', 'achievements'],
          });
        }}
      />
    );
  }

  if (view === 'auth') {
    return (
      <AuthPage
        initialMode={authMode}
        onBack={() => navigateTo('landing')}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  const allTabs = [
    { id: 'import', icon: Upload, label: 'Smart Import', mobileLabel: 'Import' },
    { id: 'content', icon: FileText, label: 'Master Content', mobileLabel: 'Edit' },
    { id: 'templates', icon: Layout, label: 'Visual Engine', mobileLabel: 'Templates' },
    { id: 'ats', icon: Target, label: 'ATS Diagnostics', mobileLabel: 'ATS' },
    { id: 'history', icon: History, label: 'Version History', mobileLabel: 'History' },
    { id: 'ai', icon: Sparkles, label: 'AI LaTeX', mobileLabel: 'AI' },
  ];
  const tabs = allTabs.filter((t) => adminConfig.features[t.id] !== false);
  const currentTab = tabs.some((t) => t.id === activeTab) ? activeTab : tabs[0]?.id || 'content';

  return (
    <SecurityWrapper>
      <div className="flex h-screen bg-[#F4F6F7] text-[#1A1C1E] font-sans selection:bg-[#58828B] selection:text-white overflow-hidden">

      {/* ── Desktop Sidebar ── */}
      {!isMobile && (
        <aside 
          ref={sidebarRef}
          className="bg-white border-r border-[#E8ECEF] h-screen flex flex-col p-6 z-20 shrink-0 relative"
          style={{ width: sidebarWidth }}
        >
          {/* Resizer Handle */}
          <div 
            className="absolute right-0 top-0 w-1.5 h-full cursor-col-resize hover:bg-[#58828B]/30 z-50 transition-colors"
            onMouseDown={startSidebarResizer}
          />

          <div className="flex items-center gap-3 mb-9 px-2 cursor-pointer group" onClick={() => navigateTo('landing')}>
            <div className="w-10 h-10 bg-[#1A1C1E] group-hover:bg-[#58828B] transition-colors rounded-full flex items-center justify-center shadow-sm">
              <span className="text-white font-serif italic text-lg leading-none pr-0.5">L</span>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight leading-none text-[#1A1C1E]">Lexicon.</h1>
              <span className="text-[10px] font-bold text-[#58828B] uppercase tracking-widest">Resume Studio</span>
            </div>
          </div>

          <nav className="flex-1 space-y-2">
            {tabs.map(tab => (
              <SidebarItem
                key={tab.id}
                active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                icon={tab.icon}
                label={tab.label}
              />
            ))}
          </nav>

          <div className="mt-auto space-y-4">
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-zinc-100 transition-colors text-left group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {(user?.name || resumeData.personalInfo.fullName || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold truncate block max-w-[125px] text-zinc-900">
                    {user?.name || resumeData.personalInfo.fullName || 'Your Resume'}
                  </span>
                  <span className="text-[10px] text-zinc-400 truncate block max-w-[125px]">
                    {user?.email || 'Profile & Account'}
                  </span>
                </div>
              </div>
              <Settings className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors shrink-0" />
            </button>
          </div>
        </aside>
      )}

      {/* ── Main Content ── */}
      <main className={`flex-1 overflow-y-auto scroll-smooth relative ${isMobile ? 'pb-24' : ''}`}>
        {/* Desktop Header */}
        {!isMobile && (
          <header className="h-20 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-10 flex items-center justify-end sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <PremiumButton
                variant="secondary"
                icon={History}
                onClick={() => {
                  saveVersion();
                  if (user?.id) {
                    saveVersionToCloud(user.id, {
                      name: `Version ${versions.length + 1}`,
                      data: resumeData,
                      visual,
                      template: activeTemplate,
                    });
                  }
                  setActiveTab('history');
                }}
              >
                Save Version
              </PremiumButton>
              {adminConfig.features.exportPdf !== false && (
                <PremiumButton
                  variant="primary"
                  icon={Download}
                  onClick={handleExportPDF}
                >
                  Export PDF
                </PremiumButton>
              )}
            </div>
          </header>
        )}

        {/* Mobile Header */}
        {isMobile && (
          <header className="h-14 bg-white/95 backdrop-blur-md border-b border-[#E8ECEF] px-3.5 flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigateTo('landing')}>
              <div className="w-8 h-8 bg-[#1A1C1E] rounded-full flex items-center justify-center shadow-sm">
                <span className="text-white font-serif italic text-sm leading-none pr-0.5">L</span>
              </div>
              <span className="text-sm font-bold tracking-tight text-[#1A1C1E]">Lexicon.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowMobilePreview(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEF3F4] text-[#1A1C1E] text-xs font-bold active:bg-[#DCE6E8] transition-colors"
                aria-label="Preview Resume"
              >
                <Eye className="w-3.5 h-3.5 text-[#58828B]" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => { saveVersion(); setActiveTab('history'); }}
                className="p-2 rounded-lg bg-zinc-100 text-zinc-600 active:bg-zinc-200 transition-colors"
                aria-label="Save Version"
              >
                <History className="w-4 h-4" />
              </button>
              {adminConfig.features.exportPdf !== false && (
                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-bold active:bg-black transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  PDF
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className="w-8 h-8 rounded-full bg-[#1A1C1E] text-white text-xs font-bold flex items-center justify-center shrink-0"
                aria-label="Profile"
              >
                {(user?.name || resumeData.personalInfo.fullName || 'U').charAt(0).toUpperCase()}
              </button>
            </div>
          </header>
        )}

        <div className={isMobile ? "p-4 max-w-4xl mx-auto" : "p-8 lg:p-10 max-w-4xl mx-auto"}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentTab === 'import' && (
                <div className="space-y-6">
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-[#EEF3F4] px-3 py-1 rounded-full mb-2">
                      Step 01 • Resume Parser
                    </span>
                    <h2 className="font-display-tight text-3xl md:text-4xl uppercase tracking-tight text-[#1A1C1E] mb-2">Smart Import</h2>
                    <p className="text-[#5A6068] text-sm">
                      Have an existing resume? Upload it and AI will extract all your details into the editor.
                      Or start fresh from the <button onClick={() => setActiveTab('content')} className="text-[#1A1C1E] font-bold underline underline-offset-2 hover:text-[#58828B] transition-colors cursor-pointer">Master Content</button> tab.
                    </p>
                  </div>
                  <div className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-8 shadow-xs">
                    <SmartImport onComplete={() => setActiveTab('content')} />
                  </div>
                </div>
              )}
              {currentTab === 'content' && <MasterContent />}
              {currentTab === 'templates' && <VisualEngine />}
              {currentTab === 'ats' && <ATSDiagnostics />}
              {currentTab === 'history' && <VersionHistory />}
              {currentTab === 'ai' && <AIPrecision />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ── Desktop Live Preview ── */}
      {!isMobile && (
        <aside 
          ref={previewRef}
          className="hidden xl:flex bg-[#EEF3F4] flex-col relative overflow-hidden shrink-0"
          style={{ width: previewWidth ? previewWidth : '45%' }}
        >
          {/* Resizer Handle */}
          <div 
            className="absolute left-0 top-0 w-1.5 h-full cursor-col-resize hover:bg-zinc-300 z-50 transition-colors"
            onMouseDown={startPreviewResizer}
          />

          <div className="flex justify-between items-center px-8 pt-8 pb-4 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center">
                <Cpu className={`w-4 h-4 ${isCompiling ? 'text-indigo-600 animate-spin' : 'text-zinc-400'}`} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Compilation Engine</p>
                <p className="text-xs font-black">{isCompiling ? 'pdflatex --rendering...' : 'Render Stable (XeTeX)'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {pageCapacity > 0 && (
                <div className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${
                  pageCapacity > 100 
                    ? 'bg-red-50 border-red-200 text-red-600' 
                    : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                }`}>
                  Capacity: {pageCapacity}%
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 w-full overflow-y-auto overflow-x-hidden flex justify-center items-start pb-20 custom-scrollbar">
            
            {/* Live Resume Preview (Responsive Width, Infinite Height) */}
            <div
              id="resume-print-area"
              className={`bg-white shadow-2xl transition-all duration-700 origin-top mt-4 ${
                isCompiling ? 'opacity-40 blur-sm scale-[0.98]' : 'opacity-100 blur-0 scale-100'
              }`}
              style={{ 
                width: '794px',
                minHeight: '1123px', // Standard A4 min height
                zoom: fitScale, // Viewport responsiveness
                overflow: 'hidden' // Force 1 page visually
              }}
            >
              <div style={{
                width: `${(100 / contentScale)}%`,
                transform: `scale(${contentScale})`,
                transformOrigin: 'top left',
                height: '100%'
              }}>
                <ResumeOutput data={resumeData} template={activeTemplate} visual={visual} />
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* ── Mobile Bottom Tab Bar ── */}
      {isMobile && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-zinc-200 flex items-center justify-around px-1 safe-area-bottom" style={{ height: 'var(--mobile-nav-height)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setShowMobilePreview(false); }}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 rounded-xl transition-all min-w-0 flex-1 ${
                  isActive
                    ? 'text-zinc-900'
                    : 'text-zinc-400 active:text-zinc-600'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-zinc-900' : ''}`} />
                <span className={`text-[10px] font-bold truncate max-w-full ${isActive ? 'text-zinc-900' : 'text-zinc-400'}`}>
                  {tab.mobileLabel || tab.label.split(' ')[0]}
                </span>
                {isActive && <div className="w-1 h-1 rounded-full bg-zinc-900 mt-0.5" />}
              </button>
            );
          })}
        </nav>
      )}

      {/* ── Mobile Preview FAB ── */}
      {isMobile && !showMobilePreview && (
        <button
          onClick={() => setShowMobilePreview(true)}
          className="fixed bottom-20 right-4 z-40 w-14 h-14 bg-zinc-900 text-white rounded-2xl shadow-2xl shadow-zinc-400/40 flex items-center justify-center active:scale-95 transition-transform"
          style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
          aria-label="Preview Resume"
        >
          <Eye className="w-6 h-6" />
        </button>
      )}

      {/* ── Mobile Preview Sheet ── */}
      {isMobile && showMobilePreview && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm" onClick={() => setShowMobilePreview(false)}>
          <div 
            className="absolute bottom-0 left-0 right-0 bg-[#ebecec] rounded-t-3xl overflow-hidden animate-in fade-in duration-300"
            style={{ height: '92vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet header */}
            <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-zinc-200">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center">
                  <Cpu className={`w-4 h-4 ${isCompiling ? 'text-indigo-600 animate-spin' : 'text-zinc-500'}`} />
                </div>
                <div>
                  <p className="text-xs font-black tracking-tight">Live Preview</p>
                  <p className="text-[10px] text-zinc-400 font-medium">{pageCapacity > 0 ? `${pageCapacity}% A4 Fill` : 'Render Stable'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {adminConfig.features.exportPdf !== false && (
                  <button
                    type="button"
                    onClick={handleExportPDF}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold active:bg-black"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export PDF
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowMobilePreview(false)}
                  className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center active:bg-zinc-200 transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>
            </div>

            {/* Sheet content — resume preview */}
            <div id="mobile-preview-container" className="overflow-y-auto overflow-x-hidden h-full pb-20 px-4 pt-4 relative">
              <div
                id="resume-print-area-mobile"
                className={`mx-auto bg-white shadow-2xl transition-all duration-500 origin-top ${
                  isCompiling ? 'opacity-40 blur-sm scale-[0.98]' : 'opacity-100 blur-0 scale-100'
                }`}
                style={{ 
                  width: '794px',
                  minHeight: '1123px',
                  zoom: fitScale,
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  width: `${(100 / contentScale)}%`,
                  transform: `scale(${contentScale})`,
                  transformOrigin: 'top left',
                  height: '100%'
                }}>
                  <ResumeOutput data={resumeData} template={activeTemplate} visual={visual} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Dedicated Print Container (Hidden on screen) ── */}
      {/* We no longer need this as we use @react-pdf/renderer directly */}

      {/* Hidden Measurement Area for True Content Height */}
      <div 
        style={{ width: '794px', height: 0, overflow: 'hidden', position: 'fixed', top: 0, left: '-9999px', visibility: 'hidden', pointerEvents: 'none' }}
        id="resume-measure-area"
      >
        <ResumeOutput data={resumeData} template={activeTemplate} visual={visual} />
      </div>

      {/* Global Styles */}
      <style>{`
        .premium-input {
          width: 100%;
          background-color: #FFFFFF;
          border: 1px solid #E2E6E8;
          border-radius: 12px;
          padding: 10px 14px;
          font-size: 13.5px;
          color: #1A1C1E;
          transition: all 0.2s;
          outline: none;
        }
        .premium-input:focus {
          border-color: #58828B;
          box-shadow: 0 0 0 3px rgba(88, 130, 139, 0.14);
        }
        .premium-input:hover {
          border-color: #CBD2D6;
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-in { animation: fade-in 0.5s ease-out; }
        
          @page {
            size: A4 portrait;
            margin: 0 !important;
          }
          body { margin: 0 !important; padding: 0 !important; }
          @media print {
            body {
              display: none !important;
            }
          }

        @media (max-width: 768px) {
          .premium-input {
            padding: 10px 14px;
            border-radius: 10px;
          }
        }
      `}</style>
    </div>
    </SecurityWrapper>
  );
}
