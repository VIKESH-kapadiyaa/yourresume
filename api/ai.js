const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const DEFAULT_MODEL = 'nvidia/nemotron-3.5-bolt-e4b';
const RETIRED_MODELS = new Set(['meta/llama-3.1-70b-instruct']);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const rawKeys = process.env.NVIDIA_API_KEYS || process.env.VITE_NVIDIA_API_KEYS || '';
  const keys = rawKeys
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  if (keys.length === 0) {
    res.status(500).json({ error: 'NVIDIA_API_KEYS is not configured on the server.' });
    return;
  }

  const { model, messages, temperature = 0.2, max_tokens = 4096 } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'Invalid messages payload.' });
    return;
  }

  const activeModel = model && !RETIRED_MODELS.has(model) ? model : DEFAULT_MODEL;

  for (let i = 0; i < keys.length; i++) {
    try {
      const upstream = await fetch(NVIDIA_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${keys[i]}`,
        },
        body: JSON.stringify({
          model: activeModel,
          messages,
          temperature,
          max_tokens,
        }),
      });

      if (upstream.ok) {
        const data = await upstream.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) {
          res.status(200).json({ text, model: activeModel });
          return;
        }
      }
    } catch {
      // Try next key
    }
  }

  res.status(502).json({ error: 'All configured NVIDIA API keys failed.' });
}
