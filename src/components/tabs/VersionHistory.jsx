import React, { useState } from 'react';
import { History, RotateCcw, Trash2, Save, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import useResumeStore from '../../store/useResumeStore';

const VersionHistory = () => {
  const versions = useResumeStore(s => s.versions);
  const saveVersion = useResumeStore(s => s.saveVersion);
  const restoreVersion = useResumeStore(s => s.restoreVersion);
  const deleteVersion = useResumeStore(s => s.deleteVersion);
  const [versionLabel, setVersionLabel] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [restoreConfirm, setRestoreConfirm] = useState(null);

  function handleSave() {
    saveVersion(versionLabel || undefined);
    setVersionLabel('');
  }

  function handleRestore(id) {
    if (restoreConfirm === id) {
      restoreVersion(id);
      setRestoreConfirm(null);
    } else {
      setRestoreConfirm(id);
      setTimeout(() => setRestoreConfirm(null), 3000);
    }
  }

  function formatTime(isoString) {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 mb-2">Version History</h2>
        <p className="text-zinc-400 text-sm">Save snapshots of your resume and restore any previous version instantly.</p>
      </div>

      {/* Save New Version */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <Save className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-black tracking-tight">Create Snapshot</h3>
            <p className="text-[11px] text-zinc-400">Save the current state of your resume as a version</p>
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <input
            type="text"
            className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-100 hover:border-zinc-300"
            placeholder="Version label (optional) — e.g., 'Before Google tailoring'"
            value={versionLabel}
            onChange={e => setVersionLabel(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
          />
          <button
            onClick={handleSave}
            className="px-6 py-3 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg shadow-zinc-200 hover:bg-black transition-all active:scale-[0.98] flex items-center gap-2 shrink-0"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      {/* Version Timeline */}
      <div className="space-y-3">
        {versions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-zinc-200 p-12 text-center">
            <History className="w-12 h-12 text-zinc-200 mx-auto mb-4" />
            <h3 className="font-black text-zinc-400 mb-2">No versions saved yet</h3>
            <p className="text-sm text-zinc-300">Save your first snapshot to start building a version history.</p>
          </div>
        ) : (
          versions.map((version, index) => (
            <div
              key={version.id}
              className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Version Header */}
              <div className="flex items-center justify-between p-5">
                <div className="flex items-center gap-4">
                  {/* Timeline dot */}
                  <div className="relative">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      index === 0 ? 'bg-emerald-50' : 'bg-zinc-50'
                    }`}>
                      <Clock className={`w-5 h-5 ${index === 0 ? 'text-emerald-500' : 'text-zinc-400'}`} />
                    </div>
                    {index === 0 && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white" />
                    )}
                  </div>

                  <div>
                    <h4 className="font-black tracking-tight text-zinc-900">{version.label}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{formatTime(version.timestamp)}</span>
                      {index === 0 && (
                        <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">Latest</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRestore(version.id)}
                    className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg transition-all ${
                      restoreConfirm === version.id
                        ? 'bg-amber-50 text-amber-600 border border-amber-200'
                        : 'text-zinc-500 hover:text-zinc-900 bg-zinc-50 hover:bg-zinc-100'
                    }`}
                  >
                    <RotateCcw className="w-3 h-3" />
                    {restoreConfirm === version.id ? 'Click again to confirm' : 'Restore'}
                  </button>
                  <button
                    onClick={() => deleteVersion(version.id)}
                    className="p-2 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setExpandedId(expandedId === version.id ? null : version.id)}
                    className="p-2 text-zinc-300 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition-all"
                  >
                    {expandedId === version.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded Preview */}
              {expandedId === version.id && (
                <div className="border-t border-zinc-100 p-5 bg-zinc-50/50">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block mb-2">Name</span>
                      <span className="text-zinc-700 font-medium">{version.data.personalInfo.fullName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block mb-2">Role</span>
                      <span className="text-zinc-700 font-medium">{version.data.personalInfo.role}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block mb-2">Summary Preview</span>
                      <span className="text-zinc-500 text-xs leading-relaxed">{version.data.summary.slice(0, 200)}...</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block mb-2">Experience</span>
                      <span className="text-zinc-700 font-medium">{version.data.experience.length} entries</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block mb-2">Skills</span>
                      <span className="text-zinc-700 font-medium">{version.data.skills.length} tokens</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default VersionHistory;
