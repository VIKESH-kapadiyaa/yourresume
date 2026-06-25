import React, { useState } from 'react';
import {
  Target, CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronUp,
  TrendingUp, Shield, BarChart3, Zap, ArrowRight
} from 'lucide-react';

/**
 * ATS Results Panel — displayed in the right-side preview area
 * Shows score, analysis, and feedback in a spacious layout.
 */
const ATSResultsPanel = ({ atsResults }) => {
  const { aiAnalysis, keywordDiagnostics, role } = atsResults;
  const [showAllMatched, setShowAllMatched] = useState(false);
  const [showAllMissing, setShowAllMissing] = useState(false);

  const score = aiAnalysis?.overallScore || 0;
  const getScoreColor = (s) => s >= 80 ? 'text-emerald-500' : s >= 60 ? 'text-amber-500' : 'text-red-500';
  const getScoreStroke = (s) => s >= 80 ? 'stroke-emerald-500' : s >= 60 ? 'stroke-amber-500' : 'stroke-red-500';
  const getVerdictBg = (v) => {
    if (v === 'Excellent') return 'bg-emerald-100 text-emerald-700';
    if (v === 'Good') return 'bg-blue-100 text-blue-700';
    if (v === 'Needs Improvement') return 'bg-amber-100 text-amber-700';
    return 'bg-red-100 text-red-700';
  };
  const getPriorityBadge = (p) => {
    if (p === 'high') return 'bg-red-100 text-red-700';
    if (p === 'medium') return 'bg-amber-100 text-amber-700';
    return 'bg-zinc-100 text-zinc-600';
  };

  const circumference = 2 * Math.PI * 70;
  const offset = circumference * (1 - score / 100);

  return (
    <div className="space-y-5 text-zinc-900">
      {/* Score Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-100">
        <div className="flex items-center gap-6">
          {/* Score Ring */}
          <div className="relative shrink-0">
            <svg className="w-36 h-36 transform -rotate-90">
              <circle cx="72" cy="72" r="70" strokeWidth="7" fill="transparent" className="stroke-zinc-100" />
              <circle
                cx="72" cy="72" r="70"
                strokeWidth="7"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className={`${getScoreStroke(score)} transition-all duration-1000 ease-out`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-black ${getScoreColor(score)}`}>{score}</span>
              <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">ATS Score</span>
            </div>
          </div>

          {/* Verdict + Meta */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full ${getVerdictBg(aiAnalysis?.verdict)}`}>
                {aiAnalysis?.verdict}
              </span>
            </div>
            <p className="text-xs text-zinc-500 mb-2">
              for <strong className="text-zinc-900">{role}</strong>
            </p>
            <p className="text-[12px] text-zinc-600 leading-relaxed">{aiAnalysis?.summary}</p>
          </div>
        </div>

        {/* Quick Stats */}
        {keywordDiagnostics && (
          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-zinc-50 rounded-xl p-3">
              <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-0.5">Keywords Matched</p>
              <p className="text-xl font-black">{keywordDiagnostics.matchCount}<span className="text-zinc-300 text-base">/{keywordDiagnostics.totalKeywords}</span></p>
            </div>
            <div className="bg-zinc-50 rounded-xl p-3">
              <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-0.5">Keyword Density</p>
              <p className="text-xl font-black">{keywordDiagnostics.density}%</p>
            </div>
          </div>
        )}
      </div>

      {/* Section Feedback */}
      {aiAnalysis?.sectionFeedback?.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-zinc-100">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            <h3 className="font-black text-sm tracking-tight">Section Analysis</h3>
          </div>
          <div className="space-y-2">
            {aiAnalysis.sectionFeedback.map((sf, i) => {
              const Icon = sf.status === 'good' ? CheckCircle : sf.status === 'warning' ? AlertTriangle : XCircle;
              const color = sf.status === 'good' ? 'text-emerald-500' : sf.status === 'warning' ? 'text-amber-500' : 'text-red-500';
              const bg = sf.status === 'good' ? 'bg-emerald-50' : sf.status === 'warning' ? 'bg-amber-50' : 'bg-red-50';
              return (
                <div key={i} className={`flex items-start gap-2 p-3 ${bg} rounded-lg`}>
                  <Icon className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${color}`} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-zinc-900">{sf.section}</p>
                    <p className="text-[10px] text-zinc-500 leading-relaxed">{sf.feedback}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-2 gap-3">
        {aiAnalysis?.strengths?.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-zinc-100">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <h3 className="font-black text-xs tracking-tight">Strengths</h3>
            </div>
            <div className="space-y-1.5">
              {aiAnalysis.strengths.slice(0, 5).map((s, i) => (
                <div key={i} className="flex gap-1.5 items-start">
                  <div className="w-1 h-1 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <p className="text-[10px] text-zinc-600 leading-relaxed">{s}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {aiAnalysis?.weaknesses?.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-zinc-100">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="font-black text-xs tracking-tight">Improve</h3>
            </div>
            <div className="space-y-1.5">
              {aiAnalysis.weaknesses.slice(0, 5).map((w, i) => (
                <div key={i} className="flex gap-1.5 items-start">
                  <div className="w-1 h-1 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                  <p className="text-[10px] text-zinc-600 leading-relaxed">{w}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Items */}
      {aiAnalysis?.actionItems?.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl p-5 border border-indigo-100">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-indigo-600" />
            <h3 className="font-black text-sm tracking-tight text-indigo-900">Action Items</h3>
          </div>
          <div className="space-y-2">
            {aiAnalysis.actionItems.map((item, i) => (
              <div key={i} className="flex gap-2 items-start bg-white/60 rounded-lg p-3 border border-indigo-100">
                <span className={`text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full shrink-0 mt-0.5 ${getPriorityBadge(item.priority)}`}>
                  {item.priority}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-indigo-900">{item.action}</p>
                  {item.where && (
                    <p className="text-[9px] text-indigo-400 mt-0.5 font-bold uppercase tracking-widest">{item.where}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Matched Keywords */}
      {keywordDiagnostics?.matched?.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-zinc-100">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <h3 className="font-black text-xs tracking-tight">Matched ({keywordDiagnostics.matched.length})</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(showAllMatched ? keywordDiagnostics.matched : keywordDiagnostics.matched.slice(0, 15)).map((m, i) => (
              <span key={i} className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] font-bold">
                {m.keyword}
              </span>
            ))}
          </div>
          {keywordDiagnostics.matched.length > 15 && (
            <button onClick={() => setShowAllMatched(!showAllMatched)} className="mt-2 text-[10px] font-bold text-zinc-400 hover:text-zinc-900 flex items-center gap-1">
              {showAllMatched ? <><ChevronUp className="w-3 h-3" /> Less</> : <><ChevronDown className="w-3 h-3" /> All ({keywordDiagnostics.matched.length})</>}
            </button>
          )}
        </div>
      )}

      {/* Missing Keywords */}
      {keywordDiagnostics?.missing?.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-zinc-100">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-4 h-4 text-red-400" />
            <h3 className="font-black text-xs tracking-tight">Missing ({keywordDiagnostics.missing.length})</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(showAllMissing ? keywordDiagnostics.missing : keywordDiagnostics.missing.slice(0, 15)).map((m, i) => (
              <span key={i} className="px-2 py-1 bg-red-50 text-red-600 border border-red-200 rounded text-[10px] font-bold">
                {m.keyword}
              </span>
            ))}
          </div>
          {keywordDiagnostics.missing.length > 15 && (
            <button onClick={() => setShowAllMissing(!showAllMissing)} className="mt-2 text-[10px] font-bold text-zinc-400 hover:text-zinc-900 flex items-center gap-1">
              {showAllMissing ? <><ChevronUp className="w-3 h-3" /> Less</> : <><ChevronDown className="w-3 h-3" /> All ({keywordDiagnostics.missing.length})</>}
            </button>
          )}
        </div>
      )}

      {/* ATS Readiness */}
      {aiAnalysis?.atsReadiness && (
        <div className="bg-zinc-900 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-amber-400" />
            <h3 className="font-black text-sm tracking-tight">ATS Readiness</h3>
          </div>
          <p className="text-[11px] text-zinc-300 leading-relaxed">{aiAnalysis.atsReadiness}</p>
        </div>
      )}
    </div>
  );
};

export default ATSResultsPanel;
