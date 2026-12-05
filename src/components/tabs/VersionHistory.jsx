import { useState } from 'react';
import { History, Clock, RotateCcw, Trash2, Edit2, Maximize2, Check, ArrowLeft } from 'lucide-react';
import useResumeStore from '../../store/useResumeStore';
import ResumeOutput from '../resume/ResumeOutput';

const VersionHistory = () => {
  const versions = useResumeStore(s => s.versions);
  const saveVersion = useResumeStore(s => s.saveVersion);
  const restoreVersion = useResumeStore(s => s.restoreVersion);
  const deleteVersion = useResumeStore(s => s.deleteVersion);
  const updateVersionName = useResumeStore(s => s.updateVersionName);

  const [expandedId, setExpandedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const handleRestore = (id) => {
    if (confirm('Restore this version? Unsaved changes in your current draft will be lost.')) {
      restoreVersion(id);
      setExpandedId(null);
    }
  };

  const handleDelete = (id) => {
    if (confirm('Permanently delete this version?')) {
      deleteVersion(id);
      if (expandedId === id) setExpandedId(null);
    }
  };

  const startEdit = (v) => {
    setEditingId(v.id);
    setEditName(v.name);
  };

  const saveEdit = () => {
    if (editName.trim()) {
      updateVersionName(editingId, editName.trim());
    }
    setEditingId(null);
  };

  // If a version is expanded, show the full-screen diff/preview view
  if (expandedId) {
    const version = versions.find(v => v.id === expandedId);
    if (!version) return null;

    return (
      <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 md:p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <button 
              onClick={() => setExpandedId(null)}
              className="w-10 h-10 bg-zinc-100 hover:bg-zinc-200 rounded-xl flex items-center justify-center transition-colors shrink-0"
            >
              <ArrowLeft className="w-5 h-5 text-zinc-600" />
            </button>
            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-black text-zinc-900 tracking-tight truncate">{version.name}</h2>
              <div className="flex items-center gap-2 text-[10px] md:text-xs text-zinc-400 font-bold uppercase tracking-widest mt-1">
                <Clock className="w-3 h-3" />
                {new Date(version.timestamp).toLocaleString()}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">
            <button 
              onClick={() => handleDelete(version.id)}
              className="flex-1 sm:flex-none px-4 md:px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs md:text-sm font-bold transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> <span className="hidden sm:inline">Delete</span>
            </button>
            <button 
              onClick={() => handleRestore(version.id)}
              className="flex-[2] sm:flex-none px-4 md:px-6 py-2.5 bg-zinc-900 hover:bg-black text-white rounded-xl text-xs md:text-sm font-bold transition-colors flex items-center justify-center gap-2 shadow-lg"
            >
              <RotateCcw className="w-4 h-4" /> Restore Version
            </button>
          </div>
        </div>

        <div className="bg-zinc-100 rounded-3xl p-4 md:p-10 border border-zinc-200 overflow-x-auto">
           <div className="mx-auto bg-white shadow-2xl" style={{ width: '100%', minWidth: '600px', maxWidth: '800px', minHeight: '848px' }}>
              <ResumeOutput data={version.data} template={version.template} visual={version.visual} />
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-[#EEF3F4] px-3 py-1 rounded-full mb-2">
            Checkpoints &amp; Restore
          </span>
          <h2 className="font-display-tight text-3xl md:text-4xl uppercase tracking-tight text-[#1A1C1E] mb-2">Version History</h2>
          <p className="text-[#5A6068] text-sm">Save checkpoints of your resume before making major changes. Restore anytime.</p>
        </div>
        <button 
          onClick={() => saveVersion()}
          className="w-full sm:w-auto px-6 py-3 bg-[#1A1C1E] hover:bg-[#58828B] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-colors shadow-xs flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
        >
          <History className="w-4 h-4" /> Save Current Draft
        </button>
      </div>

      <div className="space-y-3 md:space-y-4">
        {versions.length === 0 ? (
          <div className="bg-white rounded-[1.75rem] border border-[#E8ECEF] border-dashed p-8 md:p-12 text-center">
            <History className="w-8 h-8 text-[#58828B]/50 mx-auto mb-4" />
            <h3 className="font-display-tight text-xl uppercase text-[#1A1C1E] mb-1">No saved versions</h3>
            <p className="text-sm text-[#5A6068]">Save your first draft to create a restore point.</p>
          </div>
        ) : (
          versions.map((v) => (
            <div key={v.id} className="group bg-white rounded-[1.5rem] border border-[#E8ECEF] p-4 md:p-5 hover:border-[#58828B]/50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              
              <div className="flex items-start sm:items-center gap-4 w-full sm:w-auto min-w-0">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-zinc-50 rounded-xl flex items-center justify-center border border-zinc-100 shrink-0">
                   <Clock className="w-5 h-5 md:w-6 md:h-6 text-zinc-400" />
                </div>
                <div className="min-w-0 flex-1">
                  {editingId === v.id ? (
                    <div className="flex items-center gap-2 w-full">
                      <input 
                        autoFocus
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && saveEdit()}
                        onBlur={saveEdit}
                        className="bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-1.5 text-sm font-bold text-zinc-900 outline-none focus:border-zinc-400 w-full"
                      />
                      <button onClick={saveEdit} className="p-1.5 bg-zinc-900 text-white rounded-lg shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-zinc-900 text-sm md:text-base truncate">{v.name}</h3>
                      <button onClick={() => startEdit(v)} className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1 text-zinc-400 hover:text-zinc-900 transition-all shrink-0">
                        <Edit2 className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      </button>
                    </div>
                  )}
                  <p className="text-[10px] md:text-xs font-medium text-zinc-400 mt-1">
                    {new Date(v.timestamp).toLocaleDateString()} at {new Date(v.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                 <button 
                   onClick={() => setExpandedId(v.id)}
                   className="flex-1 sm:flex-none p-2.5 bg-zinc-50 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl transition-colors flex items-center justify-center"
                   title="Preview"
                 >
                   <Maximize2 className="w-4 h-4 md:w-4.5 md:h-4.5" />
                 </button>
                 <button 
                   onClick={() => handleRestore(v.id)}
                   className="flex-[2] sm:flex-none px-4 py-2.5 bg-zinc-900 text-white text-xs md:text-sm font-bold rounded-xl shadow-md hover:bg-black transition-colors"
                 >
                   Restore
                 </button>
                 <button 
                   onClick={() => handleDelete(v.id)}
                   className="flex-1 sm:flex-none p-2.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center"
                   title="Delete"
                 >
                   <Trash2 className="w-4 h-4 md:w-4.5 md:h-4.5" />
                 </button>
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default VersionHistory;
