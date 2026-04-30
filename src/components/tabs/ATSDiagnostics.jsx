import React, { useState, useMemo } from 'react';
import { Target, CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronUp, Zap, TrendingUp } from 'lucide-react';
import { runATSDiagnostics } from '../../utils/atsScoring';
import useResumeStore from '../../store/useResumeStore';

const ATSDiagnostics = () => {
  const [jdText, setJdText] = useState('');
  const [hasRun, setHasRun] = useState(false);
  const [showAllMatched, setShowAllMatched] = useState(false);
  const [showAllMissing, setShowAllMissing] = useState(false);

  const resumeData = useResumeStore(s => s.resumeData);

  // Build full resume text — handles both array and object skills
  const skillsText = Array.isArray(resumeData.skills)
    ? resumeData.skills.join(' ')
    : Object.values(resumeData.skills || {}).join(' ');

  const resumeText = useMemo(() => {
    return [
      resumeData.personalInfo.fullName,
      resumeData.personalInfo.role,
      resumeData.personalInfo.email,
      resumeData.personalInfo.phone,
      resumeData.personalInfo.location,
      resumeData.personalInfo.linkedin,
      resumeData.personalInfo.github || '',
      resumeData.personalInfo.website || '',
      resumeData.summary,
      ...(resumeData.experience || []).flatMap(e => [
        e.company, e.role, e.dates, ...(e.bullets || [])
      ]),
      ...(resumeData.education || []).map(e => `${e.school} ${e.degree} ${e.year || e.dates || ''} ${e.description || ''}`),
      ...(resumeData.projects || []).flatMap(p => [
        p.name, p.technologies || '', ...(p.bullets || [])
      ]),
      skillsText,
      ...(resumeData.achievements || []),
    ].filter(Boolean).join('\n');
  }, [resumeData, skillsText]);

  const diagnostics = useMemo(() => {
    if (!hasRun || !jdText.trim()) return null;
    return runATSDiagnostics(resumeText, jdText);
  }, [resumeText, jdText, hasRun]);

  function handleRun() {
    setHasRun(true);
  }

  const scoreColor = diagnostics
    ? diagnostics.score >= 80 ? 'text-emerald-500' 
    : diagnostics.score >= 60 ? 'text-amber-500' 
    : 'text-red-500'
    : 'text-zinc-300';

  const scoreStroke = diagnostics
    ? diagnostics.score >= 80 ? 'text-emerald-500' 
    : diagnostics.score >= 60 ? 'text-amber-500' 
    : 'text-red-500'
    : 'text-zinc-100';

  const circumference = 2 * Math.PI * 80;
  const offset = diagnostics ? circumference * (1 - diagnostics.score / 100) : circumference;

  const importanceColor = (imp) =>
    imp === 'high' ? 'bg-red-100 text-red-700 border-red-200'
    : imp === 'medium' ? 'bg-amber-100 text-amber-700 border-amber-200'
    : 'bg-zinc-100 text-zinc-600 border-zinc-200';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 mb-2">ATS Diagnostics</h2>
        <p className="text-zinc-400 text-sm">Analyze keyword alignment between your resume and a target job description.</p>
      </div>

      {/* JD Input */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
            <Target className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h3 className="font-black tracking-tight">Job Description</h3>
            <p className="text-[11px] text-zinc-400">Paste the full JD to run keyword analysis</p>
          </div>
        </div>

        <textarea
          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-100 hover:border-zinc-300 h-40 resize-none leading-relaxed"
          placeholder="Paste the complete job description here..."
          value={jdText}
          onChange={e => { setJdText(e.target.value); setHasRun(false); }}
        />

        <button
          onClick={handleRun}
          disabled={!jdText.trim()}
          className="mt-4 w-full py-3.5 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg shadow-zinc-200 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Target className="w-4 h-4" />
          Run ATS Analysis
        </button>
      </div>

      {/* Results */}
      {diagnostics && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          {/* Score Ring */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-10 shadow-sm">
            <div className="flex flex-col md:flex-row items-center gap-10">
              {/* Circular Score */}
              <div className="relative shrink-0">
                <svg className="w-48 h-48 transform -rotate-90">
                  <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-zinc-100" />
                  <circle
                    cx="96" cy="96" r="80"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className={`${scoreStroke} transition-all duration-1000 ease-out`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-5xl font-black ${scoreColor}`}>{diagnostics.score}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">ATS Score</span>
                </div>
              </div>

              {/* Score Breakdown */}
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-zinc-50 rounded-xl p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Keywords Matched</p>
                    <p className="text-2xl font-black">{diagnostics.matchCount}<span className="text-zinc-300 text-lg">/{diagnostics.totalKeywords}</span></p>
                  </div>
                  <div className="bg-zinc-50 rounded-xl p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Keyword Density</p>
                    <p className="text-2xl font-black">{diagnostics.density}%</p>
                  </div>
                </div>

                {/* Section Checks */}
                <div className="space-y-2">
                  {diagnostics.sectionChecks.map((check, i) => {
                    const Icon = check.type === 'success' ? CheckCircle 
                      : check.type === 'warning' ? AlertTriangle 
                      : XCircle;
                    const color = check.type === 'success' ? 'text-emerald-500' 
                      : check.type === 'warning' ? 'text-amber-500' 
                      : 'text-red-500';
                    return (
                      <div key={i} className="flex items-center gap-3 p-3 bg-zinc-50/80 rounded-xl">
                        <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                        <span className="text-sm text-zinc-600">{check.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Matched Keywords */}
          {diagnostics.matched.length > 0 && (
            <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <h3 className="font-black tracking-tight">Matched Keywords ({diagnostics.matched.length})</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {(showAllMatched ? diagnostics.matched : diagnostics.matched.slice(0, 12)).map((m, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold">
                    {m.keyword}
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${importanceColor(m.importance)}`}>{m.importance}</span>
                  </span>
                ))}
              </div>
              {diagnostics.matched.length > 12 && (
                <button onClick={() => setShowAllMatched(!showAllMatched)} className="mt-3 text-xs font-bold text-zinc-500 hover:text-zinc-900 flex items-center gap-1 transition-colors">
                  {showAllMatched ? <><ChevronUp className="w-3 h-3" /> Show Less</> : <><ChevronDown className="w-3 h-3" /> Show All ({diagnostics.matched.length})</>}
                </button>
              )}
            </div>
          )}

          {/* Missing Keywords */}
          {diagnostics.missing.length > 0 && (
            <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <XCircle className="w-5 h-5 text-red-400" />
                <h3 className="font-black tracking-tight">Missing Keywords ({diagnostics.missing.length})</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {(showAllMissing ? diagnostics.missing : diagnostics.missing.slice(0, 12)).map((m, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-bold">
                    {m.keyword}
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${importanceColor(m.importance)}`}>{m.importance}</span>
                  </span>
                ))}
              </div>
              {diagnostics.missing.length > 12 && (
                <button onClick={() => setShowAllMissing(!showAllMissing)} className="mt-3 text-xs font-bold text-zinc-500 hover:text-zinc-900 flex items-center gap-1 transition-colors">
                  {showAllMissing ? <><ChevronUp className="w-3 h-3" /> Show Less</> : <><ChevronDown className="w-3 h-3" /> Show All ({diagnostics.missing.length})</>}
                </button>
              )}
            </div>
          )}

          {/* Suggestions */}
          {diagnostics.suggestions.length > 0 && (
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl border border-indigo-100 p-8">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                <h3 className="font-black tracking-tight text-indigo-900">Optimization Suggestions</h3>
              </div>
              <div className="space-y-3">
                {diagnostics.suggestions.map((s, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <Zap className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-indigo-800 leading-relaxed">{s}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ATSDiagnostics;
