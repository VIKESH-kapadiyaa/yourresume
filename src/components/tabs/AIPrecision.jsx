import { useState, useRef, useMemo, useCallback } from 'react';
import { Sparkles, Copy, Terminal, Maximize2, Wand2, Pencil, Check, Loader2 } from 'lucide-react';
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
      code += `\\resumeSubheading{${edu.school || ''}}{${edu.grade || ''}}{${edu.degree || ''}}{${edu.year || edu.dates || ''}}\n`;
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
  const [messyInput, setMessyInput] = useState('');
  const [latexCode, setLatexCode] = useState('');
  const [latexLoading, setLatexLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const setResumeData = useResumeStore(s => s.setResumeData);
  const resumeData = useResumeStore(s => s.resumeData);
  const setActiveTab = useResumeStore(s => s.setActiveTab);

  // AI Resume Copilot state
  const [targetRole, setTargetRole] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [manualDraft, setManualDraft] = useState('');
  const [appliedIds, setAppliedIds] = useState([]);

  async function handleGenerateSuggestions() {
    setCopilotLoading(true);
    setCopilotError('');
    setAppliedIds([]);
    try {
      const compactResume = {
        role: resumeData.personalInfo?.role || '',
        summary: resumeData.summary || '',
        experience: (resumeData.experience || []).map((e, i) => ({ index: i, role: e.role, company: e.company, bullets: e.bullets })),
        projects: (resumeData.projects || []).map((p, i) => ({ index: i, name: p.name, bullets: p.bullets })),
        skills: resumeData.skills || {},
      };
      const prompt = `Target Role: ${targetRole || 'Software / AI / General Tech'}\nResume JSON:\n${JSON.stringify(compactResume)}`;
      const sysPrompt = `You are an elite ATS & executive resume coach. Analyze the resume JSON and return 4 to 6 high-impact, concrete improvements as a JSON array ONLY (no markdown fences).
Each item MUST follow this exact schema:
{
  "id": "s1",
  "category": "summary" | "experience" | "projects",
  "targetIndex": 0,
  "bulletIndex": 0,
  "title": "Short 4-6 word improvement title",
  "reason": "1 sentence explaining why this boosts ATS score or recruiter impact",
  "before": "Exact original text (or '(empty)' if missing summary)",
  "after": "Rewritten high-impact text with strong action verbs and realistic metrics"
}`;
      const raw = await callAI(prompt, sysPrompt);
      const clean = raw.replace(/^```json\n?/i, '').replace(/^```\n?/i, '').replace(/```$/g, '').trim();
      const parsed = JSON.parse(clean);
      setSuggestions(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      setCopilotError(err.message || 'Could not generate suggestions. Check your API key in .env.');
    } finally {
      setCopilotLoading(false);
    }
  }

  function applySuggestionText(sug, newText) {
    const updated = { ...resumeData };
    if (sug.category === 'summary') {
      updated.summary = newText;
    } else if (sug.category === 'experience' && Array.isArray(updated.experience)) {
      const idx = sug.targetIndex ?? 0;
      const bIdx = sug.bulletIndex ?? 0;
      updated.experience = updated.experience.map((exp, i) => {
        if (i !== idx) return exp;
        const bullets = [...(exp.bullets || [])];
        bullets[bIdx] = newText;
        return { ...exp, bullets };
      });
    } else if (sug.category === 'projects' && Array.isArray(updated.projects)) {
      const idx = sug.targetIndex ?? 0;
      const bIdx = sug.bulletIndex ?? 0;
      updated.projects = updated.projects.map((proj, i) => {
        if (i !== idx) return proj;
        const bullets = [...(proj.bullets || [])];
        bullets[bIdx] = newText;
        return { ...proj, bullets };
      });
    }
    setResumeData(updated);
    setAppliedIds((prev) => (prev.includes(sug.id) ? prev : [...prev, sug.id]));
    setEditingId(null);
  }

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
    } catch (err) {
      setError(err.message);
    } finally {
      setLatexLoading(false);
    }
  }

  function handleSyncApply() {
    try {
      setError('');
      const parsedData = parseLaTeX(latexCode);
      setResumeData(parsedData);
      alert('LaTeX parsed successfully and synced to the Master Content Editor!');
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
        <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-[#EEF3F4] px-3 py-1 rounded-full mb-2">
          AI Copilot &amp; Code Studio
        </span>
        <h2 className="font-display-tight text-3xl md:text-4xl uppercase tracking-tight text-[#1A1C1E] mb-2">AI Resume Copilot</h2>
        <p className="text-[#5A6068] text-sm">Get tailored AI suggestions you can apply in 1 click or edit manually, plus full LaTeX generation.</p>
      </div>

      {/* AI Resume Copilot (Auto-Apply or Manual Edit) */}
      <div className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-8 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF3F4] flex items-center justify-center shrink-0">
              <Wand2 className="w-5 h-5 text-[#58828B]" />
            </div>
            <div>
              <h3 className="font-bold text-base md:text-lg tracking-tight text-[#1A1C1E]">AI Suggestions</h3>
              <p className="text-[11px] text-[#5A6068]">Analyze your resume and apply improvements automatically or customize them manually.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('master')}
            className="text-xs font-bold text-[#58828B] hover:underline self-start sm:self-center cursor-pointer"
          >
            Open Master Editor →
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Optional target role (e.g. Full-Stack Engineer, AI Intern)..."
            className="flex-1 px-4 py-2.5 text-xs bg-[#F8FAFB] border border-[#E8ECEF] rounded-xl focus:outline-none focus:border-[#58828B]"
          />
          <button
            type="button"
            onClick={handleGenerateSuggestions}
            disabled={copilotLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A1C1E] hover:bg-black text-white text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shrink-0"
          >
            {copilotLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-[#F4C7CE]" />}
            {copilotLoading ? 'Analyzing Resume...' : 'Get AI Suggestions'}
          </button>
        </div>

        {copilotError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {copilotError}
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="space-y-3">
            {suggestions.map((sug) => {
              const isApplied = appliedIds.includes(sug.id);
              const isEditing = editingId === sug.id;
              return (
                <div key={sug.id} className="p-4 rounded-2xl border border-[#E8ECEF] bg-[#FAFBFD] space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EEF3F4] text-[#58828B] mr-2">
                        {sug.category}
                      </span>
                      <span className="text-xs font-bold text-[#1A1C1E]">{sug.title}</span>
                      <p className="text-[11px] text-[#5A6068] mt-1">{sug.reason}</p>
                    </div>
                    {isApplied && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
                        <Check className="w-3 h-3" /> Applied
                      </span>
                    )}
                  </div>

                  {sug.before && sug.before !== '(empty)' && (
                    <div className="text-[11px] text-zinc-500 bg-white p-2.5 rounded-lg border border-zinc-100 line-through">
                      {sug.before}
                    </div>
                  )}

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={manualDraft}
                        onChange={(e) => setManualDraft(e.target.value)}
                        className="w-full p-2.5 text-xs bg-white border border-[#58828B] rounded-xl focus:outline-none"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => applySuggestionText(sug, manualDraft)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#58828B] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Save &amp; Apply
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3.5 py-1.5 rounded-lg bg-zinc-200 text-zinc-700 text-[11px] font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-xs text-[#1A1C1E] bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-200/60 font-medium">
                        {sug.after}
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => applySuggestionText(sug, sug.after)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1A1C1E] hover:bg-black text-white text-[11px] font-bold cursor-pointer"
                        >
                          <Wand2 className="w-3 h-3" /> {isApplied ? 'Re-Apply Automatically' : 'Auto-Apply'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(sug.id);
                            setManualDraft(sug.after || '');
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-[#E8ECEF] hover:border-[#58828B] text-[#1A1C1E] text-[11px] font-bold cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" /> Edit Manually
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Separate AI Prompt Section */}
      <div className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-8 shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EEF3F4] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#58828B]" />
          </div>
          <div>
            <h3 className="font-bold text-base md:text-lg tracking-tight text-[#1A1C1E]">AI Prompt</h3>
            <p className="text-[10px] md:text-[11px] text-[#5A6068]">Paste rough notes or resume text and generate clean LaTeX code in one click</p>
          </div>
        </div>

        <textarea
          className="w-full bg-[#F4F6F7] border border-transparent rounded-2xl px-4 py-3.5 text-sm text-[#1A1C1E] transition-all outline-none focus:bg-white focus:border-[#58828B] focus:ring-3 focus:ring-[#58828B]/15 h-36 md:h-44 resize-none leading-relaxed"
          placeholder="Paste your raw, messy resume details here... AI will generate flawless LaTeX..."
          value={messyInput}
          onChange={e => setMessyInput(e.target.value)}
        />
        <button
          onClick={handleGenerateLaTeX}
          disabled={latexLoading || !messyInput.trim()}
          className="w-full py-3.5 rounded-full bg-[#1A1C1E] hover:bg-[#58828B] text-white font-bold text-xs uppercase tracking-widest transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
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

      {/* AI LaTeX Editor workspace */}
      <div className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-8 shadow-xs">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#EEF3F4] flex items-center justify-center shrink-0">
            <Terminal className="w-5 h-5 text-[#58828B]" />
          </div>
          <div>
            <h3 className="font-bold text-base md:text-lg tracking-tight text-[#1A1C1E]">AI LaTeX Editor</h3>
            <p className="text-[10px] md:text-[11px] text-[#5A6068]">Export LaTeX source code, or sync edits back to the form (PDF generation uses React engine)</p>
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
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 md:gap-2 text-xs font-bold text-[#1A1C1E] bg-[#EEF3F4] hover:bg-[#DCE6E8] px-4 py-2 rounded-full transition-all cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#58828B]" />
            <span className="hidden sm:inline">Fullscreen</span> Editor
          </button>
          {/* Load current resume button */}
          <button
            onClick={() => {
              setLatexCode(convertToLaTeX(resumeData));
            }}
            className="flex-1 sm:flex-none text-xs font-bold text-[#5A6068] hover:text-[#1A1C1E] bg-[#F4F6F7] hover:bg-[#E8ECEF] px-4 py-2 rounded-full transition-all text-center cursor-pointer"
          >
            Load Resume
          </button>
        </div>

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
              onClick={handleSyncApply}
              disabled={!latexCode.trim()}
              className="flex-1 py-3 md:py-3.5 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg hover:bg-black transition-all active:scale-[0.98] disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Sync to Editor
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
