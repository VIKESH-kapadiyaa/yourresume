import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import useAdminStore from '../store/useAdminStore';

// Set up PDF.js worker
// Use Vite's ?url suffix to obtain the asset URL for the worker file
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Extract text from a PDF file while preserving line breaks using Y/X coordinates.
 */
async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const textParts = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    // Group items by Y coordinate (within 3pt tolerance) to reconstruct lines
    const rows = [];
    for (const item of content.items) {
      const str = item.str;
      if (!str || !str.trim()) continue;
      const x = item.transform?.[4] ?? 0;
      const y = item.transform?.[5] ?? 0;

      let row = rows.find((r) => Math.abs(r.y - y) <= 4.5);
      if (!row) {
        row = { y, items: [] };
        rows.push(row);
      }
      row.items.push({ x, str });
    }

    rows.sort((a, b) => b.y - a.y);
    const pageLines = rows.map((row) => {
      row.items.sort((a, b) => a.x - b.x);
      return row.items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim();
    });

    textParts.push(pageLines.filter(Boolean).join('\n'));
  }

  return textParts.join('\n\n');
}

function renderPdfImgToDataUrl(img) {
  const canvas = document.createElement('canvas');
  const maxDim = 240;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  if (img.bitmap) {
    ctx.drawImage(img.bitmap, 0, 0, canvas.width, canvas.height);
  } else if (img.data) {
    const tmp = document.createElement('canvas');
    tmp.width = img.width;
    tmp.height = img.height;
    const tCtx = tmp.getContext('2d');
    const imgData = tCtx.createImageData(img.width, img.height);
    const src = img.data;
    const dst = imgData.data;
    if (src.length === img.width * img.height * 4) {
      dst.set(src);
    } else if (src.length === img.width * img.height * 3) {
      for (let p = 0, q = 0; p < src.length; p += 3, q += 4) {
        dst[q] = src[p];
        dst[q + 1] = src[p + 1];
        dst[q + 2] = src[p + 2];
        dst[q + 3] = 255;
      }
    } else {
      return null;
    }
    tCtx.putImageData(imgData, 0, 0);
    ctx.drawImage(tmp, 0, 0, canvas.width, canvas.height);
  } else {
    return null;
  }

  return canvas.toDataURL('image/png');
}

/**
 * Extract all suitable embedded images (e.g. profile photo + university/company logo)
 * from page 1 of a PDF as data URLs.
 */
export async function extractImagesFromPDF(file) {
  try {
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
      return { photo: null, logo: null, images: [] };
    }
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    if (pdf.numPages < 1) return { photo: null, logo: null, images: [] };

    const page = await pdf.getPage(1);
    const opList = await page.getOperatorList();
    const candidates = [];

    for (let i = 0; i < opList.fnArray.length; i++) {
      if (opList.fnArray[i] === pdfjsLib.OPS.paintImageXObject) {
        const imgName = opList.argsArray[i]?.[0];
        if (!imgName) continue;
        try {
          const img = await new Promise((resolve) => {
            const timeout = setTimeout(() => resolve(null), 800);
            page.objs.get(imgName, (obj) => {
              clearTimeout(timeout);
              resolve(obj);
            });
          });
          if (!img || !img.width || !img.height) continue;
          const ratio = img.width / img.height;
          if (img.width >= 40 && img.height >= 40 && ratio >= 0.45 && ratio <= 2.2) {
            const dataUrl = renderPdfImgToDataUrl(img);
            if (dataUrl) candidates.push(dataUrl);
          }
        } catch {
          // Ignore unreadable image object
        }
      }
    }

    if (candidates.length === 0) return { photo: null, logo: null, images: [] };
    if (candidates.length === 1) return { photo: candidates[0], logo: null, images: candidates };
    return {
      photo: candidates[candidates.length - 1],
      logo: candidates[0],
      images: candidates.slice(0, 4),
    };
  } catch {
    return { photo: null, logo: null, images: [] };
  }
}

/**
 * Extract the primary embedded photo from page 1 of a PDF as a data URL.
 */
export async function extractPhotoFromPDF(file) {
  const res = await extractImagesFromPDF(file);
  return res.photo;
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

export const MAX_RESUME_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

/**
 * Parse any supported resume file and return extracted text.
 * Supports: .pdf, .docx, .doc, .txt
 */
export async function parseResumeFile(file) {
  if (!file) throw new Error('No file provided');

  const uploadConfig = useAdminStore.getState().config.upload;
  const maxBytes = (uploadConfig?.maxUploadMB || 5) * 1024 * 1024;
  const allowedExts = uploadConfig?.allowedExtensions || ['pdf', 'docx', 'txt'];

  if (file.size > maxBytes) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(`File is too large (${sizeMB} MB). Maximum allowed resume size is ${uploadConfig?.maxUploadMB || 5} MB.`);
  }

  const name = file.name.toLowerCase();
  const ext = name.split('.').pop();

  if (!allowedExts.includes(ext) && !(ext === 'doc' && allowedExts.includes('docx')) && ext !== 'tex' && ext !== 'json') {
    throw new Error(`File type .${ext} is currently disabled by administrator.`);
  }

  switch (ext) {
    case 'pdf':
      return await extractTextFromPDF(file);
    case 'docx':
    case 'doc':
      return await extractTextFromDOCX(file);
    case 'txt':
    case 'tex':
    case 'json':
      return await extractTextFromTXT(file);
    default:
      throw new Error(`Unsupported file type: .${ext}. Please upload a PDF, DOCX, TXT, TEX, or JSON file.`);
  }
}

/**
 * Get supported file extensions as accept string for file input.
 */
export const SUPPORTED_FILE_TYPES = '.pdf,.docx,.txt,.tex,.json';
