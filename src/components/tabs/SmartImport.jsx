import { useState, useRef } from 'react';
import { Upload, CheckCircle2, ShieldCheck, X, Sparkles, ArrowRight } from 'lucide-react';
import { parseResumeFile, extractImagesFromPDF, SUPPORTED_FILE_TYPES } from '../../utils/fileParser';
import { parseResumeLocally, isLowQualityParse } from '../../utils/localResumeParser';
import { parseLaTeX } from '../../utils/latexParser';
import { callAI } from '../../utils/aiClient';
import useResumeStore from '../../store/useResumeStore';
import useAdminStore from '../../store/useAdminStore';

const CACHE_KEY = 'lexicon_import_cache_v4';

const AI_EXTRACT_PROMPT = `You are an expert resume data extractor. 
Extract the data from the provided resume text into this EXACT JSON structure.
If a field is missing, use an empty string or empty array.
{
  "personalInfo": {
    "fullName": "", "role": "", "email": "", "phone": "", "location": "", "linkedin": "", "github": "", "website": ""
  },
  "summary": "",
  "experience": [
    { "id": "uuid", "role": "", "company": "", "location": "", "dates": "", "bullets": [""] }
  ],
  "education": [
    { "id": "uuid", "school": "", "degree": "", "year": "", "grade": "" }
  ],
  "projects": [
    { "id": "uuid", "name": "", "technologies": "", "link": "", "bullets": [""] }
  ],
  "skills": { "Languages": "Python, Java", "Frameworks": "React, Node" },
  "achievements": [""]
}
Return ONLY valid JSON. No markdown backticks.`;

async function hashText(text) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return String(text.length) + '_' + text.slice(0, 64);
}

function getCachedImport(hash) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return map[hash] || null;
  } catch {
    return null;
  }
}

function setCachedImport(hash, data) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const keys = Object.keys(map);
    if (keys.length >= 10) delete map[keys[0]];
    map[hash] = data;
    localStorage.setItem(CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

const SmartImport = ({ onComplete }) => {
  const [step, setStep] = useState('upload'); // upload -> parsing -> review
  const [extractedData, setExtractedData] = useState(null);
  const [rawResumeText, setRawResumeText] = useState('');
  const [rawHash, setRawHash] = useState('');
  const [parseSource, setParseSource] = useState('local'); // 'local' | 'cache' | 'ai' | 'latex'
  const [refining, setRefining] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const importParsedResume = useResumeStore((s) => s.importParsedResume);
  const maxUploadMB = useAdminStore((s) => s.config.upload.maxUploadMB);
  const recordEvent = useAdminStore((s) => s.recordEvent);

  const runAiExtraction = async (text, hash) => {
    const aiResponse = await callAI(text, AI_EXTRACT_PROMPT);
    const cleanJson = aiResponse.replace(/^```json\n?/i, '').replace(/^```\n?/i, '').replace(/```$/g, '').trim();
    const parsedData = JSON.parse(cleanJson);
    if (hash) setCachedImport(hash, parsedData);
    return parsedData;
  };

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setStep('parsing');
    setError('');

    try {
      const ext = selectedFile.name.toLowerCase().split('.').pop();
      const [rawText, extractedImages] = await Promise.all([
        parseResumeFile(selectedFile),
        ext === 'pdf' ? extractImagesFromPDF(selectedFile) : Promise.resolve({ photo: null, logo: null, images: [] }),
      ]);
      const extractedPhoto = extractedImages?.photo || '';
      const extractedLogo = extractedImages?.logo || '';
      setRawResumeText(rawText);

      const attachPhotoAndOrder = (obj, fallbackOrder) => ({
        ...obj,
        personalInfo: {
          ...obj.personalInfo,
          photo: obj.personalInfo?.photo || extractedPhoto || '',
          logo: obj.personalInfo?.logo || extractedLogo || '',
        },
        sectionOrder: obj.sectionOrder?.length ? obj.sectionOrder : fallbackOrder,
      });

      // 1. Direct offline LaTeX / JSON import
      if (ext === 'tex') {
        setExtractedData(attachPhotoAndOrder(parseLaTeX(rawText)));
        setParseSource('latex');
        setStep('review');
        return;
      }
      if (ext === 'json') {
        setExtractedData(attachPhotoAndOrder(JSON.parse(rawText)));
        setParseSource('local');
        setStep('review');
        return;
      }

      // 2. Check SHA-256 cache first (0 API calls)
      const hash = await hashText(rawText);
      setRawHash(hash);
      const cached = getCachedImport(hash);
      if (cached) {
        setExtractedData(attachPhotoAndOrder(cached));
        setParseSource('cache');
        setStep('review');
        return;
      }

      // 3. Run local coordinate-aware heuristic parser first (0 API calls)
      const localData = attachPhotoAndOrder(parseResumeLocally(rawText, extractedPhoto || ''));
      if (!isLowQualityParse(localData)) {
        setCachedImport(hash, localData);
        setExtractedData(localData);
        setParseSource('local');
        setStep('review');
        return;
      }

      // 4. Auto-fallback to AI only if local parse was sparse
      try {
        const aiData = await runAiExtraction(rawText, hash);
        setExtractedData(attachPhotoAndOrder(aiData, localData.sectionOrder));
        setParseSource('ai');
      } catch {
        setExtractedData(localData);
        setParseSource('local');
      }
      setStep('review');
    } catch (err) {
      setError(`Extraction failed: ${err.message}`);
      setStep('upload');
    } finally {
      e.target.value = '';
    }
  };

  const handleRefineWithAI = async () => {
    if (!rawResumeText || refining) return;
    setRefining(true);
    setError('');
    try {
      const aiData = await runAiExtraction(rawResumeText, rawHash);
      setExtractedData(aiData);
      setParseSource('ai');
    } catch (err) {
      setError(`AI refine failed: ${err.message}`);
    } finally {
      setRefining(false);
    }
  };

  const handleConfirm = () => {
    if (extractedData) {
      importParsedResume(extractedData);
      recordEvent('imports', `Imported resume (${parseSource})`);
      if (onComplete) onComplete();
    }
  };

  if (step === 'review' && extractedData) {
    const sourceBadge =
      parseSource === 'ai'
        ? 'AI Extracted'
        : parseSource === 'cache'
        ? 'Instant Cache (0 API calls)'
        : parseSource === 'latex'
        ? 'LaTeX Parsed (0 API calls)'
        : 'Local Parser (0 API calls)';

    return (
      <div className="animate-in slide-in-from-right-4 duration-500">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 md:mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-black text-[#1A1C1E] tracking-tight">Extraction Successful</h3>
              <p className="text-[10px] md:text-xs text-[#5A6068] font-bold uppercase tracking-widest mt-0.5">
                {sourceBadge}
              </p>
            </div>
          </div>

          {parseSource !== 'ai' && rawResumeText && (
            <button
              type="button"
              onClick={handleRefineWithAI}
              disabled={refining}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EEF3F4] hover:bg-[#DCE6E8] text-[#1A1C1E] text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#58828B]" />
              {refining ? 'Refining with AI...' : 'Refine with AI'}
            </button>
          )}
        </div>

        <div className="bg-[#F4F6F7] rounded-[1.5rem] border border-[#E8ECEF] p-4 md:p-6 mb-6 md:mb-8 space-y-4 max-h-[50vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3.5 md:p-4 rounded-2xl border border-[#E8ECEF] shadow-xs">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#58828B] block mb-1">Personal Info</span>
              <p className="text-sm font-bold text-[#1A1C1E]">{extractedData.personalInfo?.fullName || 'Not found'}</p>
              <p className="text-[11px] text-[#5A6068]">{extractedData.personalInfo?.email}</p>
            </div>
            <div className="bg-white p-3.5 md:p-4 rounded-2xl border border-[#E8ECEF] shadow-xs">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#58828B] block mb-1">Experience &amp; Education</span>
              <p className="text-sm font-bold text-[#1A1C1E]">
                {extractedData.experience?.length || 0} Roles • {extractedData.education?.length || 0} Education
              </p>
              {extractedData.experience?.[0] && (
                <p className="text-[11px] text-[#5A6068] truncate">
                  Latest: {extractedData.experience[0].company || extractedData.experience[0].role}
                </p>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl p-3">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
          <button
            onClick={() => {
              setStep('upload');
              setError('');
            }}
            className="w-full sm:w-auto px-5 md:px-6 py-3 bg-[#F4F6F7] hover:bg-[#E8ECEF] text-[#1A1C1E] rounded-full font-bold text-xs md:text-sm transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 md:px-8 py-3 bg-[#1A1C1E] hover:bg-[#58828B] text-white rounded-full font-bold text-xs md:text-sm shadow-sm transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Looks Good, Import Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-[#CBD2D6] rounded-[1.75rem] bg-[#F4F6F7]/60 p-8 md:p-16 text-center cursor-pointer hover:border-[#58828B] hover:bg-[#EEF3F4]/70 transition-all duration-300 group"
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={SUPPORTED_FILE_TYPES}
          onChange={handleFileUpload}
          disabled={step === 'parsing'}
        />

        {step === 'parsing' ? (
          <div className="flex flex-col items-center animate-in fade-in">
            <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-[#EEF3F4] border-t-[#58828B] rounded-full animate-spin mb-4 md:mb-6" />
            <h3 className="font-display-tight text-2xl uppercase text-[#1A1C1E] mb-2">Extracting Resume...</h3>
            <p className="text-xs md:text-sm text-[#5A6068] max-w-sm">
              Parsing document structure locally first to keep your data fast and private.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-[#FBF2F4] rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-300">
              <Upload className="w-8 h-8 md:w-9 md:h-9 text-[#D58577] group-hover:text-[#58828B] transition-colors" />
            </div>
            <h3 className="font-display-tight text-2xl md:text-3xl uppercase text-[#1A1C1E] mb-2">Upload your resume</h3>
            <p className="text-xs md:text-sm text-[#5A6068] mb-6 max-w-sm">
              PDF, DOCX, TXT, TEX, or JSON (max {maxUploadMB} MB). Parsed locally first with optional AI refinement.
            </p>
            <span className="text-[11px] font-bold uppercase tracking-widest text-white bg-[#1A1C1E] group-hover:bg-[#58828B] px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-all">
              Select File <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-4 flex items-start gap-3">
          <X className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <div className="mt-6 md:mt-8 flex items-center justify-center gap-2 text-zinc-400">
        <ShieldCheck className="w-4 h-4 md:w-5 md:h-5" />
        <p className="text-[10px] md:text-xs">Parsed locally in your browser with optional AI enhancement.</p>
      </div>
    </div>
  );
};

export default SmartImport;
