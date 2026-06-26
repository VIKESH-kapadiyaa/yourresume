import React, { useRef, useCallback, useMemo, useEffect, useState } from 'react';
import { X, Sparkles, Copy, Maximize2, Minimize2, ChevronRight, ChevronLeft } from 'lucide-react';
import ResumeOutput from '../resume/ResumeOutput';
import useResumeStore from '../../store/useResumeStore';
import { parseLaTeX } from '../../utils/latexParser';

/**
 * LaTeX Syntax Highlighting Rules
 */
function highlightLaTeX(code) {
  if (!code) return '';
  const lines = code.split('\n');
  return lines.map(line => {
    let html = escapeHtml(line);
    html = html.replace(/((?:^|[^\\]))(%.*$)/gm, '$1<span class="ltx-comment">$2</span>');
    html = html.replace(/(\\[a-zA-Z@]+)/g, '<span class="ltx-command">$1</span>');
    html = html.replace(/(\{)([^}]*)(\})/g, (match, open, content, close) => {
      return `<span class="ltx-brace">${open}</span><span class="ltx-arg">${content}</span><span class="ltx-brace">${close}</span>`;
    });
    html = html.replace(/(\$[^$]+\$)/g, '<span class="ltx-math">$1</span>');
    html = html.replace(/(&amp;|~|\^|_)/g, '<span class="ltx-special">$1</span>');
    return html;
  }).join('\n');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const LaTeXEditorModal = ({ isOpen, onClose, latexCode, setLatexCode }) => {
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);
  const lineNumbersRef = useRef(null);
  const [previewError, setPreviewError] = useState('');
  const [lastCompiledData, setLastCompiledData] = useState(null);
  const [activeMobileView, setActiveMobileView] = useState('editor'); // 'editor' | 'preview'

  const resumeData = useResumeStore(s => s.resumeData);
  const activeTemplate = useResumeStore(s => s.activeTemplate);
  const visual = useResumeStore(s => s.visual);
  const setResumeData = useResumeStore(s => s.setResumeData);

  // Live preview: parse LaTeX to resume data
  useEffect(() => {
    if (!latexCode.trim()) {
      setLastCompiledData(null);
      setPreviewError('');
      return;
    }
    const timer = setTimeout(() => {
      try {
        const parsed = parseLaTeX(latexCode);
        setLastCompiledData(parsed);
        setPreviewError('');
      } catch (e) {
        setPreviewError(e.message);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [latexCode]);

  const displayData = lastCompiledData || resumeData;

  const lineCount = useMemo(() => {
    return (latexCode || '').split('\n').length;
  }, [latexCode]);

  const handleScroll = useCallback(() => {
    if (textareaRef.current) {
      const scrollTop = textareaRef.current.scrollTop;
      const scrollLeft = textareaRef.current.scrollLeft;
      if (highlightRef.current) {
        highlightRef.current.scrollTop = scrollTop;
        highlightRef.current.scrollLeft = scrollLeft;
      }
      if (lineNumbersRef.current) {
        lineNumbersRef.current.scrollTop = scrollTop;
      }
    }
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newValue = latexCode.substring(0, start) + '  ' + latexCode.substring(end);
      setLatexCode(newValue);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  const handleCompileApply = () => {
    try {
      setPreviewError('');
      const parsedData = parseLaTeX(latexCode);
      setResumeData(parsedData);
      setLastCompiledData(parsedData);
    } catch (err) {
      setPreviewError(`Compilation Error: ${err.message}`);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(latexCode);
  };

  const highlightedHTML = useMemo(() => highlightLaTeX(latexCode), [latexCode]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md">
      {/* Modal - Full screen on mobile, 96vw on desktop */}
      <div className="relative w-full h-full md:w-[96vw] md:h-[94vh] bg-[#0f0f11] md:rounded-3xl shadow-2xl border-0 md:border border-zinc-800 flex flex-col overflow-hidden animate-in fade-in duration-300">
        
        {/* Top Bar */}
        <div className="flex items-center justify-between px-3 md:px-6 py-3 md:py-4 border-b border-zinc-800 bg-[#141418] shrink-0">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="hidden md:flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-400/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
            </div>
            <span className="text-[10px] md:text-xs font-bold text-zinc-400 uppercase tracking-widest md:ml-3">LaTeX Editor</span>
            {previewError && <span className="text-[9px] font-bold text-red-500 truncate max-w-[100px] md:max-w-[200px]">⚠ Error</span>}
          </div>
          
          <div className="flex items-center gap-2 md:gap-3">
            {/* Mobile View Toggle */}
            <button
              onClick={() => setActiveMobileView(prev => prev === 'editor' ? 'preview' : 'editor')}
              className="md:hidden flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 text-zinc-300 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all"
            >
              {activeMobileView === 'editor' ? (
                <>Preview <ChevronRight className="w-3 h-3" /></>
              ) : (
                <><ChevronLeft className="w-3 h-3" /> Editor</>
              )}
            </button>

            <button
              onClick={handleCompileApply}
              disabled={!latexCode.trim()}
              className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] md:text-xs font-bold uppercase tracking-widest rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-3 h-3 md:w-3.5 md:h-3.5" />
              <span className="hidden md:inline">Compile & Apply</span>
              <span className="md:hidden">Apply</span>
            </button>
            <button
              onClick={copyToClipboard}
              disabled={!latexCode}
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold uppercase tracking-widest rounded-lg transition-all border border-zinc-700"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-xl bg-zinc-800 hover:bg-red-600 text-zinc-400 hover:text-white transition-all border border-zinc-700 hover:border-red-500"
              title="Close editor"
            >
              <X className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>

        {/* Content: Editor + Preview */}
        <div className="flex flex-1 min-h-0 relative">
          
          {/* Left: Code Editor */}
          <div className={`absolute inset-0 md:relative md:flex-1 flex-col border-r border-zinc-800 bg-[#0f0f11] transition-opacity duration-300 ${activeMobileView === 'editor' ? 'flex opacity-100 z-10' : 'hidden md:flex opacity-0 md:opacity-100 z-0'}`}>
            <div className="px-4 py-2 bg-[#1a1a1f] border-b border-zinc-800 flex items-center gap-2 shrink-0">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              <span className="text-[9px] md:text-[10px] font-bold text-zinc-500 uppercase tracking-widest">source.tex</span>
            </div>
            <div className="flex flex-1 overflow-hidden relative">
              <div
                ref={lineNumbersRef}
                className="bg-[#0f0f11] text-zinc-600 text-right select-none font-mono text-[11px] md:text-[13px] leading-[22px] overflow-hidden shrink-0 py-4 border-r border-zinc-800/50"
                style={{ width: '40px', paddingRight: '8px' }}
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i} className="h-[22px] pr-2">{i + 1}</div>
                ))}
              </div>

              <div className="flex-1 relative overflow-hidden">
                <pre
                  ref={highlightRef}
                  className="absolute inset-0 font-mono text-[11px] md:text-[13px] leading-[22px] p-2 md:p-4 m-0 overflow-auto whitespace-pre pointer-events-none"
                  style={{ color: '#e4e4e7', tabSize: 2 }}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: highlightedHTML + '\n' }}
                />
                <textarea
                  ref={textareaRef}
                  className="absolute inset-0 font-mono text-[11px] md:text-[13px] leading-[22px] p-2 md:p-4 m-0 w-full h-full bg-transparent text-transparent caret-violet-400 outline-none resize-none overflow-auto whitespace-pre"
                  style={{ tabSize: 2, caretColor: '#a78bfa' }}
                  value={latexCode}
                  onChange={(e) => setLatexCode(e.target.value)}
                  onScroll={handleScroll}
                  onKeyDown={handleKeyDown}
                  spellCheck={false}
                  placeholder="% Type or paste LaTeX code here..."
                />
              </div>
            </div>
          </div>

          {/* Right: Live Resume Preview */}
          <div className={`absolute inset-0 md:relative md:w-[45%] flex-col bg-[#e8e8ea] transition-opacity duration-300 ${activeMobileView === 'preview' ? 'flex opacity-100 z-10' : 'hidden md:flex opacity-0 md:opacity-100 z-0'}`}>
            <div className="px-4 py-2 bg-white/60 border-b border-zinc-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] md:text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Live Preview</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 md:p-6">
              <div className="mx-auto bg-white shadow-2xl" style={{ width: '100%', minWidth: '320px', maxWidth: '800px', aspectRatio: '210 / 297' }}>
                <ResumeOutput data={displayData} template={activeTemplate} visual={visual} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .ltx-command { color: #c084fc; font-weight: 600; }
        .ltx-comment { color: #6b7280; font-style: italic; }
        .ltx-brace { color: #fbbf24; }
        .ltx-arg { color: #34d399; }
        .ltx-math { color: #f97316; }
        .ltx-special { color: #f472b6; font-weight: 700; }
      `}</style>
    </div>
  );
};

export default LaTeXEditorModal;
