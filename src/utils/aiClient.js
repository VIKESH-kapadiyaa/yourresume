import { apiKey } from '../constants';

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

/**
 * Call the Gemini API with a prompt and system instruction.
 */
export async function callAI(prompt, systemInstruction = '') {
  if (!apiKey) {
    throw new Error('API key is not configured. Please add your Gemini API key in src/constants/index.js');
  }
  
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
  };
  
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }
  
  const response = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  
  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API Error: ${response.status} — ${err}`);
  }
  
  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!text) {
    throw new Error('No response generated from AI.');
  }
  
  return text;
}
