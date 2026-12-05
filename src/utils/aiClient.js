// src/utils/aiClient.js
// Central AI client - calls the server-side /api/ai proxy so API keys stay off the client bundle.

import useAdminStore from '../store/useAdminStore';

const DEFAULT_MODEL = 'nvidia/nemotron-3.5-bolt-e4b';
const RETIRED_MODELS = new Set(['meta/llama-3.1-70b-instruct']);

/**
 * Main entry point – call AI with a prompt via /api/ai proxy.
 */
export async function callAI(prompt, systemInstruction = '') {
  const aiConfig = useAdminStore.getState().config.ai;
  const configuredModel = aiConfig?.model;
  const activeModel =
    configuredModel && !RETIRED_MODELS.has(configuredModel) ? configuredModel : DEFAULT_MODEL;

  const messages = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });

  const resp = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: activeModel,
      messages,
      temperature: aiConfig?.temperature ?? 0.2,
      max_tokens: aiConfig?.maxTokens ?? 4096,
    }),
  });

  if (resp.ok) {
    const data = await resp.json();
    if (data.text) {
      useAdminStore.getState().recordEvent('aiCalls', `AI call succeeded (${data.model || activeModel})`);
      return data.text;
    }
  }

  const errBody = await resp.json().catch(() => ({}));
  throw new Error(
    errBody.error || 'AI service unavailable. Please check your NVIDIA API key in .env and restart the server.'
  );
}
