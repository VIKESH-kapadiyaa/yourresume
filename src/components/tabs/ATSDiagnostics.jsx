import React, { useState, useMemo, useRef } from 'react';
import {
  Target, CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronUp,
  TrendingUp, Upload, FileText, Briefcase, Loader2, Sparkles,
  ArrowRight, RotateCcw, Shield, Brain, BarChart3, LayoutList, TextSearch, Key
} from 'lucide-react';
import { runATSDiagnostics } from '../../utils/atsScoring';
import { callAI } from '../../utils/aiClient';
import useResumeStore from '../../store/useResumeStore';

/* ─── STEP CONSTANTS ─── */
const STEP_INPUT = 'input';
const STEP_LOADING = 'loading';
const STEP_RESULTS = 'results';

const ATSDiagnostics = () => {
  // Flow state
  const [step, setStep] = useState(STEP_INPUT);

  // Input state
  const [role, setRole] = useState('');
  const [jdText, setJdText] = useState('');
  const [resumeSource, setResumeSource] = useState('current'); // 'current' | 'upload'
  const [uploadedResumeText, setUploadedResumeText] = useState('');
  const [uploadFileName, setUploadFileName] = useState('');

  // Results state
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [keywordDiagnostics, setKeywordDiagnostics] = useState(null);
  const [resultTab, setResultTab] = useState('overview'); // 'overview' | 'deep_dive' | 'keywords' | 'actions'

  // Loading state
  const [loadingMessage, setLoadingMessage] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Auto-fix state
  const [autoFixResult, setAutoFixResult] = useState(null);
  const [isAutoFixing, setIsAutoFixing] = useState(false);

  const fileInputRef = useRef(null);

  const resumeData = useResumeStore(s => s.resumeData);
  const setResumeData = useResumeStore(s => s.setResumeData);
  const setAtsResults = useResumeStore(s => s.setAtsResults);
  const clearAtsResults = useResumeStore(s => s.clearAtsResults);

  // Build resume text from current editor data
  const currentResumeText = useMemo(() => {
    const skillsText = Array.isArray(resumeData.skills)
      ? resumeData.skills.join(' ')
      : Object.values(resumeData.skills || {}).join(' ');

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
  }, [resumeData]);

  const activeResumeText = resumeSource === 'upload' ? uploadedResumeText : currentResumeText;

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadFileName(file.name);

    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const text = await file.text();
      setUploadedResumeText(text);
    } else if (file.type === 'application/pdf') {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          fullText += content.items.map(item => item.str).join(' ') + '\n';
        }
        setUploadedResumeText(fullText);
      } catch (err) {
        setUploadedResumeText('');
        alert('Failed to parse PDF: ' + err.message);
      }
    } else if (file.name.endsWith('.docx')) {
      try {
        const mammoth = await import('mammoth');
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setUploadedResumeText(result.value);
      } catch (err) {
        setUploadedResumeText('');
        alert('Failed to parse DOCX: ' + err.message);
      }
    } else {
      alert('Please upload a .txt, .pdf, or .docx file.');
    }
  };

  // Run ATS Analysis
  const handleRunAnalysis = async () => {
    if (!role.trim()) {
      alert('Please enter the target role.');
      return;
    }
    if (!activeResumeText.trim()) {
      alert('No resume content found. Please use your current resume or upload one.');
      return;
    }

    setStep(STEP_LOADING);
    setLoadingProgress(0);

    const stages = [
      { msg: 'Extracting resume keywords...', pct: 15 },
      { msg: 'Analyzing job requirements...', pct: 30 },
      { msg: 'Running ATS keyword matching...', pct: 45 },
      { msg: 'Evaluating section structure...', pct: 55 },
      { msg: 'Performing deep impact analysis...', pct: 70 },
      { msg: 'Computing ATS compatibility score...', pct: 85 },
      { msg: 'Generating granular actionable feedback...', pct: 95 },
    ];

    const jdForKeywords = jdText.trim() || `${role} job position requiring relevant skills and experience`;
    const kwDiag = runATSDiagnostics(activeResumeText, jdForKeywords);
    setKeywordDiagnostics(kwDiag);

    for (let i = 0; i < stages.length; i++) {
      setLoadingMessage(stages[i].msg);
      setLoadingProgress(stages[i].pct);
      await new Promise(r => setTimeout(r, 600));
    }

    try {
      const systemPrompt = `You are an expert ATS (Applicant Tracking System) analyst and career consultant.
Analyze the given resume against the target role and job description. You must provide an extremely detailed, rigorous, line-by-line critique.
Provide your analysis in the following EXACT JSON format (no markdown, no backticks):
{
  "overallScore": <number 0-100>,
  "verdict": "<one of: Excellent|Good|Needs Improvement|Poor>",
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "missingKeywords": ["<keyword 1>", "<keyword 2>"],
  "detailedAnalysis": {
    "impactAndMetrics": ["<specific critique about lack of numbers or metrics in experience>"],
    "actionVerbs": ["<critique of weak verbs used, suggesting better ones>"],
    "clarityAndTone": ["<critique on readability, jargon, and phrasing>"]
  },
  "sectionFeedback": [
    {"section": "<section name>", "status": "<good|warning|missing>", "feedback": "<detailed specific advice>"}
  ],
  "actionItems": [
    {"priority": "<high|medium|low>", "action": "<specific granular action to take>", "where": "<which section or specific bullet to modify>"}
  ],
  "atsReadiness": "<explanation of how well this resume will pass ATS parsing systems>"
}
Return ONLY the JSON. No other text.`;

      const prompt = `TARGET ROLE: ${role}
${jdText.trim() ? `JOB DESCRIPTION:\n${jdText}\n` : '(No specific JD provided — analyze based on role and industry standards)'}
RESUME CONTENT:
${activeResumeText}`;

      const result = await callAI(prompt, systemPrompt);
      
      let parsed;
      try {
        const cleanResult = result
          .replace(/^```json\n?/i, '')
          .replace(/^```\n?/i, '')
          .replace(/```$/g, '')
          .trim();
        parsed = JSON.parse(cleanResult);
      } catch (parseErr) {
        parsed = {
          overallScore: kwDiag.score,
          verdict: kwDiag.score >= 80 ? 'Good' : kwDiag.score >= 60 ? 'Needs Improvement' : 'Poor',
          summary: `Your resume has a ${kwDiag.score}% ATS match rate for the ${role} position. ${kwDiag.matched.length} keywords matched out of ${kwDiag.totalKeywords} analyzed.`,
          strengths: kwDiag.matched.slice(0, 3).map(m => `Contains relevant keyword: "${m.keyword}"`),
          weaknesses: kwDiag.missing.slice(0, 3).map(m => `Missing keyword: "${m.keyword}"`),
          missingKeywords: kwDiag.missing.map(m => m.keyword),
          detailedAnalysis: {
            impactAndMetrics: ["Fallback: Ensure every bullet point includes quantifiable metrics."],
            actionVerbs: ["Fallback: Start bullet points with strong action verbs."],
            clarityAndTone: ["Fallback: Ensure concise, professional language."]
          },
          sectionFeedback: kwDiag.sectionChecks.map(c => ({
            section: c.label.split(':')[0],
            status: c.type === 'success' ? 'good' : c.type === 'warning' ? 'warning' : 'missing',
            feedback: c.label
          })),
          actionItems: kwDiag.suggestions.map((s, i) => ({
            priority: i < 2 ? 'high' : 'medium',
            action: s,
            where: 'Resume body'
          })),
          atsReadiness: `Your resume currently matches ${kwDiag.score}% of expected keywords for the ${role} role.`
        };
      }

      setAiAnalysis(parsed);
      setAtsResults({ aiAnalysis: parsed, keywordDiagnostics: kwDiag, role });
      setLoadingProgress(100);
      setLoadingMessage('Analysis complete!');
      await new Promise(r => setTimeout(r, 400));
      setStep(STEP_RESULTS);
      setResultTab('overview');
    } catch (err) {
      const fallbackAnalysis = {
        overallScore: kwDiag.score,
        verdict: kwDiag.score >= 80 ? 'Good' : kwDiag.score >= 60 ? 'Needs Improvement' : 'Poor',
        summary: `Keyword analysis complete. ${kwDiag.matched.length}/${kwDiag.totalKeywords} keywords matched.`,
        strengths: kwDiag.matched.slice(0, 3).map(m => `Contains: "${m.keyword}"`),
        weaknesses: kwDiag.missing.slice(0, 3).map(m => `Missing: "${m.keyword}"`),
        missingKeywords: kwDiag.missing.map(m => m.keyword),
        detailedAnalysis: {
          impactAndMetrics: ["AI analysis failed. Review your metrics manually."],
          actionVerbs: ["AI analysis failed. Review verbs manually."],
          clarityAndTone: ["AI analysis failed. Review tone manually."]
        },
        sectionFeedback: kwDiag.sectionChecks.map(c => ({
          section: c.label, status: c.type === 'success' ? 'good' : 'warning', feedback: c.label
        })),
        actionItems: kwDiag.suggestions.map(s => ({ priority: 'high', action: s, where: 'Resume' })),
        atsReadiness: 'AI analysis unavailable. Showing keyword-based results.'
      };
      setAiAnalysis(fallbackAnalysis);
      setAtsResults({ aiAnalysis: fallbackAnalysis, keywordDiagnostics: kwDiag, role });
      setStep(STEP_RESULTS);
      setResultTab('overview');
    }
  };

  // AI Auto-Fix
  const handleAutoFix = async () => {
    setIsAutoFixing(true);
    try {
      const systemPrompt = `You are an expert resume writer. You will receive a resume and ATS analysis feedback.
Your task is to improve the resume by incorporating the missing keywords and addressing the feedback.
Return the improved resume data as JSON matching this EXACT structure (no markdown, no backticks):
{
  "personalInfo": {"fullName":"...","role":"...","email":"...","phone":"...","location":"...","linkedin":"...","github":"...","website":"..."},
  "summary": "...",
  "experience": [{"id":1,"company":"...","role":"...","dates":"...","location":"...","bullets":["..."]}],
  "education": [{"id":1,"school":"...","degree":"...","year":"...","grade":"..."}],
  "projects": [{"id":1,"name":"...","technologies":"...","link":"...","bullets":["..."]}],
  "skills": {"Category":"skill1, skill2, ..."},
  "achievements": ["..."]
}
RULES:
1. Keep ALL existing information. Do NOT remove anything the user already has.
2. ADD missing keywords naturally into bullet points and skills.
3. Improve bullet points with action verbs and quantified results where possible.
4. Tailor the role/summary to the target position.
5. Return ONLY valid JSON.`;

      const feedback = aiAnalysis ? JSON.stringify({
        missingKeywords: aiAnalysis.missingKeywords || [],
        actionItems: aiAnalysis.actionItems || [],
        weaknesses: aiAnalysis.weaknesses || []
      }) : '';

      const prompt = `TARGET ROLE: ${role}
${jdText.trim() ? `JOB DESCRIPTION: ${jdText}` : ''}
ATS FEEDBACK: ${feedback}
CURRENT RESUME DATA: ${JSON.stringify(resumeData)}

Please improve this resume to better pass ATS systems for the target role. Incorporate the missing keywords and address the feedback.`;

      const result = await callAI(prompt, systemPrompt);
      
      const cleanResult = result
        .replace(/^```json\n?/i, '')
        .replace(/^```\n?/i, '')
        .replace(/```$/g, '')
        .trim();

      const improvedData = JSON.parse(cleanResult);

      if (improvedData.experience) {
        improvedData.experience = improvedData.experience.map((e, i) => ({
          ...e, id: e.id || Date.now() + i, bullets: e.bullets || []
        }));
      }
      if (improvedData.education) {
        improvedData.education = improvedData.education.map((e, i) => ({
          ...e, id: e.id || Date.now() + 100 + i
        }));
      }
      if (improvedData.projects) {
        improvedData.projects = improvedData.projects.map((p, i) => ({
          ...p, id: p.id || Date.now() + 200 + i, bullets: p.bullets || []
        }));
      }

      setAutoFixResult(improvedData);
    } catch (err) {
      alert('AI Auto-Fix failed: ' + err.message);
    } finally {
      setIsAutoFixing(false);
    }
  };

  const applyAutoFix = () => {
    if (autoFixResult) {
      setResumeData(autoFixResult);
      alert('Resume updated with AI improvements! Check the Live Preview.');
      setAutoFixResult(null); // Clear fix ready state
    }
  };

  const resetAnalysis = () => {
    setStep(STEP_INPUT);
    setAiAnalysis(null);
    setKeywordDiagnostics(null);
    setAutoFixResult(null);
    setLoadingProgress(0);
    clearAtsResults();
  };

  const circumference = 2 * Math.PI * 64;

  const TabButton = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => setResultTab(id)}
      className={`flex-none md:flex-1 flex items-center justify-center gap-2 py-3 px-4 text-[10px] md:text-xs font-bold uppercase tracking-widest transition-all border-b-2 whitespace-nowrap ${
        resultTab === id 
          ? 'border-zinc-900 text-zinc-900 bg-zinc-50' 
          : 'border-transparent text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50/50'
      }`}
    >
      <Icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
      {label}
    </button>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900 mb-2">ATS Diagnostics</h2>
          <p className="text-zinc-500 text-xs md:text-sm">Deep AI-powered resume parsing and analysis against ATS constraints.</p>
        </div>
        {step !== STEP_INPUT && (
          <button onClick={resetAnalysis} className="flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-black bg-white border border-zinc-200 shadow-sm px-4 py-2 rounded-lg transition-all w-full sm:w-auto justify-center">
            <RotateCcw className="w-3.5 h-3.5" />
            New Analysis
          </button>
        )}
      </div>

      {/* ═══════════════ STEP 1: INPUT ═══════════════ */}
      {step === STEP_INPUT && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200 p-5 md:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5 text-zinc-900" />
              </div>
              <div>
                <h3 className="font-black tracking-tight text-zinc-900 text-sm md:text-base">Target Role <span className="text-zinc-400">*</span></h3>
                <p className="text-[10px] md:text-[11px] text-zinc-500">What position are you applying for?</p>
              </div>
            </div>
            <input
              type="text"
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-100"
              placeholder="e.g., Senior Frontend Developer, Data Scientist..."
              value={role}
              onChange={e => setRole(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-5 md:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0">
                <Target className="w-5 h-5 text-zinc-900" />
              </div>
              <div>
                <h3 className="font-black tracking-tight text-zinc-900 text-sm md:text-base">Job Description <span className="text-zinc-400 text-xs md:text-sm font-normal">(Optional)</span></h3>
                <p className="text-[10px] md:text-[11px] text-zinc-500">Paste the full JD for deep, granular keyword matching</p>
              </div>
            </div>
            <textarea
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-100 h-36 resize-none leading-relaxed"
              placeholder="Paste the complete job description here..."
              value={jdText}
              onChange={e => setJdText(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-5 md:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-zinc-900" />
              </div>
              <div>
                <h3 className="font-black tracking-tight text-zinc-900 text-sm md:text-base">Select Resume</h3>
                <p className="text-[10px] md:text-[11px] text-zinc-500">Choose which resume to deeply analyze</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setResumeSource('current')}
                className={`flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all ${
                  resumeSource === 'current'
                    ? 'border-zinc-900 bg-zinc-50'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  resumeSource === 'current' ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500'
                }`}>
                  <FileText className="w-7 h-7" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-sm text-zinc-900">Use Current Resume</p>
                  <p className="text-[10px] text-zinc-500 mt-1">From your editor</p>
                </div>
                {resumeSource === 'current' && <CheckCircle className="w-5 h-5 text-zinc-900" />}
              </button>

              <button
                onClick={() => {
                  setResumeSource('upload');
                  if (!uploadedResumeText) fileInputRef.current?.click();
                }}
                className={`flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all ${
                  resumeSource === 'upload'
                    ? 'border-zinc-900 bg-zinc-50'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  resumeSource === 'upload' ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500'
                }`}>
                  <Upload className="w-7 h-7" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-sm text-zinc-900">Upload Resume</p>
                  <p className="text-[10px] text-zinc-500 mt-1">
                    {uploadFileName ? uploadFileName : 'PDF, DOCX, or TXT'}
                  </p>
                </div>
                {resumeSource === 'upload' && uploadedResumeText && <CheckCircle className="w-5 h-5 text-zinc-900" />}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />

            {resumeSource === 'upload' && uploadedResumeText && (
              <div className="mt-4 p-3 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-zinc-900 shrink-0" />
                <span className="text-xs font-bold text-zinc-800">
                  {uploadFileName} loaded — {uploadedResumeText.split(/\s+/).length} words
                </span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="ml-auto text-[10px] font-bold text-zinc-500 underline hover:text-zinc-900"
                >
                  Change file
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleRunAnalysis}
            disabled={!role.trim() || (resumeSource === 'upload' && !uploadedResumeText.trim())}
            className="w-full py-4 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest hover:bg-black transition-all disabled:opacity-40 flex items-center justify-center gap-3"
          >
            <Shield className="w-5 h-5" />
            Run Deep ATS Analysis
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ═══════════════ STEP 2: LOADING ═══════════════ */}
      {step === STEP_LOADING && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-12 shadow-sm">
          <div className="flex flex-col items-center gap-8">
            <div className="relative">
              <div className="w-28 h-28 rounded-full bg-zinc-900 flex items-center justify-center shadow-lg">
                <Brain className="w-12 h-12 text-white" />
              </div>
              <div className="absolute -inset-4 border-4 border-zinc-200 rounded-full animate-spin" style={{ borderTopColor: 'black', animationDuration: '2s' }} />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-black tracking-tight text-zinc-900">Analyzing Resume</h3>
              <p className="text-sm text-zinc-500 font-medium">{loadingMessage}</p>
            </div>

            <div className="w-full max-w-md">
              <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-zinc-900 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ STEP 3: RESULTS (TABBED UI) ═══════════════ */}
      {step === STEP_RESULTS && aiAnalysis && (
        <div className="space-y-6 animate-in fade-in duration-500">
          
          {/* Main Content Area - White Container */}
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-zinc-200 bg-white overflow-x-auto scrollbar-hide">
              <TabButton id="overview" icon={BarChart3} label="Overview" />
              <TabButton id="deep_dive" icon={TextSearch} label="Deep Dive" />
              <TabButton id="keywords" icon={Key} label="Keywords" />
              <TabButton id="actions" icon={LayoutList} label="Action Plan" />
            </div>

            {/* Tab Contents */}
            <div className="p-5 md:p-8">
              
              {/* TAB: OVERVIEW */}
              {resultTab === 'overview' && (
                <div className="space-y-8 animate-in fade-in">
                  <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 text-center md:text-left">
                    <div className="relative shrink-0 mx-auto md:mx-0">
                      <svg className="w-28 h-28 md:w-36 md:h-36 transform -rotate-90">
                        <circle cx="50%" cy="50%" r="42%" strokeWidth="8" fill="transparent" className="stroke-zinc-100" />
                        <circle
                          cx="50%" cy="50%" r="42%"
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray={circumference}
                          strokeDashoffset={circumference * (1 - (aiAnalysis.overallScore || 0) / 100)}
                          strokeLinecap="round"
                          className="stroke-zinc-900 transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl md:text-4xl font-black text-zinc-900">{aiAnalysis.overallScore || 0}</span>
                        <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-zinc-400">ATS Score</span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 md:gap-3 mb-3">
                        <span className="px-3 py-1.5 text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-full bg-zinc-100 text-zinc-900 border border-zinc-200">
                          {aiAnalysis.verdict}
                        </span>
                        <span className="text-[11px] md:text-xs text-zinc-500">for <strong className="text-zinc-900">{role}</strong></span>
                      </div>
                      <p className="text-xs md:text-sm text-zinc-600 leading-relaxed">{aiAnalysis.summary}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-zinc-100">
                    <div>
                      <h3 className="font-black text-xs tracking-tight text-zinc-900 flex items-center gap-2 mb-3">
                        <CheckCircle className="w-4 h-4 text-zinc-400" /> Top Strengths
                      </h3>
                      <div className="space-y-2">
                        {aiAnalysis.strengths?.map((s, i) => (
                          <div key={i} className="flex gap-2 items-start">
                            <div className="w-1.5 h-1.5 rounded-full bg-zinc-800 mt-1.5 shrink-0" />
                            <p className="text-xs text-zinc-600">{s}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-black text-xs tracking-tight text-zinc-900 flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-4 h-4 text-zinc-400" /> Core Weaknesses
                      </h3>
                      <div className="space-y-2">
                        {aiAnalysis.weaknesses?.map((w, i) => (
                          <div key={i} className="flex gap-2 items-start">
                            <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 mt-1.5 shrink-0" />
                            <p className="text-xs text-zinc-600">{w}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {aiAnalysis.atsReadiness && (
                    <div className="bg-zinc-50 rounded-xl p-6 border border-zinc-200 mt-6">
                      <div className="flex items-center gap-3 mb-2">
                        <Shield className="w-4 h-4 text-zinc-900" />
                        <h3 className="font-black text-xs uppercase tracking-widest text-zinc-900">ATS Readiness Assessment</h3>
                      </div>
                      <p className="text-sm text-zinc-600 leading-relaxed">{aiAnalysis.atsReadiness}</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: DEEP DIVE */}
              {resultTab === 'deep_dive' && (
                <div className="space-y-8 animate-in fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-zinc-50 border border-zinc-200 p-5 rounded-xl">
                      <h4 className="font-black text-xs uppercase tracking-widest text-zinc-900 mb-3 border-b border-zinc-200 pb-2">Impact & Metrics</h4>
                      <ul className="space-y-3">
                        {aiAnalysis.detailedAnalysis?.impactAndMetrics?.map((item, i) => (
                          <li key={i} className="text-xs text-zinc-600 leading-relaxed list-disc ml-4">{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-zinc-50 border border-zinc-200 p-5 rounded-xl">
                      <h4 className="font-black text-xs uppercase tracking-widest text-zinc-900 mb-3 border-b border-zinc-200 pb-2">Action Verbs</h4>
                      <ul className="space-y-3">
                        {aiAnalysis.detailedAnalysis?.actionVerbs?.map((item, i) => (
                          <li key={i} className="text-xs text-zinc-600 leading-relaxed list-disc ml-4">{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-zinc-50 border border-zinc-200 p-5 rounded-xl">
                      <h4 className="font-black text-xs uppercase tracking-widest text-zinc-900 mb-3 border-b border-zinc-200 pb-2">Clarity & Tone</h4>
                      <ul className="space-y-3">
                        {aiAnalysis.detailedAnalysis?.clarityAndTone?.map((item, i) => (
                          <li key={i} className="text-xs text-zinc-600 leading-relaxed list-disc ml-4">{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-black text-sm tracking-tight text-zinc-900 flex items-center gap-2 mb-4">
                      <BarChart3 className="w-4 h-4 text-zinc-500" /> Structural Section Feedback
                    </h3>
                    <div className="space-y-3">
                      {aiAnalysis.sectionFeedback?.map((sf, i) => (
                        <div key={i} className="flex items-start gap-4 p-4 bg-white rounded-xl border border-zinc-200">
                          <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${sf.status === 'good' ? 'bg-zinc-900' : 'bg-zinc-400'}`} />
                          <div>
                            <p className="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-1">{sf.section}</p>
                            <p className="text-[13px] text-zinc-600 leading-relaxed">{sf.feedback}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: KEYWORDS */}
              {resultTab === 'keywords' && (
                <div className="space-y-8 animate-in fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Keywords Found</p>
                      <p className="text-3xl font-black text-zinc-900">{keywordDiagnostics?.matchCount}<span className="text-zinc-400 text-xl">/{keywordDiagnostics?.totalKeywords}</span></p>
                    </div>
                    <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Keyword Density</p>
                      <p className="text-3xl font-black text-zinc-900">{keywordDiagnostics?.density}%</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-black text-sm tracking-tight text-zinc-900 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-zinc-400" /> Matched Keywords
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {keywordDiagnostics?.matched?.map((m, i) => (
                        <span key={i} className="px-3 py-1.5 bg-zinc-100 border border-zinc-200 rounded-lg text-xs font-bold text-zinc-700">
                          {m.keyword}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-zinc-100">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-black text-sm tracking-tight text-zinc-900 flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-zinc-400" /> Missing Keywords
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {keywordDiagnostics?.missing?.map((m, i) => (
                        <span key={i} className="px-3 py-1.5 bg-white border border-zinc-300 rounded-lg text-xs font-bold text-zinc-500 line-through">
                          {m.keyword}
                        </span>
                      ))}
                    </div>
                    {keywordDiagnostics?.missing?.length === 0 && (
                      <p className="text-sm text-zinc-500 italic">No missing keywords! Great job.</p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: ACTION PLAN */}
              {resultTab === 'actions' && (
                <div className="space-y-6 animate-in fade-in">
                  <p className="text-sm text-zinc-500 mb-6">A prioritized checklist of modifications required to boost your ATS compatibility.</p>
                  
                  <div className="space-y-3">
                    {aiAnalysis.actionItems?.map((item, i) => (
                      <div key={i} className="flex gap-4 items-start bg-zinc-50 p-5 rounded-xl border border-zinc-200">
                        <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-white border border-zinc-200 text-zinc-800 rounded-lg shrink-0 mt-0.5">
                          {item.priority}
                        </span>
                        <div>
                          <p className="text-[13px] text-zinc-900 font-medium leading-relaxed mb-1">{item.action}</p>
                          {item.where && <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Target: {item.where}</p>}
                        </div>
                      </div>
                    ))}
                    {(!aiAnalysis.actionItems || aiAnalysis.actionItems.length === 0) && (
                      <p className="text-sm text-zinc-500 italic">No critical action items identified.</p>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* AI Auto-Fix (Clean Monochrome) */}
          <div className="bg-zinc-900 rounded-2xl p-5 md:p-8 text-white shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-zinc-400" />
                <h3 className="font-black text-lg tracking-tight">AI Auto-Fix Engine</h3>
              </div>
            </div>
            <p className="text-zinc-400 text-sm mb-6">Let Lexicon's AI automatically resolve the action plan, integrate missing keywords, and rewrite bullet points for maximum ATS impact.</p>

            {!autoFixResult ? (
              <button
                onClick={handleAutoFix}
                disabled={isAutoFixing}
                className="w-full py-4 rounded-xl bg-white text-black font-bold text-sm uppercase tracking-widest hover:bg-zinc-200 transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-3 shadow-lg"
              >
                {isAutoFixing ? (
                  <><Loader2 className="w-4 h-4 animate-spin text-zinc-500" /> Generating Improvements...</>
                ) : (
                  <><Sparkles className="w-4 h-4" /> Auto-Fix Resume Automatically</>
                )}
              </button>
            ) : (
              <div className="space-y-4">
                <div className="bg-zinc-800 rounded-xl p-4 border border-zinc-700">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span className="text-sm font-bold text-white">Improvements successfully generated!</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Your resume has been rewritten to match ATS criteria. Apply changes to instantly view them in the live preview.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={applyAutoFix}
                    className="flex-1 py-3 rounded-xl bg-white text-black font-bold text-sm uppercase tracking-widest hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 shadow-lg"
                  >
                    <CheckCircle className="w-4 h-4" /> Apply Changes
                  </button>
                  <button
                    onClick={() => setAutoFixResult(null)}
                    className="px-6 py-3 rounded-xl bg-transparent border border-zinc-600 text-zinc-300 font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ATSDiagnostics;
