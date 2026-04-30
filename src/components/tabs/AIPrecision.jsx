import React, { useState } from 'react';
import { Sparkles, Wand2, ArrowRight, Copy, RotateCcw } from 'lucide-react';
import { callAI } from '../../utils/aiClient';
import useResumeStore from '../../store/useResumeStore';
import FormatCloneEngine from './FormatCloneEngine';

const AIPrecision = () => {
  const [jdText, setJdText] = useState('');
  const [enhanceInput, setEnhanceInput] = useState('');
  const [enhanceOutput, setEnhanceOutput] = useState('');
  const [enhanceLoading, setEnhanceLoading] = useState(false);
  const [jdLoading, setJdLoading] = useState(false);
  const [jdOutput, setJdOutput] = useState('');
  const [error, setError] = useState('');
  const [activeMode, setActiveMode] = useState('enhance'); // 'enhance' | 'jd'

  const resumeData = useResumeStore(s => s.resumeData);

  // Build full resume text for context — handles both array and object skills
  const skillsText = Array.isArray(resumeData.skills)
    ? resumeData.skills.join(', ')
    : Object.entries(resumeData.skills || {}).map(([k, v]) => `${k}: ${v}`).join('\n');

  const fullResumeText = [
    resumeData.personalInfo.fullName,
    resumeData.personalInfo.role,
    resumeData.summary,
    ...(resumeData.experience || []).flatMap(e => [e.company, e.role, ...(e.bullets || [])]),
    ...(resumeData.education || []).map(e => `${e.school} ${e.degree}`),
    ...(resumeData.projects || []).flatMap(p => [p.name, p.technologies || '', ...(p.bullets || [])]),
    skillsText,
    ...(resumeData.achievements || []),
  ].filter(Boolean).join('\n');

  async function handleEnhance() {
    if (!enhanceInput.trim()) return;
    setEnhanceLoading(true);
    setEnhanceOutput('');
    setError('');

    try {
      const result = await callAI(
        `Here is a resume bullet point or section that needs improvement:\n\n"${enhanceInput}"\n\nProvide 3 alternative versions, each more impactful than the last. Use the STAR format, include quantified results where possible, and use powerful action verbs. Format each version on a new line, numbered 1-3.`,
        'You are an elite executive resume writer who transforms weak bullet points into powerful, quantified achievement statements. Output only the 3 alternatives, numbered.'
      );
      setEnhanceOutput(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnhanceLoading(false);
    }
  }

  async function handleJDTransform() {
    if (!jdText.trim()) return;
    setJdLoading(true);
    setJdOutput('');
    setError('');

    try {
      const result = await callAI(
        `Here is my current resume:\n---\n${fullResumeText}\n---\n\nHere is the job description I am targeting:\n---\n${jdText}\n---\n\nRewrite my resume content to better align with this job description. Preserve my real experience but reframe bullet points to emphasize skills and keywords from the JD. Maintain a professional, achievement-oriented tone. Output the full rewritten resume.`,
        'You are a resume tailoring expert. You specialize in reframing real experience to match specific job descriptions without fabricating information. Focus on keyword alignment and semantic matching.'
      );
      setJdOutput(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setJdLoading(false);
    }
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 mb-2">AI Precision Suite</h2>
        <p className="text-zinc-400 text-sm">AI-powered tools to enhance, rewrite, and transform your resume with surgical precision.</p>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2 p-1 bg-zinc-100 rounded-xl w-fit">
        <button
          onClick={() => setActiveMode('enhance')}
          className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
            activeMode === 'enhance'
              ? 'bg-zinc-900 text-white shadow-lg'
              : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <span className="flex items-center gap-2">
            <Wand2 className="w-3.5 h-3.5" /> Enhance & Rewrite
          </span>
        </button>
        <button
          onClick={() => setActiveMode('jd')}
          className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
            activeMode === 'jd'
              ? 'bg-zinc-900 text-white shadow-lg'
              : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" /> JD Tailoring
          </span>
        </button>
      </div>

      {/* Enhance/Rewrite Mode */}
      {activeMode === 'enhance' && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Wand2 className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-black text-lg tracking-tight">AI Enhance & Rewrite</h3>
              <p className="text-[11px] text-zinc-400">Paste any bullet point or section — get 3 powerful alternatives</p>
            </div>
          </div>

          <div className="mt-6">
            <textarea
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 hover:border-zinc-300 h-32 resize-none leading-relaxed"
              placeholder="Paste a bullet point, summary, or any resume text to enhance..."
              value={enhanceInput}
              onChange={e => setEnhanceInput(e.target.value)}
            />
          </div>

          <button
            onClick={handleEnhance}
            disabled={enhanceLoading || !enhanceInput.trim()}
            className="mt-4 w-full py-3.5 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg shadow-zinc-200 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {enhanceLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Enhancing...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                Generate Enhanced Versions
              </>
            )}
          </button>

          {enhanceOutput && (
            <div className="mt-6 bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 relative">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-black text-indigo-500 tracking-[0.2em] uppercase">Enhanced Versions</span>
                <button onClick={() => copyToClipboard(enhanceOutput)} className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 bg-white border border-zinc-200 px-3 py-1.5 rounded-lg transition-all">
                  <Copy className="w-3 h-3" /> Copy All
                </button>
              </div>
              <pre className="text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed">{enhanceOutput}</pre>
            </div>
          )}
        </div>
      )}

      {/* JD Tailoring Mode */}
      {activeMode === 'jd' && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-black text-lg tracking-tight">Semantic JD Transformation</h3>
              <p className="text-[11px] text-zinc-400">Paste the job description — AI re-architects your resume to match</p>
            </div>
          </div>

          <div className="mt-6">
            <textarea
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50 hover:border-zinc-300 h-48 resize-none leading-relaxed"
              placeholder="Paste the full Job Description here..."
              value={jdText}
              onChange={e => setJdText(e.target.value)}
            />
          </div>

          <button
            onClick={handleJDTransform}
            disabled={jdLoading || !jdText.trim()}
            className="mt-4 w-full py-3.5 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg shadow-zinc-200 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {jdLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Transforming Resume...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Apply Semantic Transformation
              </>
            )}
          </button>

          {jdOutput && (
            <div className="mt-6 bg-emerald-50/50 border border-emerald-100 rounded-xl p-5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-black text-emerald-500 tracking-[0.2em] uppercase">Tailored Resume</span>
                <button onClick={() => copyToClipboard(jdOutput)} className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 bg-white border border-zinc-200 px-3 py-1.5 rounded-lg transition-all">
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <pre className="text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">{jdOutput}</pre>
            </div>
          )}
        </div>
      )}

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
          <span className="font-bold">Error: </span>{error}
        </div>
      )}

      {/* Divider */}
      <div className="relative py-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#f8f9fa] px-4 text-[10px] font-bold text-zinc-300 uppercase tracking-widest">Format Cloning</span>
        </div>
      </div>

      {/* Format Clone Engine */}
      <FormatCloneEngine />
    </div>
  );
};

export default AIPrecision;
