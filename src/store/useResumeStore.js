import { create } from 'zustand';

const INITIAL_DATA = {
  personalInfo: {
    fullName: "Aanya Chaudhary",
    role: "Full-Stack Developer & AI Researcher",
    email: "aanya@example.com",
    phone: "+91 98765 43210",
    location: "Noida, UP",
    linkedin: "linkedin.com/in/aanya",
    github: "github.com/aanya",
    website: "beyondcareer.online",
  },
  education: [
    {
      id: 1,
      year: "2024 - 2028",
      degree: "B.Tech - Mathematics and Computer Science",
      school: "IILM University, Greater Noida",
      grade: "8.54 / 10",
    }
  ],
  summary: "",
  experience: [
    {
      id: 1,
      company: "Beyond Career",
      role: "Tech Lead",
      dates: "Jul 2025 - Present",
      bullets: [
        "Architected beyondcareer.online on Next.js, Node.js, and Gemini API with personalised AI career roadmaps and skill gap analysis.",
        "Engineered a RAG pipeline with FAISS vector search; achieved sub-2s LLM response times and 40% reduction in irrelevant results.",
        "Led a 5-member team cutting deployment cycle time by 30% via Git, Docker, and CI/CD; shipped 3 major feature releases.",
      ]
    }
  ],
  projects: [
    {
      id: 1,
      name: "NutriScan AI",
      technologies: "Python, TensorFlow, EfficientNet-B3, Computer Vision, Deep Learning, Flask, Grad-CAM",
      link: "",
      bullets: [
        "Designed a 7-class crop deficiency model (EfficientNet-B3 + dual-attention); 94.05% accuracy, 93.22% F1-Macro on 14,000+ images.",
        "Integrated Grad-CAM XAI heatmaps for visual crop diagnosis; automated fertilizer prescriptions via Flask with real-time inference.",
      ]
    }
  ],
  skills: {
    "Languages": "Python, JavaScript (ES6+), C++, SQL, HTML5, CSS3, Dart",
    "Frameworks": "React.js, Next.js, Node.js, Express.js, Flutter, FastAPI, LangChain",
    "AI and ML": "Machine Learning, Deep Learning, LLMs, RAG, FAISS, Computer Vision, NLP, Prompt Engineering",
    "Databases": "PostgreSQL, MySQL, MongoDB, Firebase",
    "Tools": "Git, Docker, CI/CD, Figma, Vercel, AWS, REST APIs, Linux, Postman",
  },
  achievements: [
    "Serving as Vice President of Tech Spark (coding club), leading technical initiatives and student community growth.",
    "Organised Tech Treasure Hunt (twice) and Prompt-a-thon at Ignite Tech Fest, coordinating 300+ participants across both events.",
    "Represented university at inter-college tech events, showcasing AI/ML projects and fostering cross-campus collaboration.",
  ],
};

const INITIAL_VISUAL = {
  accentColor: '#1a56db',
  fontFamily: 'Inter',
  fontSize: 'base',
  lineHeight: 'relaxed',
  template: 'dense',
};

const useResumeStore = create((set, get) => ({
  // Resume data
  resumeData: { ...INITIAL_DATA },

  // Visual settings
  visual: { ...INITIAL_VISUAL },

  // Version history
  versions: [],

  // Active template
  activeTemplate: 'dense',

  // ATS diagnostics results (shown in right panel)
  atsResults: null,
  setAtsResults: (results) => set({ atsResults: results }),
  clearAtsResults: () => set({ atsResults: null }),

  // --- Resume Data Actions ---
  setResumeData: (data) => set({ resumeData: data }),

  updatePersonalInfo: (field, value) => set((state) => ({
    resumeData: {
      ...state.resumeData,
      personalInfo: { ...state.resumeData.personalInfo, [field]: value }
    }
  })),

  updateSummary: (value) => set((state) => ({
    resumeData: { ...state.resumeData, summary: value }
  })),

  // --- Experience ---
  updateExperience: (idx, field, value) => set((state) => {
    const newExp = [...state.resumeData.experience];
    newExp[idx] = { ...newExp[idx], [field]: value };
    return { resumeData: { ...state.resumeData, experience: newExp } };
  }),

  updateBullet: (expIdx, bIdx, value) => set((state) => {
    const newExp = [...state.resumeData.experience];
    const newBullets = [...newExp[expIdx].bullets];
    newBullets[bIdx] = value;
    newExp[expIdx] = { ...newExp[expIdx], bullets: newBullets };
    return { resumeData: { ...state.resumeData, experience: newExp } };
  }),

  addExperience: () => set((state) => ({
    resumeData: {
      ...state.resumeData,
      experience: [...state.resumeData.experience, {
        id: Date.now(), company: "", role: "", dates: "", bullets: [""]
      }]
    }
  })),

  removeExperience: (idx) => set((state) => ({
    resumeData: {
      ...state.resumeData,
      experience: state.resumeData.experience.filter((_, i) => i !== idx)
    }
  })),

  addBullet: (expIdx) => set((state) => {
    const newExp = [...state.resumeData.experience];
    newExp[expIdx] = { ...newExp[expIdx], bullets: [...newExp[expIdx].bullets, ""] };
    return { resumeData: { ...state.resumeData, experience: newExp } };
  }),

  removeBullet: (expIdx, bIdx) => set((state) => {
    const newExp = [...state.resumeData.experience];
    newExp[expIdx] = {
      ...newExp[expIdx],
      bullets: newExp[expIdx].bullets.filter((_, i) => i !== bIdx)
    };
    return { resumeData: { ...state.resumeData, experience: newExp } };
  }),

  // --- Education ---
  updateEducation: (idx, field, value) => set((state) => {
    const newEdu = [...state.resumeData.education];
    newEdu[idx] = { ...newEdu[idx], [field]: value };
    return { resumeData: { ...state.resumeData, education: newEdu } };
  }),

  addEducation: () => set((state) => ({
    resumeData: {
      ...state.resumeData,
      education: [...state.resumeData.education, {
        id: Date.now(), year: "", degree: "", school: "", grade: ""
      }]
    }
  })),

  removeEducation: (idx) => set((state) => ({
    resumeData: {
      ...state.resumeData,
      education: state.resumeData.education.filter((_, i) => i !== idx)
    }
  })),

  // --- Projects ---
  updateProject: (idx, field, value) => set((state) => {
    const newProj = [...state.resumeData.projects];
    newProj[idx] = { ...newProj[idx], [field]: value };
    return { resumeData: { ...state.resumeData, projects: newProj } };
  }),

  updateProjectBullet: (projIdx, bIdx, value) => set((state) => {
    const newProj = [...state.resumeData.projects];
    const newBullets = [...newProj[projIdx].bullets];
    newBullets[bIdx] = value;
    newProj[projIdx] = { ...newProj[projIdx], bullets: newBullets };
    return { resumeData: { ...state.resumeData, projects: newProj } };
  }),

  addProject: () => set((state) => ({
    resumeData: {
      ...state.resumeData,
      projects: [...state.resumeData.projects, {
        id: Date.now(), name: "", technologies: "", link: "", bullets: [""]
      }]
    }
  })),

  removeProject: (idx) => set((state) => ({
    resumeData: {
      ...state.resumeData,
      projects: state.resumeData.projects.filter((_, i) => i !== idx)
    }
  })),

  addProjectBullet: (projIdx) => set((state) => {
    const newProj = [...state.resumeData.projects];
    newProj[projIdx] = { ...newProj[projIdx], bullets: [...newProj[projIdx].bullets, ""] };
    return { resumeData: { ...state.resumeData, projects: newProj } };
  }),

  removeProjectBullet: (projIdx, bIdx) => set((state) => {
    const newProj = [...state.resumeData.projects];
    newProj[projIdx] = {
      ...newProj[projIdx],
      bullets: newProj[projIdx].bullets.filter((_, i) => i !== bIdx)
    };
    return { resumeData: { ...state.resumeData, projects: newProj } };
  }),

  // --- Skills (categorized) ---
  updateSkillCategory: (category, value) => set((state) => ({
    resumeData: {
      ...state.resumeData,
      skills: { ...state.resumeData.skills, [category]: value }
    }
  })),

  addSkillCategory: (category) => set((state) => ({
    resumeData: {
      ...state.resumeData,
      skills: { ...state.resumeData.skills, [category]: "" }
    }
  })),

  removeSkillCategory: (category) => set((state) => {
    const newSkills = { ...state.resumeData.skills };
    delete newSkills[category];
    return { resumeData: { ...state.resumeData, skills: newSkills } };
  }),

  // --- Achievements ---
  updateAchievement: (idx, value) => set((state) => {
    const newAch = [...state.resumeData.achievements];
    newAch[idx] = value;
    return { resumeData: { ...state.resumeData, achievements: newAch } };
  }),

  addAchievement: () => set((state) => ({
    resumeData: {
      ...state.resumeData,
      achievements: [...state.resumeData.achievements, ""]
    }
  })),

  removeAchievement: (idx) => set((state) => ({
    resumeData: {
      ...state.resumeData,
      achievements: state.resumeData.achievements.filter((_, i) => i !== idx)
    }
  })),

  // --- Smart Import: populate all fields from AI-parsed JSON ---
  importParsedResume: (parsed) => set((state) => {
    const d = state.resumeData;
    return {
      resumeData: {
        personalInfo: { ...d.personalInfo, ...parsed.personalInfo },
        summary: parsed.summary || d.summary,
        education: parsed.education?.length ? parsed.education.map((e, i) => ({ id: Date.now() + i, ...e })) : d.education,
        experience: parsed.experience?.length ? parsed.experience.map((e, i) => ({ id: Date.now() + 100 + i, ...e })) : d.experience,
        projects: parsed.projects?.length ? parsed.projects.map((p, i) => ({ id: Date.now() + 200 + i, ...p })) : d.projects,
        skills: (parsed.skills && typeof parsed.skills === 'object' && !Array.isArray(parsed.skills))
          ? parsed.skills
          : d.skills,
        achievements: parsed.achievements?.length ? parsed.achievements : d.achievements,
      }
    };
  }),

  // --- Visual Settings Actions ---
  setVisual: (key, value) => set((state) => ({
    visual: { ...state.visual, [key]: value }
  })),

  setActiveTemplate: (template) => set({ activeTemplate: template }),

  // --- Version History Actions ---
  saveVersion: (name) => set((state) => ({
    versions: [
      {
        id: Date.now(),
        name: name || `Version ${state.versions.length + 1}`,
        timestamp: new Date().toISOString(),
        data: JSON.parse(JSON.stringify(state.resumeData)),
        visual: JSON.parse(JSON.stringify(state.visual)),
        template: state.activeTemplate,
      },
      ...state.versions
    ]
  })),

  updateVersionName: (id, name) => set((state) => ({
    versions: state.versions.map(v => v.id === id ? { ...v, name } : v)
  })),

  restoreVersion: (id) => set((state) => {
    const version = state.versions.find(v => v.id === id);
    if (!version) return state;
    return {
      resumeData: JSON.parse(JSON.stringify(version.data)),
      visual: JSON.parse(JSON.stringify(version.visual)),
      activeTemplate: version.template,
    };
  }),

  deleteVersion: (id) => set((state) => ({
    versions: state.versions.filter(v => v.id !== id)
  })),
}));

export default useResumeStore;
