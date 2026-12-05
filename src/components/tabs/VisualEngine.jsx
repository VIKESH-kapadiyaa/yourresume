import { useState, useMemo } from 'react';
import { Palette, Type, Check, Search, Sparkles } from 'lucide-react';
import useResumeStore from '../../store/useResumeStore';
import { TEMPLATES_CATALOG, TEMPLATE_CATEGORIES } from '../../data/templatesCatalog';
import ResumeOutput from '../resume/ResumeOutput';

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

const TemplateMiniPreview = ({ tpl }) => {
  const { layout, accentColor } = tpl;
  const isLeft = layout === 'sidebar-left';
  const isRight = layout === 'sidebar-right';
  const isBanner = layout === 'top-banner';

  return (
    <div className="w-full h-full bg-white p-2.5 flex flex-col justify-between select-none overflow-hidden">
      {isBanner ? (
        <>
          <div className="h-6 rounded-sm px-2 flex items-center justify-between" style={{ backgroundColor: accentColor }}>
            <div className="space-y-0.5">
              <div className="h-1.5 w-14 bg-white rounded-full" />
              <div className="h-1 w-9 bg-white/70 rounded-full" />
            </div>
            <div className="w-4 h-4 rounded-full bg-white/90" />
          </div>
          <div className="flex-1 pt-2 space-y-1.5">
            <div className="h-1 w-10 rounded-full" style={{ backgroundColor: accentColor }} />
            <div className="h-1 w-full bg-zinc-200 rounded-full" />
            <div className="h-1 w-5/6 bg-zinc-200 rounded-full" />
            <div className="h-1 w-10 rounded-full mt-1" style={{ backgroundColor: accentColor }} />
            <div className="h-1 w-full bg-zinc-200 rounded-full" />
            <div className="h-1 w-4/5 bg-zinc-200 rounded-full" />
            <div className="h-1 w-full bg-zinc-100 rounded-full" />
          </div>
        </>
      ) : isLeft || isRight ? (
        <div className={`flex-1 flex gap-2 ${isRight ? 'flex-row-reverse' : ''}`}>
          <div className="w-1/3 rounded-sm p-1.5 space-y-1.5" style={{ backgroundColor: `${accentColor}15` }}>
            <div className="w-5 h-5 rounded-full mx-auto border" style={{ borderColor: accentColor, backgroundColor: '#fff' }} />
            <div className="h-1 w-full rounded-full" style={{ backgroundColor: accentColor }} />
            <div className="h-1 w-4/5 bg-zinc-300 rounded-full" />
            <div className="h-1 w-full bg-zinc-300 rounded-full" />
            <div className="h-1 w-3/4 bg-zinc-300 rounded-full" />
          </div>
          <div className="flex-1 space-y-1.5 pt-1">
            <div className="h-2 w-16 rounded-full" style={{ backgroundColor: accentColor }} />
            <div className="h-1 w-full bg-zinc-200 rounded-full" />
            <div className="h-1 w-5/6 bg-zinc-200 rounded-full" />
            <div className="h-1 w-10 rounded-full mt-1" style={{ backgroundColor: accentColor }} />
            <div className="h-1 w-full bg-zinc-200 rounded-full" />
            <div className="h-1 w-4/5 bg-zinc-200 rounded-full" />
            <div className="h-1 w-full bg-zinc-100 rounded-full" />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-1.5">
          <div className="flex items-center justify-between border-b pb-1.5" style={{ borderColor: accentColor }}>
            <div className="space-y-1">
              <div className="h-2 w-16 rounded-full" style={{ backgroundColor: accentColor }} />
              <div className="h-1 w-12 bg-zinc-300 rounded-full" />
            </div>
            <div className="w-4 h-4 rounded bg-zinc-100 border border-zinc-200" />
          </div>
          <div className="h-1 w-8 rounded-full mt-0.5" style={{ backgroundColor: accentColor }} />
          <div className="h-1 w-full bg-zinc-200 rounded-full" />
          <div className="h-1 w-5/6 bg-zinc-200 rounded-full" />
          <div className="h-1 w-10 rounded-full mt-0.5" style={{ backgroundColor: accentColor }} />
          <div className="h-1 w-full bg-zinc-200 rounded-full" />
          <div className="h-1 w-4/5 bg-zinc-200 rounded-full" />
          <div className="h-1 w-11/12 bg-zinc-100 rounded-full" />
        </div>
      )}
    </div>
  );
};

const VisualEngine = () => {
  const visual = useResumeStore(s => s.visual);
  const setVisual = useResumeStore(s => s.setVisual);
  const activeTemplate = useResumeStore(s => s.activeTemplate);
  const setActiveTemplate = useResumeStore(s => s.setActiveTemplate);
  const resumeData = useResumeStore(s => s.resumeData);

  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEMPLATES_CATALOG.filter((tpl) => {
      const catOk = category === 'All' || tpl.categories.includes(category);
      const qOk = !q || tpl.name.toLowerCase().includes(q) || tpl.style.toLowerCase().includes(q) || tpl.variant.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, searchQuery]);

  const handleSelectTemplate = (tpl) => {
    setActiveTemplate(tpl.id);
    setVisual('accentColor', tpl.accentColor);
    setVisual('fontFamily', tpl.fontFamily);
    setVisual('fontSize', tpl.fontSize);
  };

  return (
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-[#EEF3F4] px-3 py-1 rounded-full mb-2">
          Appearance &amp; Typography
        </span>
        <h2 className="font-display-tight text-3xl md:text-4xl uppercase tracking-tight text-[#1A1C1E] mb-2">Visual Engine</h2>
        <p className="text-[#5A6068] text-sm">Fine-tune the visual presentation of your resume — colors, fonts, templates.</p>
      </div>

      {/* Accent Color */}
      <div className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-5 md:mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#EEF3F4] flex items-center justify-center">
            <Palette className="w-5 h-5 text-[#58828B]" />
          </div>
          <div>
            <h3 className="font-bold tracking-tight text-sm md:text-base text-[#1A1C1E]">Accent Color</h3>
            <p className="text-[10px] md:text-[11px] text-[#5A6068]">Choose the primary accent for headings and highlights</p>
          </div>
        </div>

        <div className="grid grid-cols-4 md:grid-cols-8 gap-2 md:gap-3">
          {ACCENT_COLORS.map(color => (
            <button
              key={color.value}
              onClick={() => setVisual('accentColor', color.value)}
              className={`group flex flex-col items-center gap-1.5 md:gap-2 p-2 md:p-3 rounded-2xl transition-all border cursor-pointer ${
                visual.accentColor === color.value
                  ? 'border-[#58828B] bg-[#EEF3F4] shadow-xs scale-105'
                  : 'border-transparent hover:border-[#E8ECEF] hover:bg-[#F4F6F7]'
              }`}
            >
              <div
                className="w-7 h-7 md:w-8 md:h-8 rounded-full shadow-sm border border-black/10 transition-transform group-hover:scale-110"
                style={{ backgroundColor: color.value }}
              />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#5A6068]">{color.label}</span>
              {visual.accentColor === color.value && (
                <Check className="w-3 h-3 text-[#58828B]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Typography */}
      <div className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-5 md:mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#FBF2F4] flex items-center justify-center">
            <Type className="w-5 h-5 text-[#D58577]" />
          </div>
          <div>
            <h3 className="font-bold tracking-tight text-sm md:text-base text-[#1A1C1E]">Typography</h3>
            <p className="text-[10px] md:text-[11px] text-zinc-400">Select the font family and size for your resume</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 md:gap-3 mb-6">
          {FONTS.map(font => (
            <button
              key={font.value}
              onClick={() => setVisual('fontFamily', font.value)}
              className={`flex flex-col p-3 md:p-4 rounded-xl transition-all border text-left ${
                visual.fontFamily === font.value
                  ? 'border-zinc-900 bg-zinc-50 shadow-md'
                  : 'border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              <span className="text-base md:text-lg font-bold mb-1" style={{ fontFamily: font.value }}>{font.label}</span>
              <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-zinc-400">{font.style}</span>
            </button>
          ))}
        </div>

        {/* Font Size */}
        <div className="flex gap-1.5 md:gap-2 p-1.5 bg-[#F4F6F7] rounded-full w-full sm:w-fit overflow-x-auto">
          {FONT_SIZES.map(size => (
            <button
              key={size.value}
              onClick={() => setVisual('fontSize', size.value)}
              className={`flex-1 sm:flex-none px-4 md:px-5 py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap cursor-pointer ${
                visual.fontSize === size.value
                  ? 'bg-[#1A1C1E] text-white shadow-xs'
                  : 'text-[#5A6068] hover:text-[#1A1C1E]'
              }`}
            >
              {size.label}
            </button>
          ))}
        </div>
      </div>

      {/* Template Gallery (110+ Free Templates) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display-tight text-2xl uppercase tracking-tight text-[#1A1C1E]">Template Gallery</h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF3F4] text-[#58828B]">
                <Sparkles className="w-3 h-3" /> {TEMPLATES_CATALOG.length} Free Templates
              </span>
            </div>
            <p className="text-xs text-[#5A6068]">Click any template to apply its layout, colors, and typography live.</p>
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#E8ECEF] rounded-xl focus:outline-none focus:border-[#58828B]"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                category === cat
                  ? 'bg-[#1A1C1E] text-white shadow-xs'
                  : 'bg-white text-[#5A6068] border border-[#E8ECEF] hover:border-[#58828B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid of Templates (Real Live Scaled Previews, paginated for smooth performance) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.slice(0, visibleCount).map((tpl) => {
            const isSelected = activeTemplate === tpl.id;
            const cardVisual = {
              ...visual,
              accentColor: tpl.accentColor,
              fontFamily: tpl.fontFamily,
              fontSize: tpl.fontSize,
            };
            return (
              <div
                key={tpl.id}
                onClick={() => handleSelectTemplate(tpl)}
                className={`group cursor-pointer rounded-2xl p-1 transition-all duration-200 ${
                  isSelected ? 'bg-[#58828B] ring-2 ring-[#58828B]/30' : 'bg-transparent hover:bg-zinc-200/50'
                }`}
              >
                <div className="bg-white rounded-xl p-3 border border-[#E8ECEF] h-full flex flex-col">
                  <div className="aspect-[3/4] bg-zinc-50 rounded-lg mb-2.5 relative overflow-hidden border border-zinc-100">
                    <div className="w-[794px] origin-top-left pointer-events-none" style={{ transform: 'scale(0.24)' }}>
                      <ResumeOutput data={resumeData} template={tpl.id} visual={cardVisual} isMock />
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#58828B] text-white flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-zinc-900 text-xs truncate">{tpl.name}</h4>
                    <div className="flex items-center justify-between gap-1 mt-0.5">
                      <span className="text-[9px] font-semibold text-zinc-400 truncate">{tpl.variant}</span>
                      <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10" style={{ backgroundColor: tpl.accentColor }} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {visibleCount < filteredTemplates.length && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 12)}
              className="px-6 py-2.5 rounded-full bg-[#1A1C1E] hover:bg-black text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Show More Templates ({filteredTemplates.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisualEngine;
