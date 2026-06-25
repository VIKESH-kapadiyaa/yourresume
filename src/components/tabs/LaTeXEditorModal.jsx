import React, { useRef, useCallback, useMemo, useEffect, useState } from 'react';
import { X, Sparkles, Copy, Maximize2, Minimize2 } from 'lucide-react';
import ResumeOutput from '../resume/ResumeOutput';
import useResumeStore from '../../store/useResumeStore';
import { parseLaTeX } from '../../utils/latexParser';

/**
 * LaTeX Syntax Highlighting Rules
 * Renders colorized HTML from raw LaTeX source.
 */
function highlightLaTeX(code) {
  if (!code) return '';

  // We'll process line by line for safety
  const lines = code.split('\n');
  return lines.map(line => {
    let html = escapeHtml(line);

    // Comments: % to end of line (but not \%)
    html = html.replace(/((?:^|[^\\]))(%.*$)/gm, '$1<span class="ltx-comment">$2</span>');

    // Commands: \commandname (including @)
    html = html.replace(/(\\[a-zA-Z@]+)/g, '<span class="ltx-command">$1</span>');

    // Braces content for specific known commands (section, textbf, etc.)
    // We highlight brace groups
    html = html.replace(/(\{)([^}]*)(\})/g, (match, open, content, close) => {
      return `<span class="ltx-brace">${open}</span><span class="ltx-arg">${content}</span><span class="ltx-brace">${close}</span>`;
    });

    // Math mode: $...$
    html = html.replace(/(\$[^$]+\$)/g, '<span class="ltx-math">$1</span>');

    // Special characters: & ~ ^ _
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
    }, 500); // debounce 500ms
    return () => clearTimeout(timer);
  }, [latexCode]);

  const displayData = lastCompiledData || resumeData;

  const lineCount = useMemo(() => {
    return (latexCode || '').split('\n').length;
  }, [latexCode]);

  // Sync scroll between textarea, highlight overlay, and line numbers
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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
      {/* Modal */}
      <div className="relative w-[96vw] h-[94vh] bg-[#0f0f11] rounded-3xl shadow-2xl border border-zinc-800 flex flex-col overflow-hidden animate-in fade-in duration-300">
        
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-[#141418] shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-400/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
            </div>
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest ml-3">LaTeX Editor — Live Preview</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleCompileApply}
              disabled={!latexCode.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Compile & Apply
            </button>
            <button
              onClick={copyToClipboard}
              disabled={!latexCode}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold uppercase tracking-widest rounded-lg transition-all border border-zinc-700"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-800 hover:bg-red-600 text-zinc-400 hover:text-white transition-all border border-zinc-700 hover:border-red-500"
              title="Close editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content: Editor + Preview */}
        <div className="flex flex-1 min-h-0">
          
          {/* Left: Code Editor with Syntax Highlighting */}
          <div className="flex-1 flex flex-col border-r border-zinc-800 min-w-0">
            <div className="px-4 py-2 bg-[#1a1a1f] border-b border-zinc-800 flex items-center gap-2 shrink-0">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">source.tex</span>
            </div>
            <div className="flex flex-1 overflow-hidden relative">
              {/* Line Numbers */}
              <div
                ref={lineNumbersRef}
                className="bg-[#0f0f11] text-zinc-600 text-right select-none font-mono text-[13px] leading-[22px] overflow-hidden shrink-0 py-4 border-r border-zinc-800/50"
                style={{ width: '52px', paddingRight: '8px' }}
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i} className="h-[22px] pr-2">{i + 1}</div>
                ))}
              </div>

              {/* Editor Container: highlight underlay + textarea overlay */}
              <div className="flex-1 relative overflow-hidden">
                {/* Syntax Highlighted Underlay */}
                <pre
                  ref={highlightRef}
                  className="absolute inset-0 font-mono text-[13px] leading-[22px] p-4 m-0 overflow-auto whitespace-pre pointer-events-none"
                  style={{ color: '#e4e4e7', tabSize: 2 }}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: highlightedHTML + '\n' }}
                />

                {/* Transparent Textarea on top */}
                <textarea
                  ref={textareaRef}
                  className="absolute inset-0 font-mono text-[13px] leading-[22px] p-4 m-0 w-full h-full bg-transparent text-transparent caret-violet-400 outline-none resize-none overflow-auto whitespace-pre"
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
          <div className="w-[45%] flex flex-col bg-[#e8e8ea] min-w-0 shrink-0">
            <div className="px-4 py-2 bg-white/60 border-b border-zinc-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Live Preview</span>
              </div>
              {previewError && (
                <span className="text-[10px] font-bold text-red-500 truncate max-w-[300px]">⚠ {previewError}</span>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mx-auto bg-white shadow-2xl" style={{ width: '100%', minHeight: '1000px' }}>
                <ResumeOutput data={displayData} template={activeTemplate} visual={visual} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Syntax highlighting styles */}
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
