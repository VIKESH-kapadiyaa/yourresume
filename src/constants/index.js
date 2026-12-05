// src/constants/index.js
// Export API keys and endpoints from environment variables (Vite). Keys are comma‑separated strings.
// No secrets are hard‑coded; they are supplied at runtime via .env.

// Provider endpoint URLs
export const NVIDIA_ENDPOINT = '/api/ai';
export const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

// Existing constants (preserve other exports)
export const APP_ID = typeof globalThis.__app_id !== 'undefined' ? globalThis.__app_id : 'lexicon-premium-suite';

export const TEMPLATES = [
  { id: 'apex', name: 'Apex Modern', style: 'Engineering / Tech', variant: 'Minimalist' },
  { id: 'executive', name: 'Executive Gold', style: 'Management', variant: 'Prestige' },
  { id: 'academic', name: 'Oxford Scholar', style: 'Academic', variant: 'Standard' },
  { id: 'classic', name: 'The Partner', style: 'Legal / Finance', variant: 'Traditional' },
];

export const INITIAL_DATA = {
  personalInfo: {
    fullName: "",
    role: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    website: "",
  },
  summary: "",
  experience: [],
  education: [],
  skills: {},
  projects: [],
  achievements: [],
};
