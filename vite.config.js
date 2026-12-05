import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const DEFAULT_MODEL = 'nvidia/nemotron-3.5-bolt-e4b';
const RETIRED_MODELS = new Set(['meta/llama-3.1-70b-instruct']);

function nvidiaDevProxyPlugin(env) {
  return {
    name: 'nvidia-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/ai', async (req, res, next) => {
        if (req.method !== 'POST') return next();

        let body = '';
        req.on('data', (chunk) => { body += chunk; });
        req.on('end', async () => {
          try {
            const rawKeys = env.NVIDIA_API_KEYS || env.VITE_NVIDIA_API_KEYS || '';
            const keys = rawKeys.split(',').map((k) => k.trim()).filter(Boolean);
            if (keys.length === 0) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'No NVIDIA API keys found in .env' }));
              return;
            }

            const { model, messages, temperature = 0.2, max_tokens = 4096 } = JSON.parse(body || '{}');
            const activeModel = model && !RETIRED_MODELS.has(model) ? model : DEFAULT_MODEL;

            for (const key of keys) {
              try {
                const upstream = await fetch(NVIDIA_URL, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${key}`,
                  },
                  body: JSON.stringify({ model: activeModel, messages, temperature, max_tokens }),
                });
                if (upstream.ok) {
                  const data = await upstream.json();
                  const text = data.choices?.[0]?.message?.content;
                  if (text) {
                    res.statusCode = 200;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ text, model: activeModel }));
                    return;
                  }
                }
              } catch {
                // Try next key
              }
            }

            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'NVIDIA API failed for all configured keys.' }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message }));
          }
        });
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      tailwindcss(),
      react(),
      nvidiaDevProxyPlugin(env),
    ],
    server: {
      proxy: {
        '/api/nvidia': {
          target: 'https://integrate.api.nvidia.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/nvidia/, ''),
        }
      }
    }
  };
});
