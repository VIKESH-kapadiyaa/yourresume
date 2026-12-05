/**
 * 110+ Free Resume Templates Catalog (FlowCV-inspired)
 * Combines 10 structural layouts with 11 curated color, typography & density presets.
 */

export const TEMPLATE_CATEGORIES = [
  'All',
  'ATS-Friendly',
  'Two-Column',
  'With Photo',
  'Tech',
  'Executive',
  'Academic',
  'Minimalist',
  'Creative',
];

const LAYOUTS = [
  {
    layout: 'dense',
    baseName: 'Dense',
    categories: ['ATS-Friendly', 'Academic', 'Tech'],
    variant: 'Single Column',
    supportsPhoto: true,
  },
  {
    layout: 'apex',
    baseName: 'Apex',
    categories: ['Tech', 'Minimalist', 'ATS-Friendly'],
    variant: 'Modern Clean',
    supportsPhoto: true,
  },
  {
    layout: 'sidebar-left',
    baseName: 'Horizon Left',
    categories: ['Two-Column', 'With Photo', 'Creative'],
    variant: 'Left Sidebar',
    supportsPhoto: true,
  },
  {
    layout: 'sidebar-right',
    baseName: 'Horizon Right',
    categories: ['Two-Column', 'With Photo', 'Tech'],
    variant: 'Right Sidebar',
    supportsPhoto: true,
  },
  {
    layout: 'top-banner',
    baseName: 'Vanguard',
    categories: ['With Photo', 'Executive', 'Creative'],
    variant: 'Banner Header',
    supportsPhoto: true,
  },
  {
    layout: 'executive',
    baseName: 'Executive',
    categories: ['Executive', 'ATS-Friendly'],
    variant: 'Leadership',
    supportsPhoto: true,
  },
  {
    layout: 'academic',
    baseName: 'Oxford',
    categories: ['Academic', 'ATS-Friendly'],
    variant: 'Scholarly',
    supportsPhoto: true,
  },
  {
    layout: 'classic',
    baseName: 'Partner',
    categories: ['Executive', 'ATS-Friendly'],
    variant: 'Traditional',
    supportsPhoto: true,
  },
  {
    layout: 'minimal-swiss',
    baseName: 'Swiss',
    categories: ['Minimalist', 'Tech', 'ATS-Friendly'],
    variant: 'Grid Minimal',
    supportsPhoto: true,
  },
  {
    layout: 'tech-grid',
    baseName: 'Terminal',
    categories: ['Tech', 'Minimalist'],
    variant: 'Developer',
    supportsPhoto: true,
  },
];

const STYLE_PRESETS = [
  { key: 'academic', label: 'Academic', accentColor: '#1a56db', fontFamily: 'Inter', fontSize: 'compact' },
  { key: 'onyx', label: 'Onyx', accentColor: '#18181b', fontFamily: 'Inter', fontSize: 'base' },
  { key: 'indigo', label: 'Indigo', accentColor: '#4f46e5', fontFamily: 'Roboto', fontSize: 'base' },
  { key: 'emerald', label: 'Emerald', accentColor: '#059669', fontFamily: 'Inter', fontSize: 'base' },
  { key: 'gold', label: 'Gold', accentColor: '#b45309', fontFamily: 'Georgia', fontSize: 'base' },
  { key: 'rose', label: 'Rose', accentColor: '#e11d48', fontFamily: 'Playfair Display', fontSize: 'base' },
  { key: 'violet', label: 'Violet', accentColor: '#7c3aed', fontFamily: 'Inter', fontSize: 'base' },
  { key: 'cyan', label: 'Cyan', accentColor: '#0891b2', fontFamily: 'Roboto', fontSize: 'compact' },
  { key: 'slate', label: 'Slate', accentColor: '#475569', fontFamily: 'Merriweather', fontSize: 'base' },
  { key: 'mono', label: 'Mono', accentColor: '#0f172a', fontFamily: 'JetBrains Mono', fontSize: 'compact' },
  { key: 'crimson', label: 'Crimson', accentColor: '#be123c', fontFamily: 'Georgia', fontSize: 'comfortable' },
];

// Preserve the 5 original built-in template IDs first, then generate 105+ more (110 total)
const CORE_IDS = {
  'dense-academic': 'dense',
  'apex-indigo': 'apex',
  'executive-gold': 'executive',
  'academic-slate': 'academic',
  'classic-onyx': 'classic',
};

export const TEMPLATES_CATALOG = LAYOUTS.flatMap((lay) =>
  STYLE_PRESETS.map((preset) => {
    const composite = `${lay.layout}-${preset.key}`;
    const id = CORE_IDS[composite] || composite;
    return {
      id,
      name: `${lay.baseName} ${preset.label}`,
      layout: lay.layout,
      style: `${lay.variant} • ${preset.fontFamily}`,
      variant: lay.variant,
      categories: lay.categories,
      accentColor: preset.accentColor,
      fontFamily: preset.fontFamily,
      fontSize: preset.fontSize,
      supportsPhoto: lay.supportsPhoto,
    };
  })
);

export function getTemplateById(id) {
  return TEMPLATES_CATALOG.find((t) => t.id === id) || TEMPLATES_CATALOG[0];
}
