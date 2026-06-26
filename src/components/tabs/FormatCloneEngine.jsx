import React, { useState, useRef } from 'react';
import { Sparkles, Copy, Download, Upload, FileText, X } from 'lucide-react';
import { callAI } from '../../utils/aiClient';
import { downloadDOCX } from '../../utils/exportDocx';
import { parseResumeFile, SUPPORTED_FILE_TYPES } from '../../utils/fileParser';
import useResumeStore from '../../store/useResumeStore';

const FormatCloneEngine = () => {
  const [contentResume, setContentResume] = useState('');
  const [formatResume, setFormatResume] = useState('');
  const [formatFileName, setFormatFileName] = useState('');
  const [styleOptions, setStyleOptions] = useState({
    sectionOrder: true,
    bulletStyle: true,
    tone: true,
    headings: true,
  });
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [error, setError] = useState('');
  const formatFileRef = useRef(null);

  const resumeData = useResumeStore(s => s.resumeData);

  const styleLabels = {
    sectionOrder: 'Copy section order',
    bulletStyle: 'Copy bullet style & length',
    tone: 'Copy tone & vocabulary',
    headings: 'Copy heading names',
  };

  async function handleFormatFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileLoading(true);
    setFormatFileName(file.name);
    setError('');

    try {
      const text = await parseResumeFile(file);
      setFormatResume(text);
    } catch (err) {
      setError(`File parsing error: ${err.message}`);
      setFormatFileName('');
    } finally {
      setFileLoading(false);
    }
  }

  function clearFormatFile() {
    setFormatResume('');
    setFormatFileName('');
    if (formatFileRef.current) formatFileRef.current.value = '';
  }

  async function cloneFormat() {
    if (!contentResume || !formatResume) return;
    setLoading(true);
    setOutput('');
    setError('');

    const activeOptions = Object.entries(styleOptions)
      .filter(([, v]) => v)
      .map(([k]) => styleLabels[k])
      .join(', ');

    const prompt = `You are an expert resume formatter. I will give you two resumes:

CONTENT RESUME (use this person's information, experience, education, skills):
---
${contentResume}
---

FORMAT REFERENCE RESUME (copy this resume's structure, layout, and style):
---
${formatResume}
---

STYLE OPTIONS TO CLONE: ${activeOptions}

YOUR TASK:
Rebuild the Content Resume using the exact formatting structure of the Format Reference Resume.
- Use ALL content/information from the Content Resume
- Use the FORMAT, STRUCTURE, SECTION ORDER, HEADING STYLE, BULLET FORMAT, and TONE from the Format Reference Resume
- Do NOT mix content from the format reference
- Output a clean, ready-to-use resume text

Output ONLY the final formatted resume text, nothing else.`;

    try {
      const result = await callAI(prompt, 'You are a world-class resume formatting expert. You specialize in rebuilding resumes to match specific formatting templates while preserving all original content.');
      setOutput(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard() {
    if (output) navigator.clipboard.writeText(output);
  }

  function handleDownloadDOCX() {
    const data = {
      ...resumeData,
      personalInfo: { ...resumeData.personalInfo },
      summary: output,
      experience: [],
      education: [],
      skills: {},
    };
    downloadDOCX(data);
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-200/50 bg-white p-5 md:p-8 shadow-sm">
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center gap-3 mb-2 relative">
        <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-200 shrink-0">
          <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-white" />
        </div>
        <h2 className="text-lg md:text-xl font-black tracking-tight">Format Clone Engine</h2>
        <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[9px] md:text-[10px] font-black px-2 py-0.5 md:px-2.5 md:py-1 rounded-full uppercase tracking-widest shadow-sm hidden sm:inline-block">New</span>
      </div>
      <p className="text-xs md:text-sm text-zinc-500 mb-6 md:mb-8 ml-0 sm:ml-[52px]">
        Paste your content resume, then either <strong>upload</strong> or <strong>paste</strong> a format reference.
        AI rebuilds your content in the exact structure and style of the reference.
      </p>

      {/* Two input areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {/* Content Resume - textarea */}
        <div>
          <label className="text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-zinc-400 ml-1 mb-1 block">
            Your Content Resume
          </label>
          <p className="text-[10px] md:text-[11px] text-zinc-400 mb-2 ml-1">Paste the resume whose <span className="font-bold text-zinc-600">INFO</span> you want</p>
          <textarea
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-50 hover:border-zinc-300 h-40 md:h-56 resize-none font-mono text-zinc-600 leading-relaxed"
            placeholder="Paste the resume content here..."
            value={contentResume}
            onChange={e => setContentResume(e.target.value)}
          />
          <div className="text-right mt-1">
            <span className="text-[9px] md:text-[10px] text-zinc-300 font-mono">{contentResume.length} chars</span>
          </div>
        </div>

        {/* Format Reference - upload OR paste */}
        <div>
          <label className="text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-zinc-400 ml-1 mb-1 block">
            Format Reference Resume
          </label>
          <p className="text-[10px] md:text-[11px] text-zinc-400 mb-2 ml-1">
            <span className="font-bold text-zinc-600">Upload a file</span> or paste the resume whose FORMAT you want to copy
          </p>

          {/* Upload button area */}
          {!formatFileName && (
            <div
              onClick={() => formatFileRef.current?.click()}
              className="border-2 border-dashed border-zinc-300 rounded-xl p-3 md:p-4 text-center cursor-pointer hover:border-amber-400 hover:bg-amber-50/30 transition-all mb-3"
            >
              <input
                ref={formatFileRef}
                type="file"
                accept={SUPPORTED_FILE_TYPES}
                onChange={handleFormatFileUpload}
                className="hidden"
              />
              {fileLoading ? (
                <div className="flex items-center justify-center gap-2 py-2">
                  <div className="w-4 h-4 border-2 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
                  <span className="text-xs text-zinc-500">Extracting text...</span>
                </div>
              ) : (
                <>
                  <Upload className="w-4 h-4 md:w-5 md:h-5 text-zinc-400 mx-auto mb-1" />
                  <span className="text-[10px] md:text-xs font-bold text-zinc-400">Upload PDF, DOCX, or TXT</span>
                </>
              )}
            </div>
          )}

          {/* File uploaded indicator */}
          {formatFileName && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 md:px-4 md:py-2.5 mb-3">
              <FileText className="w-3.5 h-3.5 md:w-4 md:h-4 text-amber-500 shrink-0" />
              <span className="text-[10px] md:text-xs font-bold text-amber-700 truncate flex-1">{formatFileName}</span>
              <button onClick={clearFormatFile} className="p-1 text-amber-400 hover:text-amber-600 transition-colors">
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Textarea for paste (always visible for editing) */}
          <textarea
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm transition-all outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-50 hover:border-zinc-300 resize-none font-mono text-zinc-600 leading-relaxed"
            style={{ height: formatFileName ? '100px' : '140px' }}
            placeholder={formatFileName ? 'Extracted text from file (you can edit)...' : 'Or paste the format reference resume here...'}
            value={formatResume}
            onChange={e => setFormatResume(e.target.value)}
          />
          <div className="text-right mt-1">
            <span className="text-[9px] md:text-[10px] text-zinc-300 font-mono">{formatResume.length} chars</span>
          </div>
        </div>
      </div>

      {/* Style options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-3 mb-6 p-4 md:p-5 bg-zinc-50 rounded-xl border border-zinc-100">
        <label className="text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-zinc-400 sm:col-span-2 mb-1">
          Style Options to Clone
        </label>
        {Object.entries(styleOptions).map(([key, val]) => (
          <label key={key} className="flex items-center gap-2.5 text-xs md:text-sm text-zinc-600 cursor-pointer hover:text-zinc-900 transition-colors py-1">
            <input
              type="checkbox"
              checked={val}
              onChange={e => setStyleOptions(prev => ({ ...prev, [key]: e.target.checked }))}
              className="w-3.5 h-3.5 md:w-4 md:h-4 rounded border-zinc-300 text-amber-500 focus:ring-amber-400 accent-amber-500"
            />
            {styleLabels[key]}
          </label>
        ))}
      </div>

      {/* Clone button */}
      <button
        onClick={cloneFormat}
        disabled={loading || !contentResume || !formatResume}
        className="w-full py-3.5 md:py-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black text-xs md:text-sm uppercase tracking-widest shadow-lg shadow-amber-200/50 hover:shadow-amber-300/60 hover:brightness-105 transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none mb-6 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Cloning Format...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Clone Format & Generate Resume
          </>
        )}
      </button>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-sm text-red-600">{error}</div>
      )}

      {/* Output */}
      {(output || loading) && (
        <div className="bg-zinc-50 border border-amber-400/30 border-l-4 border-l-amber-400 rounded-xl p-4 md:p-6 relative overflow-hidden">
          <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-amber-400/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
            <span className="text-[9px] md:text-[10px] font-black text-amber-500 tracking-[0.2em] uppercase">Generated Resume</span>
            {output && (
              <div className="flex gap-2 w-full sm:w-auto">
                <button onClick={copyToClipboard} className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 bg-white border border-zinc-200 px-3 py-1.5 rounded-lg transition-all hover:shadow-sm">
                  <Copy className="w-3 h-3" /> Copy
                </button>
                <button onClick={handleDownloadDOCX} className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-zinc-900 px-3 py-1.5 rounded-lg transition-all hover:bg-black">
                  <Download className="w-3 h-3" /> DOCX
                </button>
              </div>
            )}
          </div>
          {loading ? (
            <div className="flex items-center gap-2 py-8 justify-center">
              <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          ) : (
            <pre className="text-[11px] md:text-sm text-zinc-700 whitespace-pre-wrap font-mono leading-relaxed max-h-96 overflow-y-auto">{output}</pre>
          )}
        </div>
      )}
    </div>
  );
};

export default FormatCloneEngine;
