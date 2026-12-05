import { create } from 'zustand';

const INITIAL_DATA = {
  personalInfo: {
    fullName: "",
    role: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    website: "",
    photo: "",
    logo: "",
  },
  education: [],
  summary: "",
  experience: [],
  projects: [],
  skills: {},
  achievements: [],
  sectionOrder: ['summary', 'education', 'experience', 'projects', 'skills', 'achievements'],
};

const INITIAL_VISUAL = {
  accentColor: '#1a56db',
  fontFamily: 'Inter',
  fontSize: 'base',
  lineHeight: 'relaxed',
  template: 'dense',
  photoSize: 64,
  photoShape: 'rounded',
  photoPosition: 'right',
  photoFocus: 'center',
  photoZoom: 1,
  shortLinks: true,
};

const useResumeStore = create((set) => ({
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
  setVersions: (versions) => set({ versions }),
  hydrateFromCloud: (cloud) => set((state) => ({
    resumeData: cloud?.resume?.resume_data && Object.keys(cloud.resume.resume_data).length > 0
      ? { ...INITIAL_DATA, ...cloud.resume.resume_data }
      : state.resumeData,
    visual: cloud?.resume?.visual && Object.keys(cloud.resume.visual).length > 0
      ? { ...INITIAL_VISUAL, ...cloud.resume.visual }
      : state.visual,
    activeTemplate: cloud?.resume?.active_template || state.activeTemplate,
    versions: cloud?.versions?.length ? cloud.versions : state.versions,
    atsResults: cloud?.atsReport || state.atsResults,
  })),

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

  // --- Smart Import: populate all fields from parsed JSON ---
  importParsedResume: (parsed) => set((state) => {
    const d = state.resumeData;
    const expCount = parsed.experience?.length || 0;
    const projCount = parsed.projects?.length || 0;
    const totalBullets =
      (parsed.experience || []).reduce((acc, e) => acc + (e.bullets?.length || 0), 0) +
      (parsed.projects || []).reduce((acc, p) => acc + (p.bullets?.length || 0), 0);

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
        sectionOrder: parsed.sectionOrder?.length ? parsed.sectionOrder : (d.sectionOrder || INITIAL_DATA.sectionOrder),
      },
      // Keep base density by default so 1-page resumes fill A4 cleanly
      visual: {
        ...state.visual,
        fontSize: expCount + projCount >= 8 || totalBullets >= 16 ? 'compact' : (state.visual.fontSize || 'base'),
      },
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
