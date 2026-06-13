// src/utils/aiClient.js
// Central AI client – tries Groq first (browser-friendly), then Gemini fallback.
// NVIDIA's API blocks browser requests (CORS), so we skip it from the browser.
// Keys come from environment variables via constants – nothing is hard-coded.

import { apiKey, GROQ_API_KEYS, GROQ_ENDPOINT } from '../constants';

/**
 * Try each Groq key once with the given prompt.
 * Returns the response text on success, or null if all keys fail.
 */
async function tryGroq(prompt, systemInstruction) {
  const messages = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });

  for (let i = 0; i < GROQ_API_KEYS.length; i++) {
    const key = GROQ_API_KEYS[i];
    try {
      const resp = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages,
          temperature: 0.7,
          max_tokens: 4096,
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) return text;
      }

      // 429 = rate-limited → try next key
      // Other errors → also try next key (don't crash)
      console.warn(`Groq key ${i + 1} failed (status ${resp.status}), trying next…`);
    } catch (err) {
      // Network / CORS error → try next key
      console.warn(`Groq key ${i + 1} network error: ${err.message}`);
    }
  }

  return null; // all keys exhausted
}

/**
 * Try Gemini as the final fallback.
 */
async function tryGemini(prompt, systemInstruction) {
  if (!apiKey) return null;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
  };
  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );

    if (!resp.ok) {
      console.warn(`Gemini failed (status ${resp.status})`);
      return null;
    }

    const result = await resp.json();
    return result.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (err) {
    console.warn(`Gemini network error: ${err.message}`);
    return null;
  }
}

/**
 * Main entry point – call AI with a prompt.
 * Provider priority: Groq → Gemini.
 * Each provider tries all available keys before moving on.
 */
export async function callAI(prompt, systemInstruction = '') {
  // 1. Try Groq (OpenAI-compatible, supports CORS)
  const groqResult = await tryGroq(prompt, systemInstruction);
  if (groqResult) return groqResult;

  // 2. Try Gemini (Google, supports CORS)
  const geminiResult = await tryGemini(prompt, systemInstruction);
  if (geminiResult) return geminiResult;

  // 3. All providers failed
  throw new Error(
    'All AI providers failed. Please check your API keys in the .env file and try again.'
  );
}
