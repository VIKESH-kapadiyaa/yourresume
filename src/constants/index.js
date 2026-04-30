export const apiKey = ""; 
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
    website: "priya.design"
  },
  summary: "Visionary Software Architect with over 8 years of experience in distributed systems and cloud infrastructure. Specialized in transforming legacy monoliths into resilient, high-performance microservices for Fortune 500 tech firms.",
  experience: [
    {
      id: 1,
      company: "Stellar Cloud Systems",
      role: "Lead Architect",
      dates: "2022 - Present",
      bullets: [
        "Architected a multi-region serverless platform handling 50k+ requests per second with 99.99% availability.",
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
