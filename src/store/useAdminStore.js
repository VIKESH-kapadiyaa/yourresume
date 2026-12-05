import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const DEFAULT_ADMIN_CONFIG = {
  passcode: 'admin123',
  maintenanceMode: false,
  maintenanceMessage: 'Lexicon is undergoing scheduled maintenance. Please check back shortly.',
  features: {
    import: true,
    content: true,
    templates: true,
    ats: true,
    history: true,
    ai: true,
    exportPdf: true,
    exportDocx: true,
  },
  upload: {
    maxUploadMB: 5,
    allowedExtensions: ['pdf', 'docx', 'txt'],
  },
  ai: {
    model: 'nvidia/nemotron-3.5-bolt-e4b',
    temperature: 0.2,
    maxTokens: 4096,
    smartImportPrompt: '',
    bulletEnhancePrompt: '',
    atsPrompt: '',
    latexPrompt: '',
  },
  templates: {
    enabled: ['dense', 'apex', 'executive', 'academic', 'classic'],
    defaultTemplate: 'dense',
    defaultAccentColor: '#1a56db',
    defaultFontFamily: 'Inter',
  },
  landing: {
    announcementEnabled: false,
    announcementText: 'New: Smart Import now supports instant ATS keyword diagnostics.',
    heroTitle: 'Compile your',
    heroHighlight: 'career legacy.',
    heroSubtitle:
      'Upload your existing resume, edit every section live, optimize with AI & ATS diagnostics, and export pixel-perfect PDF & DOCX in seconds.',
    footerBranding: 'Lexicon is a product of lolo.ai',
    showShowcase: true,
    showFeatures: true,
    showWorkflow: true,
    showTestimonial: true,
    showFaq: true,
  },
};

const DEFAULT_STATS = {
  imports: 0,
  pdfExports: 0,
  docxExports: 0,
  atsRuns: 0,
  aiCalls: 0,
  logs: [],
};

const useAdminStore = create(
  persist(
    (set) => ({
      config: DEFAULT_ADMIN_CONFIG,
      stats: DEFAULT_STATS,

      updateConfig: (section, patch) =>
        set((state) => ({
          config: {
            ...state.config,
            [section]:
              typeof patch === 'object' && !Array.isArray(patch) && typeof state.config[section] === 'object'
                ? { ...state.config[section], ...patch }
                : patch,
          },
        })),

      setTopLevelConfig: (key, value) =>
        set((state) => ({
          config: { ...state.config, [key]: value },
        })),

      toggleFeature: (featureKey) =>
        set((state) => ({
          config: {
            ...state.config,
            features: {
              ...state.config.features,
              [featureKey]: !state.config.features[featureKey],
            },
          },
        })),

      toggleTemplate: (templateId) =>
        set((state) => {
          const current = state.config.templates.enabled;
          const exists = current.includes(templateId);
          // Always keep at least 1 template enabled
          if (exists && current.length <= 1) return state;
          const next = exists ? current.filter((id) => id !== templateId) : [...current, templateId];
          const nextDefault = next.includes(state.config.templates.defaultTemplate)
            ? state.config.templates.defaultTemplate
            : next[0];
          return {
            config: {
              ...state.config,
              templates: {
                ...state.config.templates,
                enabled: next,
                defaultTemplate: nextDefault,
              },
            },
          };
        }),

      recordEvent: (statKey, message) =>
        set((state) => ({
          stats: {
            ...state.stats,
            ...(statKey ? { [statKey]: (state.stats[statKey] || 0) + 1 } : {}),
            logs: [
              {
                id: Date.now() + Math.random(),
                time: new Date().toISOString(),
                type: statKey || 'info',
                message,
              },
              ...(state.stats.logs || []),
            ].slice(0, 50),
          },
        })),

      clearLogs: () =>
        set((state) => ({
          stats: { ...state.stats, logs: [] },
        })),

      importAdminConfig: (incoming) =>
        set((state) => ({
          config: {
            ...DEFAULT_ADMIN_CONFIG,
            ...state.config,
            ...incoming,
            features: { ...DEFAULT_ADMIN_CONFIG.features, ...(incoming.features || {}) },
            upload: { ...DEFAULT_ADMIN_CONFIG.upload, ...(incoming.upload || {}) },
            ai: { ...DEFAULT_ADMIN_CONFIG.ai, ...(incoming.ai || {}) },
            templates: { ...DEFAULT_ADMIN_CONFIG.templates, ...(incoming.templates || {}) },
            landing: { ...DEFAULT_ADMIN_CONFIG.landing, ...(incoming.landing || {}) },
          },
        })),

      resetConfig: () => set({ config: DEFAULT_ADMIN_CONFIG }),
    }),
    {
      name: 'lexicon_admin_config',
    }
  )
);

export default useAdminStore;
