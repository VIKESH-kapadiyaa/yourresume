import React, { useState, useEffect } from 'react';
import {
  Download,
  FileText,
  Settings,
  Layout,
  Target,
  History,
  Maximize2,
  Cpu,
  Zap,
  ShieldCheck,
  MousePointer2,
  Printer,
  Sparkles,
  Upload,
} from 'lucide-react';

import LandingPage from './pages/LandingPage';
import GlassCard from './components/ui/GlassCard';
import PremiumButton from './components/ui/PremiumButton';
import SidebarItem from './components/ui/SidebarItem';
import ResumeOutput from './components/resume/ResumeOutput';

import MasterContent from './components/tabs/MasterContent';
import AIPrecision from './components/tabs/AIPrecision';
import VisualEngine from './components/tabs/VisualEngine';
import ATSDiagnostics from './components/tabs/ATSDiagnostics';
import VersionHistory from './components/tabs/VersionHistory';
import SmartImport from './components/tabs/SmartImport';

import useResumeStore from './store/useResumeStore';
import { downloadDOCX } from './utils/exportDocx';

export default function App() {
  const [view, setView] = useState('landing');
  const [activeTab, setActiveTab] = useState('content');
  const [isCompiling, setIsCompiling] = useState(false);

  const resumeData = useResumeStore(s => s.resumeData);
  const activeTemplate = useResumeStore(s => s.activeTemplate);
  const visual = useResumeStore(s => s.visual);
  const saveVersion = useResumeStore(s => s.saveVersion);

  // Compilation simulation
  useEffect(() => {
    if (view === 'dashboard') {
      setIsCompiling(true);
      const timer = setTimeout(() => setIsCompiling(false), 800);
      return () => clearTimeout(timer);
    }
  }, [resumeData, activeTemplate, view, visual]);

  const handleExportDOCX = () => {
    downloadDOCX(resumeData);
  };

  if (view === 'landing') {
    return <LandingPage onStart={() => setView('dashboard')} />;
  }

  const tabs = [
    { id: 'import', icon: Upload, label: 'Smart Import' },
    { id: 'content', icon: FileText, label: 'Master Content' },
    { id: 'ai', icon: Sparkles, label: 'AI Precision' },
    { id: 'templates', icon: Layout, label: 'Visual Engine' },
    { id: 'ats', icon: Target, label: 'ATS Diagnostics' },
    { id: 'history', icon: History, label: 'Version History' },
  ];

  return (
    <div className="flex h-screen bg-[#f8f9fa] text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className="w-72 bg-white border-r border-zinc-200 h-screen flex flex-col p-6 z-20 shrink-0">
        <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer" onClick={() => setView('landing')}>
          <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shadow-xl rotate-3">
            <Zap className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter leading-none">LEXICON</h1>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Architect Studio</span>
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
          <GlassCard className="p-4 bg-zinc-50 border-none">
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-zinc-700">Enterprise Secure</span>
            </div>
            <p className="text-[10px] text-zinc-500 leading-relaxed">
              Your data stays in-browser. Nothing is stored on any server.
            </p>
          </GlassCard>

          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-zinc-200 to-zinc-400 border border-white" />
              <span className="text-xs font-bold truncate max-w-[120px]">{resumeData.personalInfo.fullName}</span>
            </div>
            <Settings className="w-4 h-4 text-zinc-400 hover:text-zinc-900 cursor-pointer transition-colors" />
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 overflow-y-auto scroll-smooth">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-10 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Draft: v2.4.0-Architect</span>
          </div>

          <div className="flex items-center gap-3">
            <PremiumButton
              variant="secondary"
              icon={History}
              onClick={() => {
                saveVersion();
                setActiveTab('history');
              }}
            >
              Save Version
            </PremiumButton>
            <PremiumButton variant="primary" icon={Download} onClick={handleExportDOCX}>
              Export DOCX
            </PremiumButton>
          </div>
        </header>

        <div className="p-10 max-w-4xl mx-auto">
          {activeTab === 'import' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div>
                <h2 className="text-3xl font-black tracking-tight text-zinc-900 mb-2">Smart Import</h2>
                <p className="text-zinc-400 text-sm">
                  Have an existing resume? Upload it and AI will extract all your details into the editor.
                  Or start fresh from the <button onClick={() => setActiveTab('content')} className="text-zinc-900 font-bold underline underline-offset-2 hover:text-indigo-600 transition-colors">Master Content</button> tab.
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
                <SmartImport onComplete={() => setActiveTab('content')} />
              </div>
            </div>
          )}
          {activeTab === 'content' && <MasterContent />}
          {activeTab === 'ai' && <AIPrecision />}
          {activeTab === 'templates' && <VisualEngine />}
          {activeTab === 'ats' && <ATSDiagnostics />}
          {activeTab === 'history' && <VersionHistory />}
        </div>
      </main>

      {/* ── Live Preview ── */}
      <aside className="hidden xl:flex w-[45%] bg-[#ebecec] flex-col p-10 relative overflow-hidden shrink-0">
        <div className="flex justify-between items-center mb-6 px-4">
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
            <button className="p-2 hover:bg-white rounded-lg transition-colors"><Maximize2 className="w-4 h-4 text-zinc-400" /></button>
            <button className="p-2 hover:bg-white rounded-lg transition-colors"><Printer className="w-4 h-4 text-zinc-400" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide px-4 pb-12">
          <div
            className={`mx-auto bg-white shadow-2xl transition-all duration-700 origin-top ${
              isCompiling ? 'opacity-40 blur-sm scale-[0.98]' : 'opacity-100 blur-0 scale-100'
            }`}
            style={{ width: '100%', minHeight: '1100px', transformStyle: 'preserve-3d' }}
          >
            <ResumeOutput data={resumeData} template={activeTemplate} visual={visual} />
          </div>
        </div>

        {/* Floating Tooltip */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-zinc-900/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-2xl text-white border border-white/10">
          <MousePointer2 className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold tracking-tight">Live Preview — {activeTemplate === 'dense' ? 'Dense Academic' : activeTemplate}</span>
        </div>
      </aside>

      {/* Global Styles */}
      <style>{`
        .premium-input {
          width: 100%;
          background-color: white;
          border: 1px solid #e4e4e7;
          border-radius: 12px;
          padding: 10px 16px;
          font-size: 14px;
          transition: all 0.2s;
          outline: none;
        }
        .premium-input:focus {
          border-color: #18181b;
          box-shadow: 0 0 0 4px rgba(244, 244, 245, 1);
        }
        .premium-input:hover {
          border-color: #d4d4d8;
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-in { animation: fade-in 0.5s ease-out; }
      `}</style>
    </div>
  );
}
