import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle2, ShieldCheck, X, Sparkles, ArrowRight } from 'lucide-react';
import { parseResumeFile, SUPPORTED_FILE_TYPES } from '../../utils/fileParser';
import { callAI } from '../../utils/aiClient';
import useResumeStore from '../../store/useResumeStore';

const SmartImport = ({ onComplete }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('upload'); // upload -> parsing -> review
  const [extractedData, setExtractedData] = useState(null);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef(null);
  const setResumeData = useResumeStore(s => s.setResumeData);

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    
    setFile(selectedFile);
    setStep('parsing');
    setError('');

    try {
      // 1. Extract raw text from file
      const rawText = await parseResumeFile(selectedFile);
      
      // 2. Send to AI for JSON structuring
      const systemPrompt = `You are an expert resume data extractor. 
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
    { "id": "uuid", "school": "", "degree": "", "dates": "", "grade": "" }
  ],
  "projects": [
    { "id": "uuid", "name": "", "technologies": "", "link": "", "bullets": [""] }
  ],
  "skills": { "Languages": "Python, Java", "Frameworks": "React, Node" },
  "achievements": [""]
}
Return ONLY valid JSON. No markdown backticks.`;

      const aiResponse = await callAI(rawText, systemPrompt);
      const cleanJson = aiResponse.replace(/^```json\n/i, '').replace(/^```\n/i, '').replace(/```$/g, '').trim();
      
      const parsedData = JSON.parse(cleanJson);
      setExtractedData(parsedData);
      setStep('review');
      
    } catch (err) {
      setError(`Extraction failed: ${err.message}`);
      setStep('upload');
      setFile(null);
    }
  };

  const handleConfirm = () => {
    if (extractedData) {
      setResumeData(extractedData);
      if (onComplete) onComplete();
    }
  };

  if (step === 'review' && extractedData) {
    return (
      <div className="animate-in slide-in-from-right-4 duration-500">
        <div className="flex items-center gap-3 mb-6 md:mb-8">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-lg md:text-xl font-black text-zinc-900 tracking-tight">Extraction Successful</h3>
            <p className="text-[10px] md:text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Please review the imported data</p>
          </div>
        </div>

        <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-4 md:p-6 mb-6 md:mb-8 space-y-6 max-h-[50vh] overflow-y-auto">
          {/* Preview grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 md:p-4 rounded-xl border border-zinc-100 shadow-sm">
              <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Personal Info</span>
              <p className="text-sm font-bold text-zinc-900">{extractedData.personalInfo?.fullName || 'Not found'}</p>
              <p className="text-[11px] text-zinc-500">{extractedData.personalInfo?.email}</p>
            </div>
            <div className="bg-white p-3 md:p-4 rounded-xl border border-zinc-100 shadow-sm">
              <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Experience</span>
              <p className="text-sm font-bold text-zinc-900">{extractedData.experience?.length || 0} Roles Found</p>
              {extractedData.experience?.[0] && (
                <p className="text-[11px] text-zinc-500 truncate">Latest: {extractedData.experience[0].company}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
          <button 
            onClick={() => { setStep('upload'); setFile(null); }}
            className="w-full sm:w-auto px-5 md:px-6 py-3 bg-white border border-zinc-200 text-zinc-600 rounded-xl font-bold text-xs md:text-sm transition-all hover:bg-zinc-50"
          >
            Cancel
          </button>
          <button 
            onClick={handleConfirm}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 md:px-8 py-3 bg-zinc-900 text-white rounded-xl font-bold text-xs md:text-sm shadow-lg hover:bg-black transition-all"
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
        className="border-2 border-dashed border-zinc-300 rounded-[2rem] p-8 md:p-16 text-center cursor-pointer hover:border-zinc-900 hover:bg-zinc-50 transition-all duration-300 group"
      >
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          accept={SUPPORTED_FILE_TYPES}
          onChange={handleFileUpload}
          disabled={loading}
        />
        
        {step === 'parsing' ? (
          <div className="flex flex-col items-center animate-in fade-in">
            <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin mb-4 md:mb-6" />
            <h3 className="text-lg md:text-xl font-black text-zinc-900 mb-2">Lexicon AI is extracting...</h3>
            <p className="text-xs md:text-sm text-zinc-500 max-w-sm">Parsing document structure and classifying information using natural language processing.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-zinc-100 rounded-full flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-300">
              <Upload className="w-8 h-8 md:w-10 md:h-10 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
            </div>
            <h3 className="text-lg md:text-xl font-black text-zinc-900 mb-2">Upload your resume</h3>
            <p className="text-xs md:text-sm text-zinc-500 mb-6 max-w-sm">
              PDF, DOCX, or TXT. We'll automatically extract your details and populate the editor.
            </p>
            <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-zinc-900 bg-white border border-zinc-200 shadow-sm px-4 md:px-5 py-2 md:py-2.5 rounded-full flex items-center gap-2 group-hover:shadow-md transition-all">
              Select File <ArrowRight className="w-3 h-3 md:w-3.5 md:h-3.5" />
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
        <p className="text-[10px] md:text-xs">Your file is processed entirely in your browser and never stored.</p>
      </div>
    </div>
  );
};

export default SmartImport;
