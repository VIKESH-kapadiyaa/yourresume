// src/constants/index.js
// Export API keys and endpoints from environment variables (Vite). Keys are comma‑separated strings.
// No secrets are hard‑coded; they are supplied at runtime via .env.

// Gemini API key
export const apiKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();

// NVIDIA and Groq API key arrays (comma‑separated in .env)
export const NVIDIA_API_KEYS = (import.meta.env.VITE_NVIDIA_API_KEYS || '')
  .split(',')
  .map(k => k.trim())
  .filter(Boolean);
export const GROQ_API_KEYS = (import.meta.env.VITE_GROQ_API_KEYS || '')
  .split(',')
  .map(k => k.trim())
  .filter(Boolean);

// Provider endpoint URLs (OpenAI‑compatible)
export const NVIDIA_ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions';
export const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

// Existing constants (preserve other exports)
export const APP_ID = typeof __app_id !== 'undefined' ? __app_id : 'lexicon-premium-suite';

export const TEMPLATES = [
  { id: 'apex', name: 'Apex Modern', style: 'Engineering / Tech', variant: 'Minimalist' },
  { id: 'executive', name: 'Executive Gold', style: 'Management', variant: 'Prestige' },
  { id: 'academic', name: 'Oxford Scholar', style: 'Academic', variant: 'Standard' },
  { id: 'classic', name: 'The Partner', style: 'Legal / Finance', variant: 'Traditional' },
];

export const INITIAL_DATA = {
  personalInfo: {
    fullName: "Priya S.",
    role: "Senior Software Architect",
    email: "priya.s@architect.io",
    phone: "+1 555 0123",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/priyas",
    website: "priya.design",
  },
  summary: "Visionary Software Architect with over 8 years of experience in distributed systems and cloud infrastructure. Specialized in transforming legacy monoliths into resilient, high‑performance microservices for Fortune 500 tech firms.",
  experience: [
    {
      id: 1,
      company: "Stellar Cloud Systems",
      role: "Lead Architect",
      dates: "2022 - Present",
      bullets: [
        "Architected a multi‑region serverless platform handling 50k+ requests per second with 99.99% availability.",
        "Reduced annual cloud expenditure by $1.2M through strategic resource orchestration and containerization."
      ]
    }
  ],
  education: [
    {
      id: 1,
      school: "Stanford University",
      degree: "M.S. in Computer Science",
      dates: "2018 - 2020",
      description: "Research focus on Scalable Systems."
    }
  ],
  skills: ["Distributed Systems", "Kubernetes", "Rust", "Go", "GraphQL", "AI/ML Ops"],
  projects: []
};
