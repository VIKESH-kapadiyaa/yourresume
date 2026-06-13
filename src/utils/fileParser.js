import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Set up PDF.js worker
// Use Vite's ?url suffix to obtain the asset URL for the worker file
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Extract text from a PDF file.
 */
async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const textParts = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(' ');
    textParts.push(pageText);
  }

  return textParts.join('\n\n');
}

/**
 * Extract text from a DOCX file.
 */
async function extractTextFromDOCX(file) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

/**
 * Extract text from a plain text file.
 */
async function extractTextFromTXT(file) {
  return await file.text();
}

/**
 * Parse any supported resume file and return extracted text.
 * Supports: .pdf, .docx, .doc, .txt
 */
export async function parseResumeFile(file) {
  if (!file) throw new Error('No file provided');

  const name = file.name.toLowerCase();
  const ext = name.split('.').pop();

  switch (ext) {
    case 'pdf':
      return await extractTextFromPDF(file);
    case 'docx':
    case 'doc':
      return await extractTextFromDOCX(file);
    case 'txt':
      return await extractTextFromTXT(file);
    default:
      throw new Error(`Unsupported file type: .${ext}. Please upload a PDF, DOCX, or TXT file.`);
  }
}

/**
 * Get supported file extensions as accept string for file input.
 */
export const SUPPORTED_FILE_TYPES = '.pdf,.docx,.txt'; // .doc removed – not supported by mammoth
