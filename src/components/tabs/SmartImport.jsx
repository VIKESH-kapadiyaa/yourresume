import React, { useState, useRef } from 'react';
import { Upload, FileText, Sparkles, ArrowRight, CheckCircle, AlertCircle, X, Loader2 } from 'lucide-react';
import { parseResumeFile, SUPPORTED_FILE_TYPES } from '../../utils/fileParser';
import { callAI } from '../../utils/aiClient';
import useResumeStore from '../../store/useResumeStore';

// Helper to safely extract a JSON object from AI text output
function extractJSON(text) {
  const firstBrace = text.indexOf('{');
  if (firstBrace === -1) throw new Error('AI did not return JSON object.');
  let depth = 0;
  for (let i = firstBrace; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}') depth--;
    if (depth === 0) {
      const jsonStr = text.slice(firstBrace, i + 1);
      try {
        return JSON.parse(jsonStr);
      } catch (e) {
        throw new Error('Failed to parse AI JSON response.');
      }
    }
  }
  throw new Error('Unbalanced JSON braces in AI response.');
}


const IMPORT_PROMPT = `You are a resume parser. I will give you the raw text extracted from a resume document. Parse it into a structured JSON object with EXACTLY this format:

{
  "personalInfo": {
    "fullName": "",
    "role": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "github": "",
    "website": ""
  },
  "summary": "",
  "education": [
    {
      "year": "2020 - 2024",
      "degree": "B.Tech Computer Science",
      "school": "University Name",
      "grade": "9.0 / 10"
    }
  ],
  "experience": [
    {
      "company": "Company Name",
      "role": "Role Title",
      "dates": "Jan 2023 - Present",
      "bullets": ["Achievement 1", "Achievement 2"]
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "technologies": "React, Node.js, Python",
      "link": "",
      "bullets": ["Description 1", "Description 2"]
    }
  ],
  "skills": {
    "Languages": "Python, JavaScript, C++",
    "Frameworks": "React, Node.js",
    "Tools": "Git, Docker"
  },
  "achievements": ["Achievement 1", "Achievement 2"]
}

RULES:
- Extract ALL information from the resume text
- If a field is not found, use empty string ""
- For skills, try to categorize them (Languages, Frameworks, Databases, Tools, AI/ML, etc.)
- Keep bullet points as-is, don't modify the content
- Output ONLY valid JSON, no explanation or markdown

Here is the resume text:
`;

const SmartImport = ({ onComplete }) => {
  const [step, setStep] = useState('upload'); // 'upload' | 'parsing' | 'review' | 'done'
  const [extractedText, setExtractedText] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  const importParsedResume = useResumeStore(s => s.importParsedResume);

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError('');
    setLoading(true);
    setStep('parsing');

    try {
      // Step 1: Extract text from file
      const text = await parseResumeFile(file);
      setExtractedText(text);

      if (!text || text.trim().length < 50) {
        throw new Error('Could not extract enough text from the file. Try pasting the content manually.');
      }

      // Step 2: Send to AI for parsing
      const result = await callAI(
        IMPORT_PROMPT + text,
        'You are a precise resume parser. Output ONLY valid JSON. No markdown, no explanation.'
      );

      // Step 3: Parse JSON from AI response using a safe extractor
      const parsed = extractJSON(result);
      setParsedData(parsed);
      setStep('review');
    } catch (err) {
      setError(err.message);
      // Reset UI state to allow re‑upload of the same file
      setExtractedText('');
      if (fileRef.current) fileRef.current.value = '';
      setStep('upload');
    } finally {
      setLoading(false);
    }
  }

  async function handlePasteAndParse(text) {
    if (!text || text.trim().length < 50) {
      setError('Please paste more content (at least 50 characters).');
      return;
    }

    setExtractedText(text);
    setError('');
    setLoading(true);
    setStep('parsing');

    try {
      // Step 2: Send to AI for parsing
      const result = await callAI(
        IMPORT_PROMPT + text,
        'You are a precise resume parser. Output ONLY valid JSON. No markdown, no explanation.'
      );

      const parsed = extractJSON(result);
      setParsedData(parsed);
      setStep('review');
    } catch (err) {
      setError(err.message);
      // Reset UI state for paste mode as well
      setExtractedText('');
      setStep('upload');
    } finally {
      setLoading(false);
    }
  }

  function handleConfirmImport() {
    if (parsedData) {
      importParsedResume(parsedData);
      setStep('done');
      setTimeout(() => {
        onComplete?.();
      }, 1500);
    }
  }

  // ──────── UPLOAD STEP ────────
  if (step === 'upload') {
    return (
      <div className="space-y-6">
        {/* Upload Area */}
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-zinc-300 rounded-2xl p-12 text-center cursor-pointer hover:border-zinc-400 hover:bg-zinc-50/50 transition-all group"
        >
          <input
            ref={fileRef}
            type="file"
            accept={SUPPORTED_FILE_TYPES}
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="w-16 h-16 rounded-2xl bg-zinc-100 flex items-center justify-center mx-auto mb-4 group-hover:bg-zinc-200 transition-colors">
            <Upload className="w-8 h-8 text-zinc-400 group-hover:text-zinc-600 transition-colors" />
          </div>
          <h3 className="font-black text-lg tracking-tight mb-2">Upload Your Old Resume</h3>
          <p className="text-sm text-zinc-400 mb-4">
            Drop a PDF, DOCX, or TXT file — AI will extract all your details
          </p>
          <div className="flex justify-center gap-2">
            {['PDF', 'DOCX', 'TXT'].map(ext => (
              <span key={ext} className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 bg-zinc-100 px-2.5 py-1 rounded-full">
                {ext}
              </span>
            ))}
          </div>
        </div>

        {/* Or paste manually */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#f8f9fa] px-4 text-[10px] font-bold text-zinc-300 uppercase tracking-widest">Or paste resume text</span>
          </div>
        </div>

        <div>
          <textarea
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-100 hover:border-zinc-300 h-40 resize-none font-mono text-zinc-600 leading-relaxed"
            placeholder="Paste your full resume text here..."
            value={extractedText}
            onChange={e => setExtractedText(e.target.value)}
          />
          <button
            onClick={() => handlePasteAndParse(extractedText)}
            disabled={!extractedText.trim() || loading}
            className="mt-3 w-full py-3 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg shadow-zinc-200 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Parse with AI
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            {error}
          </div>
        )}
      </div>
    );
  }

  // ──────── PARSING STEP ────────
  if (step === 'parsing') {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
        <h3 className="font-black text-xl tracking-tight mb-2">Parsing Your Resume</h3>
        <p className="text-sm text-zinc-400 text-center max-w-md">
          {fileName ? `Reading "${fileName}"...` : 'Processing your resume text...'}{' '}
          AI is extracting your education, experience, projects, skills, and achievements.
        </p>
        <div className="flex gap-1 mt-6">
          <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    );
  }

  // ──────── REVIEW STEP ────────
  if (step === 'review' && parsedData) {
    const sections = [
      { label: 'Name', value: parsedData.personalInfo?.fullName, icon: '👤' },
      { label: 'Role', value: parsedData.personalInfo?.role, icon: '💼' },
      { label: 'Email', value: parsedData.personalInfo?.email, icon: '📧' },
      { label: 'Location', value: parsedData.personalInfo?.location, icon: '📍' },
      { label: 'Education', value: `${parsedData.education?.length || 0} entries`, icon: '🎓' },
      { label: 'Experience', value: `${parsedData.experience?.length || 0} roles`, icon: '🏢' },
      { label: 'Projects', value: `${parsedData.projects?.length || 0} projects`, icon: '🚀' },
      { label: 'Skill Categories', value: `${Object.keys(parsedData.skills || {}).length} categories`, icon: '⚡' },
      { label: 'Achievements', value: `${parsedData.achievements?.length || 0} items`, icon: '🏆' },
    ];

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <h3 className="font-black text-lg tracking-tight">Resume Parsed Successfully</h3>
            <p className="text-[11px] text-zinc-400">Review what was extracted, then import to the editor</p>
          </div>
        </div>

        {/* Extracted data preview */}
        <div className="grid grid-cols-2 gap-3">
          {sections.map((s) => (
            <div key={s.label} className="bg-zinc-50 rounded-xl p-4 flex items-center gap-3">
              <span className="text-lg">{s.icon}</span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{s.label}</p>
                <p className="text-sm font-bold text-zinc-700 truncate">{s.value || '—'}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Experience Preview */}
        {parsedData.experience?.length > 0 && (
          <div className="bg-zinc-50 rounded-xl p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3">Experience Preview</p>
            {parsedData.experience.slice(0, 3).map((exp, i) => (
              <div key={i} className="mb-3 last:mb-0">
                <span className="text-sm font-bold">{exp.role}</span>
                <span className="text-sm text-zinc-400"> at {exp.company}</span>
                <span className="text-xs text-zinc-300 ml-2">{exp.dates}</span>
                <p className="text-xs text-zinc-500 mt-1 truncate">{exp.bullets?.[0]}</p>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => { setStep('upload'); setParsedData(null); }}
            className="flex-1 py-3 rounded-xl bg-zinc-100 text-zinc-700 font-bold text-sm uppercase tracking-widest hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
          >
            <X className="w-4 h-4" /> Re-upload
          </button>
          <button
            onClick={handleConfirmImport}
            className="flex-1 py-3 rounded-xl bg-zinc-900 text-white font-bold text-sm uppercase tracking-widest shadow-lg shadow-zinc-200 hover:bg-black transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <ArrowRight className="w-4 h-4" /> Import to Editor
          </button>
        </div>
      </div>
    );
  }

  // ──────── DONE STEP ────────
  if (step === 'done') {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mb-6">
          <CheckCircle className="w-8 h-8 text-emerald-500" />
        </div>
        <h3 className="font-black text-xl tracking-tight mb-2">Import Complete!</h3>
        <p className="text-sm text-zinc-400">Redirecting you to the editor to review and refine...</p>
      </div>
    );
  }

  return null;
};

export default SmartImport;
