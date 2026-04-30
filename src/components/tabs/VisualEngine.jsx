import React from 'react';
import { Palette, Type, Check } from 'lucide-react';
import useResumeStore from '../../store/useResumeStore';
import GlassCard from '../ui/GlassCard';
import PremiumButton from '../ui/PremiumButton';
import ResumeOutput from '../resume/ResumeOutput';

const TEMPLATES = [
  { id: 'dense', name: 'Dense Academic', style: 'Tech / Research', variant: 'ATS-Optimized' },
  { id: 'apex', name: 'Apex Modern', style: 'Engineering / Tech', variant: 'Minimalist' },
  { id: 'executive', name: 'Executive Gold', style: 'Management', variant: 'Prestige' },
  { id: 'academic', name: 'Oxford Scholar', style: 'Academic', variant: 'Standard' },
  { id: 'classic', name: 'The Partner', style: 'Legal / Finance', variant: 'Traditional' },
];

const ACCENT_COLORS = [
  { label: 'Onyx', value: '#18181b' },
  { label: 'Indigo', value: '#4f46e5' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Rose', value: '#e11d48' },
  { label: 'Violet', value: '#7c3aed' },
  { label: 'Cyan', value: '#0891b2' },
  { label: 'Slate', value: '#475569' },
];

const FONTS = [
  { label: 'Inter', value: 'Inter', style: 'Modern Sans' },
  { label: 'Georgia', value: 'Georgia', style: 'Classic Serif' },
  { label: 'Playfair Display', value: 'Playfair Display', style: 'Elegant Serif' },
  { label: 'JetBrains Mono', value: 'JetBrains Mono', style: 'Monospace' },
  { label: 'Roboto', value: 'Roboto', style: 'Clean Sans' },
  { label: 'Merriweather', value: 'Merriweather', style: 'Readable Serif' },
];

const FONT_SIZES = [
  { label: 'Compact', value: 'compact' },
  { label: 'Base', value: 'base' },
  { label: 'Comfortable', value: 'comfortable' },
];

const VisualEngine = () => {
  const visual = useResumeStore(s => s.visual);
  const setVisual = useResumeStore(s => s.setVisual);
  const activeTemplate = useResumeStore(s => s.activeTemplate);
  const setActiveTemplate = useResumeStore(s => s.setActiveTemplate);
  const resumeData = useResumeStore(s => s.resumeData);

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 mb-2">Visual Engine</h2>
        <p className="text-zinc-400 text-sm">Fine-tune the visual presentation of your resume — colors, fonts, templates.</p>
      </div>

      {/* Accent Color */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
            <Palette className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h3 className="font-black tracking-tight">Accent Color</h3>
            <p className="text-[11px] text-zinc-400">Choose the primary accent for headings and highlights</p>
          </div>
        </div>

        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {ACCENT_COLORS.map(color => (
            <button
              key={color.value}
              onClick={() => setVisual('accentColor', color.value)}
              className={`group flex flex-col items-center gap-2 p-3 rounded-xl transition-all border ${
                visual.accentColor === color.value
                  ? 'border-zinc-900 bg-zinc-50 shadow-md scale-105'
                  : 'border-transparent hover:border-zinc-200 hover:bg-zinc-50'
              }`}
            >
              <div
                className="w-8 h-8 rounded-full shadow-sm border border-black/10 transition-transform group-hover:scale-110"
                style={{ backgroundColor: color.value }}
              />
              <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">{color.label}</span>
              {visual.accentColor === color.value && (
                <Check className="w-3 h-3 text-zinc-900" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Typography */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
            <Type className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h3 className="font-black tracking-tight">Typography</h3>
            <p className="text-[11px] text-zinc-400">Select the font family and size for your resume</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {FONTS.map(font => (
            <button
              key={font.value}
              onClick={() => setVisual('fontFamily', font.value)}
              className={`flex flex-col p-4 rounded-xl transition-all border text-left ${
                visual.fontFamily === font.value
                  ? 'border-zinc-900 bg-zinc-50 shadow-md'
                  : 'border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              <span className="text-lg font-bold mb-1" style={{ fontFamily: font.value }}>{font.label}</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{font.style}</span>
            </button>
          ))}
        </div>

        {/* Font Size */}
        <div className="flex gap-2 p-1 bg-zinc-100 rounded-xl w-fit">
          {FONT_SIZES.map(size => (
            <button
              key={size.value}
              onClick={() => setVisual('fontSize', size.value)}
              className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                visual.fontSize === size.value
                  ? 'bg-zinc-900 text-white shadow-lg'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {size.label}
            </button>
          ))}
        </div>
      </div>

      {/* Template Gallery */}
      <div>
        <h3 className="font-black text-xl tracking-tight mb-6">Template Gallery</h3>
        <div className="grid grid-cols-2 gap-6">
          {TEMPLATES.map(tpl => (
            <div
              key={tpl.id}
              onClick={() => setActiveTemplate(tpl.id)}
              className={`group cursor-pointer rounded-2xl p-1 transition-all duration-500 ${
                activeTemplate === tpl.id ? 'bg-zinc-900 scale-[1.02]' : 'bg-transparent'
              }`}
            >
              <div className="bg-white rounded-[18px] p-5 shadow-xl border border-zinc-100 overflow-hidden h-full">
                <div className="aspect-[3/4] bg-zinc-50 rounded-xl mb-5 relative overflow-hidden border border-zinc-100 group-hover:shadow-inner">
                  <div className="scale-[0.35] origin-top-left p-12 w-[286%] h-[286%] pointer-events-none">
                    <ResumeOutput data={resumeData} template={tpl.id} visual={visual} isMock />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
                    <PremiumButton variant="primary">Select</PremiumButton>
                  </div>
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <h4 className="font-black text-zinc-900 uppercase tracking-tighter">{tpl.name}</h4>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{tpl.style}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-1 bg-zinc-100 rounded text-zinc-500">{tpl.variant}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VisualEngine;
