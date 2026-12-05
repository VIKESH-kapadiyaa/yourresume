import { useState } from 'react';
import {
  Shield,
  Sliders,
  Cpu,
  Layout,
  Globe,
  Users,
  Activity,
  ArrowLeft,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Play,
} from 'lucide-react';
import useAdminStore from '../store/useAdminStore';
import { callAI } from '../utils/aiClient';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview & Logs', icon: Activity },
  { id: 'features', label: 'Feature Flags', icon: Sliders },
  { id: 'ai', label: 'Upload & AI', icon: Cpu },
  { id: 'templates', label: 'Templates & Visual', icon: Layout },
  { id: 'landing', label: 'Landing Page CMS', icon: Globe },
  { id: 'system', label: 'Users & System', icon: Users },
];

const FEATURE_LIST = [
  { key: 'import', label: 'Smart Import Tab', desc: 'Allow users to upload PDF/DOCX/TXT resumes.' },
  { key: 'content', label: 'Master Content Tab', desc: 'Allow direct editing of resume sections.' },
  { key: 'templates', label: 'Visual Engine Tab', desc: 'Allow changing templates, fonts, and colors.' },
  { key: 'ats', label: 'ATS Diagnostics Tab', desc: 'Allow running keyword & AI ATS checks.' },
  { key: 'history', label: 'Version History Tab', desc: 'Allow saving and restoring draft checkpoints.' },
  { key: 'ai', label: 'AI LaTeX Tab', desc: 'Allow AI prompt-to-LaTeX and code editing.' },
  { key: 'exportPdf', label: 'PDF Export', desc: 'Enable downloading resumes as PDF.' },
  { key: 'exportDocx', label: 'DOCX Export', desc: 'Enable downloading resumes as Word DOCX.' },
];

const TEMPLATE_LIST = [
  { id: 'dense', name: 'Dense Academic' },
  { id: 'apex', name: 'Apex Modern' },
  { id: 'executive', name: 'Executive Gold' },
  { id: 'academic', name: 'Oxford Scholar' },
  { id: 'classic', name: 'The Partner' },
];

const AdminPage = ({ user, onExitAdmin }) => {
  const config = useAdminStore((s) => s.config);
  const stats = useAdminStore((s) => s.stats);
  const updateConfig = useAdminStore((s) => s.updateConfig);
  const setTopLevelConfig = useAdminStore((s) => s.setTopLevelConfig);
  const toggleFeature = useAdminStore((s) => s.toggleFeature);
  const toggleTemplate = useAdminStore((s) => s.toggleTemplate);
  const clearLogs = useAdminStore((s) => s.clearLogs);
  const importAdminConfig = useAdminStore((s) => s.importAdminConfig);
  const resetConfig = useAdminStore((s) => s.resetConfig);

  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const [aiTestStatus, setAiTestStatus] = useState(null);
  const [aiTesting, setAiTesting] = useState(false);
  const [newPasscode, setNewPasscode] = useState('');
  const [systemNotice, setSystemNotice] = useState('');

  const handleUnlock = (e) => {
    e.preventDefault();
    if (passInput === config.passcode) {
      setUnlocked(true);
      setPassError('');
    } else {
      setPassError('Incorrect admin passcode.');
    }
  };

  const handleTestAI = async () => {
    setAiTesting(true);
    setAiTestStatus(null);
    const start = performance.now();
    try {
      const reply = await callAI('Reply with only the word OK.', 'You are a health check responder.');
      const ms = Math.round(performance.now() - start);
      setAiTestStatus({ ok: true, message: `Connected (${ms} ms): ${reply.slice(0, 40)}` });
    } catch (err) {
      setAiTestStatus({ ok: false, message: err.message });
    } finally {
      setAiTesting(false);
    }
  };

  const handleToggleExt = (ext) => {
    const current = config.upload.allowedExtensions || [];
    if (current.includes(ext) && current.length <= 1) return;
    const next = current.includes(ext) ? current.filter((e) => e !== ext) : [...current, ext];
    updateConfig('upload', { allowedExtensions: next });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lexicon-admin-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      importAdminConfig(parsed);
      setSystemNotice('Admin configuration imported.');
    } catch {
      setSystemNotice('Invalid JSON configuration file.');
    }
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl border border-zinc-200 shadow-xl p-6 sm:p-8">
          <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-white flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-black text-zinc-900 tracking-tight mb-1">Admin Console</h1>
          <p className="text-xs text-zinc-500 mb-6">
            Enter your admin passcode to manage Lexicon settings. (Default: <code className="font-mono">admin123</code>)
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <input
              type="password"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder="Admin passcode"
              autoFocus
              className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none focus:border-zinc-900"
            />
            {passError && <p className="text-xs text-red-600 font-medium">{passError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 bg-zinc-900 hover:bg-black text-white rounded-xl text-sm font-bold transition-colors"
            >
              Unlock Admin Panel
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-4 w-full py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-zinc-900 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-zinc-200 p-4 md:p-6 flex flex-col shrink-0">
        <div className="flex items-center justify-between md:justify-start gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-black tracking-tight">LEXICON ADMIN</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Control Center</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onExitAdmin}
            className="md:hidden text-xs font-bold text-zinc-600 bg-zinc-100 px-3 py-1.5 rounded-lg"
          >
            Exit
          </button>
        </div>

        <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0 flex-1">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-zinc-900 text-white shadow-sm'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onExitAdmin}
          className="hidden md:flex items-center justify-center gap-2 mt-6 py-2.5 px-4 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
        </button>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 p-5 md:p-10 max-w-5xl">
        {/* OVERVIEW & LOGS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Overview & Activity</h2>
              <p className="text-sm text-zinc-500">Live usage metrics and recent events in this browser.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: 'Imports', value: stats.imports || 0 },
                { label: 'AI Calls', value: stats.aiCalls || 0 },
                { label: 'ATS Runs', value: stats.atsRuns || 0 },
                { label: 'PDF Exports', value: stats.pdfExports || 0 },
                { label: 'DOCX Exports', value: stats.docxExports || 0 },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{stat.label}</p>
                  <p className="text-2xl font-black text-zinc-900 mt-1">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-sm">Recent Activity Log</h3>
                {stats.logs?.length > 0 && (
                  <button
                    type="button"
                    onClick={clearLogs}
                    className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear Logs
                  </button>
                )}
              </div>
              {!stats.logs || stats.logs.length === 0 ? (
                <p className="text-xs text-zinc-400 py-6 text-center">No activity recorded yet.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {stats.logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between text-xs bg-zinc-50 border border-zinc-100 rounded-xl px-3.5 py-2.5"
                    >
                      <span className="font-medium text-zinc-800">{log.message}</span>
                      <span className="text-[10px] text-zinc-400 shrink-0 ml-3">
                        {new Date(log.time).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FEATURE FLAGS & MAINTENANCE */}
        {activeTab === 'features' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Feature Flags & Maintenance</h2>
              <p className="text-sm text-zinc-500">Enable or disable studio tabs, exports, or put the site into maintenance mode.</p>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" /> Maintenance Mode
                  </h3>
                  <p className="text-xs text-zinc-500">Hides the app behind a maintenance notice while keeping /admin accessible.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTopLevelConfig('maintenanceMode', !config.maintenanceMode)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    config.maintenanceMode ? 'bg-amber-500 text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  {config.maintenanceMode ? 'ON' : 'OFF'}
                </button>
              </div>
              <input
                type="text"
                value={config.maintenanceMessage}
                onChange={(e) => setTopLevelConfig('maintenanceMessage', e.target.value)}
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs outline-none focus:border-zinc-900"
                placeholder="Maintenance message..."
              />
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100 shadow-sm">
              {FEATURE_LIST.map((item) => {
                const enabled = config.features[item.key];
                return (
                  <div key={item.key} className="flex items-center justify-between p-4 sm:p-5">
                    <div>
                      <p className="font-bold text-sm text-zinc-900">{item.label}</p>
                      <p className="text-xs text-zinc-500">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFeature(item.key)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        enabled ? 'bg-emerald-600 text-white' : 'bg-zinc-200 text-zinc-600'
                      }`}
                    >
                      {enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* UPLOAD & AI */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Upload & AI Engine</h2>
              <p className="text-sm text-zinc-500">Control resume upload limits, allowed file formats, and AI model parameters.</p>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm space-y-5">
              <h3 className="font-black text-sm">Resume Upload Rules</h3>
              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span>Max Upload Size</span>
                  <span>{config.upload.maxUploadMB} MB</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={config.upload.maxUploadMB}
                  onChange={(e) => updateConfig('upload', { maxUploadMB: Number(e.target.value) })}
                  className="w-full accent-zinc-900"
                />
              </div>
              <div>
                <p className="text-xs font-bold mb-2">Allowed Extensions</p>
                <div className="flex gap-2">
                  {['pdf', 'docx', 'txt'].map((ext) => {
                    const active = config.upload.allowedExtensions.includes(ext);
                    return (
                      <button
                        key={ext}
                        type="button"
                        onClick={() => handleToggleExt(ext)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase ${
                          active ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        .{ext}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-sm">AI Model Configuration</h3>
                <button
                  type="button"
                  onClick={handleTestAI}
                  disabled={aiTesting}
                  className="px-3.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  {aiTesting ? 'Testing...' : 'Test AI Connection'}
                </button>
              </div>

              {aiTestStatus && (
                <div
                  className={`text-xs font-medium px-3.5 py-2.5 rounded-xl flex items-center gap-2 ${
                    aiTestStatus.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                  }`}
                >
                  {aiTestStatus.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{aiTestStatus.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">Model</label>
                  <input
                    type="text"
                    value={config.ai.model}
                    onChange={(e) => updateConfig('ai', { model: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">
                    Temperature ({config.ai.temperature})
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={config.ai.temperature}
                    onChange={(e) => updateConfig('ai', { temperature: Number(e.target.value) })}
                    className="w-full accent-zinc-900 mt-2"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">Max Tokens</label>
                  <input
                    type="number"
                    min={512}
                    max={8192}
                    step={256}
                    value={config.ai.maxTokens}
                    onChange={(e) => updateConfig('ai', { maxTokens: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATES & VISUAL */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Templates & Visual Defaults</h2>
              <p className="text-sm text-zinc-500">Choose which templates are available to users and set default styling.</p>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100 shadow-sm">
              {TEMPLATE_LIST.map((tpl) => {
                const enabled = config.templates.enabled.includes(tpl.id);
                const isDefault = config.templates.defaultTemplate === tpl.id;
                return (
                  <div key={tpl.id} className="flex items-center justify-between p-4 sm:p-5">
                    <div>
                      <p className="font-bold text-sm text-zinc-900">{tpl.name}</p>
                      <p className="text-[11px] text-zinc-400 uppercase tracking-wider">{tpl.id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!enabled}
                        onClick={() => updateConfig('templates', { defaultTemplate: tpl.id })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          isDefault ? 'bg-indigo-600 text-white' : 'bg-zinc-100 text-zinc-600 disabled:opacity-40'
                        }`}
                      >
                        {isDefault ? 'Default' : 'Set Default'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleTemplate(tpl.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                          enabled ? 'bg-emerald-600 text-white' : 'bg-zinc-200 text-zinc-600'
                        }`}
                      >
                        {enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LANDING PAGE CMS */}
        {activeTab === 'landing' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Landing Page CMS</h2>
              <p className="text-sm text-zinc-500">Edit live copy, announcement bar, and visible sections on the landing page.</p>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm">Top Announcement Banner</p>
                  <p className="text-xs text-zinc-500">Show a notice bar at the very top of the landing page.</p>
                </div>
                <button
                  type="button"
                  onClick={() => updateConfig('landing', { announcementEnabled: !config.landing.announcementEnabled })}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                    config.landing.announcementEnabled ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  {config.landing.announcementEnabled ? 'Visible' : 'Hidden'}
                </button>
              </div>
              <input
                type="text"
                value={config.landing.announcementText}
                onChange={(e) => updateConfig('landing', { announcementText: e.target.value })}
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">Hero Title</label>
                  <input
                    type="text"
                    value={config.landing.heroTitle}
                    onChange={(e) => updateConfig('landing', { heroTitle: e.target.value })}
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">Hero Highlight</label>
                  <input
                    type="text"
                    value={config.landing.heroHighlight}
                    onChange={(e) => updateConfig('landing', { heroHighlight: e.target.value })}
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">Hero Subtitle</label>
                <textarea
                  rows={2}
                  value={config.landing.heroSubtitle}
                  onChange={(e) => updateConfig('landing', { heroSubtitle: e.target.value })}
                  className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">Footer Branding</label>
                <input
                  type="text"
                  value={config.landing.footerBranding}
                  onChange={(e) => updateConfig('landing', { footerBranding: e.target.value })}
                  className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs"
                />
              </div>

              <div className="pt-2">
                <p className="text-[11px] font-bold uppercase text-zinc-400 mb-2">Visible Sections</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'showShowcase', label: 'Studio Showcase' },
                    { key: 'showFeatures', label: 'Features' },
                    { key: 'showWorkflow', label: 'Workflow' },
                    { key: 'showTestimonial', label: 'Testimonial' },
                    { key: 'showFaq', label: 'FAQ' },
                  ].map((sec) => {
                    const active = config.landing[sec.key];
                    return (
                      <button
                        key={sec.key}
                        type="button"
                        onClick={() => updateConfig('landing', { [sec.key]: !active })}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                          active ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {sec.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* USERS & SYSTEM */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Users & System</h2>
              <p className="text-sm text-zinc-500">Manage current browser session, admin passcode, and configuration backups.</p>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm space-y-3">
              <h3 className="font-black text-sm">Current Browser Session</h3>
              {user ? (
                <div className="text-xs space-y-1 text-zinc-600">
                  <p><span className="font-bold text-zinc-900">Name:</span> {user.name}</p>
                  <p><span className="font-bold text-zinc-900">Email:</span> {user.email}</p>
                  <p><span className="font-bold text-zinc-900">Signed in at:</span> {new Date(user.signedInAt).toLocaleString()}</p>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">No user currently signed in on this browser.</p>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm space-y-3">
              <h3 className="font-black text-sm">Change Admin Passcode</h3>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  placeholder="New passcode (min 4 chars)"
                  className="flex-1 px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newPasscode.length >= 4) {
                      setTopLevelConfig('passcode', newPasscode);
                      setNewPasscode('');
                      setSystemNotice('Admin passcode updated.');
                    }
                  }}
                  className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-xs font-bold"
                >
                  Update
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm space-y-4">
              <h3 className="font-black text-sm">Backup & Reset</h3>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" /> Export Config JSON
                </button>
                <label className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold flex items-center gap-2 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Import Config JSON
                  <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    resetConfig();
                    setSystemNotice('All admin settings reset to defaults.');
                  }}
                  className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                </button>
              </div>
              {systemNotice && <p className="text-xs font-semibold text-emerald-600">{systemNotice}</p>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPage;
