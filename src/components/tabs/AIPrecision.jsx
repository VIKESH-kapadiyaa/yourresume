import React, { useState, useRef, useMemo, useCallback } from 'react';
import { Sparkles, Copy, Terminal, Maximize2 } from 'lucide-react';
import { callAI } from '../../utils/aiClient';
import { parseLaTeX } from '../../utils/latexParser';
import useResumeStore from '../../store/useResumeStore';
import LaTeXEditorModal from './LaTeXEditorModal';

/* ── LaTeX Syntax Highlighting ── */
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightLaTeX(code) {
  if (!code) return '';
  const lines = code.split('\n');
  return lines.map(line => {
    let html = escapeHtml(line);
    // Comments
    html = html.replace(/((?:^|[^\\]))(%.*$)/gm, '$1<span class="ltx-comment">$2</span>');
    // Commands
    html = html.replace(/(\\[a-zA-Z@]+)/g, '<span class="ltx-command">$1</span>');
    // Braces
    html = html.replace(/(\{)([^}]*)(\})/g, (m, open, content, close) =>
      `<span class="ltx-brace">${open}</span><span class="ltx-arg">${content}</span><span class="ltx-brace">${close}</span>`
    );
    // Math
    html = html.replace(/(\$[^$]+\$)/g, '<span class="ltx-math">$1</span>');
    // Specials
    html = html.replace(/(&amp;|~|\^|_)/g, '<span class="ltx-special">$1</span>');
    return html;
  }).join('\n');
}

const convertToLaTeX = (resumeData) => {
  const { personalInfo, summary, experience, education, projects, skills, achievements } = resumeData;

  const skillsText = Array.isArray(skills)
    ? skills.join(', ')
    : Object.entries(skills || {}).map(([k, v]) => `\\textbf{${k}}: ${v}`).join('\n');

  let code = `% ---------- PREAMBLE ----------
\\documentclass[letterpaper,11pt]{article}
\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}

\\begin{document}

% ---------- PERSONAL INFO ----------
\\name{${personalInfo.fullName || 'Your Name'}}
\\role{${personalInfo.role || 'Professional Role'}}
\\email{${personalInfo.email || ''}}
\\phone{${personalInfo.phone || ''}}
\\location{${personalInfo.location || ''}}
\\linkedin{${personalInfo.linkedin || ''}}
\\github{${personalInfo.github || ''}}
\\website{${personalInfo.website || ''}}

% ---------- SUMMARY ----------
\\section{Summary}
${summary || 'Enter your executive summary here...'}

% ---------- EXPERIENCE ----------
\\section{Experience}
`;

  if (experience && experience.length > 0) {
    experience.forEach((exp) => {
      code += `\\resumeSubheading{${exp.company || ''}}{${exp.location || ''}}{${exp.role || ''}}{${exp.dates || ''}}
\\resumeItemListStart
`;
      if (exp.bullets && exp.bullets.length > 0) {
        exp.bullets.forEach((b) => {
          if (b) code += `  \\item ${b}\n`;
        });
      }
      code += `\\resumeItemListEnd\n\n`;
    });
  } else {
    code += `% Add experience subheadings here\n\n`;
  }

  code += `% ---------- PROJECTS ----------
\\section{Projects}
`;
  if (projects && projects.length > 0) {
    projects.forEach((proj) => {
      code += `\\resumeProjectHeading{${proj.name || ''}}{${proj.technologies || ''}}
\\resumeItemListStart
`;
      if (proj.bullets && proj.bullets.length > 0) {
        proj.bullets.forEach((b) => {
          if (b) code += `  \\item ${b}\n`;
        });
      }
      code += `\\resumeItemListEnd\n\n`;
    });
  } else {
    code += `% Add project headings here\n\n`;
  }

  code += `% ---------- EDUCATION ----------
\\section{Education}
`;
  if (education && education.length > 0) {
    education.forEach((edu) => {
      code += `\\resumeSubheading{${edu.school || ''}}{Noida, UP}{${edu.degree || ''}}{${edu.year || edu.dates || ''}}\n`;
    });
  } else {
    code += `% Add education entries here\n\n`;
  }

  code += `
% ---------- SKILLS ----------
\\section{Skills}
${skillsText}

% ---------- ACHIEVEMENTS ----------
\\section{Achievements}
\\resumeItemListStart
`;
  if (achievements && achievements.length > 0) {
    achievements.forEach((ach) => {
      if (ach) code += `  \\item ${ach}\n`;
    });
  } else {
    code += `  \\item Add accomplishments here\n`;
  }
  code += `\\resumeItemListEnd

\\end{document}`;

  return code;
};

const AIPrecision = () => {
  const [error, setError] = useState('');
  const [subTab, setSubTab] = useState('input');
  const [messyInput, setMessyInput] = useState('');
  const [latexCode, setLatexCode] = useState('');
  const [latexLoading, setLatexLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const setResumeData = useResumeStore(s => s.setResumeData);
  const resumeData = useResumeStore(s => s.resumeData);

  const lineNumbersRef = useRef(null);
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);

  // Sync scroll position
  const handleScroll = useCallback(() => {
    if (textareaRef.current) {
      const scrollTop = textareaRef.current.scrollTop;
      if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = scrollTop;
      if (highlightRef.current) highlightRef.current.scrollTop = scrollTop;
    }
  }, []);

  async function handleGenerateLaTeX() {
    if (!messyInput.trim()) return;
    setLatexLoading(true);
    setError('');

    const systemPrompt = `You are a professional LaTeX typesetter and resume architect.
Your task is to convert the user's messy text input into a beautifully structured, clean LaTeX resume document.
Use standard LaTeX resume commands:
- \\\\name{FullName}
- \\\\role{Professional Title}
- \\\\email{Email}
- \\\\phone{Phone}
- \\\\location{Location}
- \\\\linkedin{Link}
- \\\\github{Link}
- \\\\website{Link}
- \\\\section{SectionName}
- \\\\resumeSubheading{Company/School}{Location}{Role/Degree}{Dates}
- \\\\resumeProjectHeading{Project Name}{Technologies}
- \\\\resumeItemListStart and \\\\resumeItemListEnd with \\\\item for bullet points.

CRITICAL RULES:
1. Return ONLY the valid LaTeX document. Do NOT return any conversational filler, markdown formatting, or triple backticks (\`\`\`).
2. Make sure all special characters like %, &, _, $, # are correctly escaped using a backslash (\\\\%, \\\\&, \\\\_, \\\\$, \\\\#) when they represent text, EXCEPT when they are LaTeX commands.`;

    try {
      const prompt = `Convert the following messy English text into a professional LaTeX resume:\n\n"${messyInput}"`;
      const result = await callAI(prompt, systemPrompt);

      const cleanResult = result
        .replace(/^```latex\n/i, '')
        .replace(/^```\n/i, '')
        .replace(/```$/g, '')
        .trim();

      setLatexCode(cleanResult);
      setSubTab('editor');
    } catch (err) {
      setError(err.message);
    } finally {
      setLatexLoading(false);
    }
  }

  function handleCompileApply() {
    try {
      setError('');
      const parsedData = parseLaTeX(latexCode);
      setResumeData(parsedData);
      alert('LaTeX compiled successfully and applied to Live Preview!');
    } catch (err) {
      setError(`Compilation Error: ${err.message}`);
    }
  }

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

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
  }

  const highlightedHTML = useMemo(() => highlightLaTeX(latexCode), [latexCode]);

  const lineCount = useMemo(() => (latexCode || '').split('\n').length, [latexCode]);

  return (
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-500">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900 mb-2">AI LaTeX Suite</h2>
        <p className="text-zinc-400 text-sm">Convert rough notes into beautiful LaTeX resume documents, and edit code manually with real-time compilation.</p>
      </div>

      {/* AI LaTeX Editor workspace */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-4 md:p-8 shadow-sm">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-violet-50 flex items-center justify-center shrink-0">
            <Terminal className="w-4 h-4 md:w-5 md:h-5 text-violet-600" />
          </div>
          <div>
            <h3 className="font-black text-base md:text-lg tracking-tight">AI LaTeX Editor</h3>
            <p className="text-[10px] md:text-[11px] text-zinc-400">Generate or edit LaTeX with real-time compilation</p>
          </div>
        </div>

        {/* Actions Below Header */}
        <div className="flex items-center gap-2 mb-6 w-full sm:w-auto">
          {/* Open Fullscreen Editor */}
          <button
            onClick={() => {
              if (!latexCode.trim()) {
                setLatexCode(convertToLaTeX(resumeData));
              }
              setShowModal(true);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 md:gap-2 text-xs font-bold text-violet-600 hover:text-violet-800 bg-violet-50 border border-violet-200 px-2.5 md:px-3 py-1.5 rounded-lg transition-all hover:bg-violet-100"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Fullscreen</span> Editor
          </button>
          {/* Load current resume button */}
          <button
            onClick={() => {
              setLatexCode(convertToLaTeX(resumeData));
              setSubTab('editor');
            }}
            className="flex-1 sm:flex-none text-xs font-bold text-zinc-500 hover:text-zinc-900 bg-zinc-50 border border-zinc-200 px-2.5 md:px-3 py-1.5 rounded-lg transition-all text-center"
          >
            Load Resume
          </button>
        </div>

        {/* Sub-Tabs: Messy Input vs Raw LaTeX */}
        <div className="flex gap-2 mb-6 border-b border-zinc-100 pb-3">
          <button
            onClick={() => setSubTab('input')}
            className={`px-3 md:px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              subTab === 'input' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            AI Prompt
          </button>
          <button
            onClick={() => setSubTab('editor')}
            className={`px-3 md:px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              subTab === 'editor' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            LaTeX Editor {latexCode ? '✓' : ''}
          </button>
        </div>

        {subTab === 'input' && (
          <div className="space-y-4">
            <textarea
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-50 hover:border-zinc-300 h-40 md:h-48 resize-none leading-relaxed"
              placeholder="Paste your raw, messy resume details here... AI will generate flawless LaTeX..."
              value={messyInput}
              onChange={e => setMessyInput(e.target.value)}
            />
            <button
              onClick={handleGenerateLaTeX}
              disabled={latexLoading || !messyInput.trim()}
              className="w-full py-3 md:py-3.5 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg shadow-zinc-200 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {latexLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate LaTeX Code
                </>
              )}
            </button>
          </div>
        )}

        {subTab === 'editor' && (
          <div className="space-y-4">
            {/* Syntax-Highlighted Code Editor */}
            <div className="flex bg-[#09090b] rounded-xl border border-zinc-800 font-mono text-[12px] md:text-[13px] relative shadow-inner overflow-hidden h-[350px] md:h-[550px]">
              {/* Line Numbers */}
              <div
                ref={lineNumbersRef}
                className="text-zinc-600 text-right select-none font-mono text-[12px] md:text-[13px] leading-[22px] border-r border-zinc-800 overflow-hidden shrink-0 py-4"
                style={{ width: '40px', paddingRight: '6px' }}
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i} className="h-[22px]">{i + 1}</div>
                ))}
              </div>

              {/* Editor Area */}
              <div className="flex-1 relative overflow-hidden">
                {/* Syntax highlight underlay */}
                <pre
                  ref={highlightRef}
                  className="absolute inset-0 font-mono text-[12px] md:text-[13px] leading-[22px] p-4 m-0 overflow-auto whitespace-pre pointer-events-none"
                  style={{ color: '#e4e4e7', tabSize: 2 }}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: highlightedHTML + '\n' }}
                />

                {/* Transparent textarea on top */}
                <textarea
                  ref={textareaRef}
                  className="absolute inset-0 font-mono text-[12px] md:text-[13px] leading-[22px] p-4 m-0 w-full h-full bg-transparent text-transparent caret-violet-400 outline-none resize-none overflow-auto whitespace-pre"
                  style={{ tabSize: 2, caretColor: '#a78bfa' }}
                  value={latexCode}
                  onChange={(e) => setLatexCode(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onScroll={handleScroll}
                  placeholder="% Type or paste LaTeX code here... \begin{document} ..."
                  spellCheck="false"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleCompileApply}
                disabled={!latexCode.trim()}
                className="flex-1 py-3 md:py-3.5 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg hover:bg-black transition-all active:scale-[0.98] disabled:opacity-40 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Compile & Apply
              </button>
              <button
                onClick={() => copyToClipboard(latexCode)}
                disabled={!latexCode}
                className="px-5 py-3 md:py-3.5 bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-900 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-50 transition-all flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
          <span className="font-bold">Error: </span>{error}
        </div>
      )}

      {/* Fullscreen LaTeX Editor Modal */}
      <LaTeXEditorModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        latexCode={latexCode}
        setLatexCode={setLatexCode}
      />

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

export default AIPrecision;
