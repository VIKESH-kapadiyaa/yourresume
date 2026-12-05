import DenseResumeTemplate from './DenseResumeTemplate';
import { getTemplateById } from '../../data/templatesCatalog';

const formatText = (text) => {
  if (typeof text !== 'string') return text;
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
};

const ResumeOutput = ({ data, template, visual = {}, isMock = false }) => {
  const { personalInfo, summary, experience, education, skills, projects, achievements } = data;
  const tplMeta = getTemplateById(template);
  const layout = tplMeta?.layout || template || 'dense';

  const effectiveVisual = {
    ...visual,
    accentColor: visual.accentColor || tplMeta?.accentColor || '#18181b',
    fontFamily: visual.fontFamily || tplMeta?.fontFamily || 'Inter',
    fontSize: visual.fontSize || tplMeta?.fontSize || 'base',
  };

  // Use the dense template for dense layout
  if (layout === 'dense') {
    return <DenseResumeTemplate data={data} visual={effectiveVisual} />;
  }

  const accentColor = effectiveVisual.accentColor;
  const fontFamily = effectiveVisual.fontFamily;
  const fontSize = effectiveVisual.fontSize;
  const sizeScale = fontSize === 'compact' ? 0.9 : fontSize === 'comfortable' ? 1.1 : 1;
  const photoSize = visual.photoSize || 72;
  const photoRadius = visual.photoShape === 'circle' ? '9999px' : visual.photoShape === 'square' ? '2px' : '8px';
  const photoPosition = visual.photoPosition || 'right';
  const photoFocus = visual.photoFocus || 'center';
  const photoZoom = visual.photoZoom || 1;
  const shortLinks = visual.shortLinks !== false;
  const toUrl = (val) => (/^https?:\/\//i.test(val) ? val : `https://${val}`);

  const styles = {
    apex: {
      wrapper: `p-[64px] text-[#1a1a1a]`,
      header: "text-center mb-[40px]",
      name: "text-[36px] leading-[40px] font-black tracking-tighter uppercase mb-[8px]",
      section: "mb-[16px] text-[12px] leading-[16px] font-bold uppercase tracking-[0.2em] pt-[16px] pb-[4px]",
      sectionBorder: `border-b-2`,
      bullet: "text-[13px] leading-[1.6] mb-[4px]"
    },
    executive: {
      wrapper: `p-[64px] text-[#1c1917]`,
      header: "pl-[32px] mb-[40px]",
      headerBorder: `border-l-8`,
      name: "text-[36px] leading-[40px] font-bold tracking-tight mb-[4px]",
      section: "mb-[16px] font-bold italic text-[18px] leading-[28px] pt-[24px] pb-[4px]",
      sectionBorder: `border-b`,
      bullet: "text-[14px] leading-[1.6] mb-[4px] list-none italic"
    },
    academic: {
      wrapper: `p-[64px] text-black leading-tight`,
      header: "text-center pb-[24px] mb-[32px]",
      headerBorder: `border-double border-b-4 border-black`,
      name: "text-[30px] leading-[36px] font-medium tracking-wide mb-[4px]",
      section: "text-center text-[14px] leading-[20px] font-bold uppercase py-[4px] my-[24px] tracking-widest",
      sectionBorder: `border-y border-black`,
      bullet: "text-[12px] leading-snug mb-[8px]"
    },
    classic: {
      wrapper: `p-[64px] text-[#1a1a1a]`,
      header: "mb-[40px]",
      name: "text-[30px] leading-[36px] font-bold tracking-tight mb-[8px]",
      section: "mb-[16px] text-[14px] leading-[20px] font-bold uppercase tracking-widest pt-[16px] pb-[4px]",
      sectionBorder: `border-b`,
      bullet: "text-[13px] leading-[1.6] mb-[4px]"
    },
    'minimal-swiss': {
      wrapper: `p-[56px] text-[#18181b]`,
      header: "mb-[32px] pb-[20px] border-b border-zinc-200",
      name: "text-[32px] leading-[36px] font-extrabold tracking-tight mb-[6px]",
      section: "mb-[12px] text-[11px] font-black uppercase tracking-[0.22em] pt-[14px] pb-[4px]",
      sectionBorder: `border-b border-zinc-200`,
      bullet: "text-[12.5px] leading-[1.55] mb-[4px]"
    },
    'tech-grid': {
      wrapper: `p-[52px] text-[#0f172a]`,
      header: "mb-[28px] pb-[16px] border-b-2",
      name: "text-[28px] leading-[34px] font-black tracking-tight uppercase mb-[6px]",
      section: "mb-[12px] text-[12px] font-extrabold uppercase tracking-[0.14em] pt-[12px] pb-[4px]",
      sectionBorder: `border-b`,
      bullet: "text-[12.5px] leading-[1.5] mb-[4px]"
    },
    'top-banner': {
      wrapper: `text-[#18181b]`,
      header: "px-[48px] py-[36px] mb-[28px] text-white",
      name: "text-[32px] leading-[36px] font-black tracking-tight uppercase mb-[6px] text-white",
      section: "mb-[14px] text-[12px] font-extrabold uppercase tracking-[0.16em] pt-[12px] pb-[4px]",
      sectionBorder: `border-b-2`,
      bullet: "text-[12.5px] leading-[1.55] mb-[4px]"
    },
  };

  const s = styles[layout] || styles.apex;

  // Handle both old format (array) and new format (object) for skills
  const skillsList = Array.isArray(skills)
    ? skills
    : Object.values(skills || {}).flatMap(v => v.split(',').map(s => s.trim())).filter(Boolean);

  // Check if skills is an object (categorized)
  const isSkillsObject = skills && typeof skills === 'object' && !Array.isArray(skills);

  const isEmpty =
    !personalInfo.fullName &&
    !personalInfo.role &&
    !personalInfo.email &&
    !personalInfo.phone &&
    !personalInfo.location &&
    !personalInfo.linkedin &&
    !personalInfo.github &&
    !personalInfo.website &&
    !summary?.trim() &&
    (!education || education.length === 0) &&
    (!experience || experience.length === 0) &&
    (!projects || projects.length === 0) &&
    skillsList.length === 0 &&
    (!achievements || !achievements.some(a => a && a.trim()));

  if (isEmpty) {
    return (
      <div
        className="bg-white text-zinc-400 flex flex-col items-center justify-center text-center p-[48px]"
        style={{ fontFamily: `'${fontFamily}', sans-serif`, minHeight: '1050px' }}
      >
        <p className="text-[16px] font-bold text-zinc-600 mb-2">Your Resume Preview</p>
        <p className="text-[12px] text-zinc-400 max-w-[320px] leading-relaxed">
          Upload an existing resume in Smart Import or fill in your details in Master Content to see it rendered live here.
        </p>
      </div>
    );
  }

  const renderSectionHeader = (title) => (
    <h2
      className={`${s.section} ${s.sectionBorder || ''}`}
      style={{ borderColor: accentColor, color: layout === 'executive' || layout === 'top-banner' || layout === 'tech-grid' ? accentColor : undefined }}
    >
      {title}
    </h2>
  );

  // Two-column Sidebar layouts (FlowCV style)
  if (layout === 'sidebar-left' || layout === 'sidebar-right') {
    const sidebarContent = (
      <aside
        className="w-[33%] shrink-0 p-[28px] flex flex-col gap-[20px]"
        style={{ backgroundColor: `${accentColor}10`, borderColor: `${accentColor}25` }}
      >
        {personalInfo.photo && (
          <div className="flex justify-center">
            <div
              className="overflow-hidden border-2 shadow-sm shrink-0"
              style={{
                width: `${photoSize + 16}px`,
                height: `${photoSize + 16}px`,
                borderRadius: visual.photoShape === 'square' ? '4px' : visual.photoShape === 'rounded' ? '12px' : '9999px',
                borderColor: accentColor,
              }}
            >
              <img
                src={personalInfo.photo}
                alt={personalInfo.fullName || 'Profile'}
                className="w-full h-full object-cover"
                style={{ objectPosition: photoFocus, transform: `scale(${photoZoom})` }}
              />
            </div>
          </div>
        )}
        <div>
          <h3 className="text-[11px] font-black uppercase tracking-widest mb-[8px]" style={{ color: accentColor }}>
            Contact
          </h3>
          <div className="space-y-[4px] text-[10.5px] text-zinc-700 break-words">
            {personalInfo.email && <div><a href={`mailto:${personalInfo.email}`} className="underline">{personalInfo.email}</a></div>}
            {personalInfo.phone && <div>{personalInfo.phone}</div>}
            {personalInfo.location && <div>{personalInfo.location}</div>}
            {personalInfo.linkedin && <div><a href={toUrl(personalInfo.linkedin)} target="_blank" rel="noopener noreferrer" className="underline font-semibold" style={{ color: accentColor }}>{shortLinks ? 'LinkedIn' : personalInfo.linkedin}</a></div>}
            {personalInfo.github && <div><a href={toUrl(personalInfo.github)} target="_blank" rel="noopener noreferrer" className="underline font-semibold" style={{ color: accentColor }}>{shortLinks ? 'GitHub' : personalInfo.github}</a></div>}
            {personalInfo.website && <div><a href={toUrl(personalInfo.website)} target="_blank" rel="noopener noreferrer" className="underline font-semibold" style={{ color: accentColor }}>{shortLinks ? 'Website' : personalInfo.website}</a></div>}
          </div>
        </div>

        {education && education.length > 0 && (
          <div>
            <h3 className="text-[11px] font-black uppercase tracking-widest mb-[8px]" style={{ color: accentColor }}>
              Education
            </h3>
            <div className="space-y-[10px]">
              {education.map((edu) => (
                <div key={edu.id} className="text-[10.5px]">
                  <div className="font-bold text-zinc-900">{edu.degree || edu.school}</div>
                  {edu.degree && edu.school && <div className="text-zinc-600">{edu.school}</div>}
                  <div className="text-zinc-500 text-[9.5px]">
                    {[edu.year || edu.dates, edu.grade].filter(Boolean).join(' • ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {((isSkillsObject && Object.keys(skills).length > 0) || (Array.isArray(skills) && skillsList.length > 0)) && (
          <div>
            <h3 className="text-[11px] font-black uppercase tracking-widest mb-[8px]" style={{ color: accentColor }}>
              Skills
            </h3>
            {isSkillsObject ? (
              <div className="space-y-[6px]">
                {Object.entries(skills).map(([cat, val]) => (
                  <div key={cat} className="text-[10.5px]">
                    <div className="font-bold text-zinc-800">{cat}</div>
                    <div className="text-zinc-600">{val}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-[4px]">
                {skillsList.map((sk, i) => (
                  <span key={i} className="text-[9.5px] font-semibold px-[6px] py-[2px] rounded bg-white text-zinc-700 border border-zinc-200">
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </aside>
    );

    const mainContent = (
      <main className="flex-1 p-[32px]">
        <div className="flex items-center justify-between gap-4 pb-[16px] mb-[18px] border-b-2" style={{ borderColor: accentColor }}>
          <div>
            <h1 className="text-[28px] leading-[32px] font-black tracking-tight uppercase" style={{ color: accentColor }}>
              {personalInfo.fullName}
            </h1>
            {personalInfo.role && (
              <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mt-[4px]">{personalInfo.role}</p>
            )}
          </div>
          {personalInfo.logo && (
            <img src={personalInfo.logo} alt="Logo" className="w-[48px] h-[48px] object-contain shrink-0" />
          )}
        </div>

        {summary && (
          <section className="mb-[18px]">
            <h2 className="text-[11px] font-black uppercase tracking-widest mb-[6px]" style={{ color: accentColor }}>Profile</h2>
            <p className="text-[11.5px] leading-[1.55] text-zinc-700 text-justify">{formatText(summary)}</p>
          </section>
        )}

        {experience && experience.length > 0 && (
          <section className="mb-[18px]">
            <h2 className="text-[11px] font-black uppercase tracking-widest mb-[8px]" style={{ color: accentColor }}>Experience</h2>
            {experience.map((exp) => (
              <div key={exp.id} className="mb-[12px]">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-[12px] text-zinc-900">{formatText(exp.role)}{exp.company ? ` — ${exp.company}` : ''}</span>
                  <span className="text-[10px] font-semibold text-zinc-500 shrink-0 ml-2">{exp.dates}</span>
                </div>
                {exp.bullets?.length > 0 && (
                  <ul className="mt-[4px] space-y-[3px]">
                    {exp.bullets.map((b, i) => b && <li key={i} className="text-[11px] leading-[1.45] text-zinc-700">• {formatText(b)}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {projects && projects.length > 0 && (
          <section className="mb-[18px]">
            <h2 className="text-[11px] font-black uppercase tracking-widest mb-[8px]" style={{ color: accentColor }}>Projects</h2>
            {projects.map((proj) => (
              <div key={proj.id} className="mb-[10px]">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-[12px] text-zinc-900">{formatText(proj.name)}</span>
                  {proj.technologies && <span className="text-[9.5px] text-zinc-500">{proj.technologies}</span>}
                </div>
                {proj.bullets?.length > 0 && (
                  <ul className="mt-[3px] space-y-[3px]">
                    {proj.bullets.map((b, i) => b && <li key={i} className="text-[11px] leading-[1.45] text-zinc-700">• {formatText(b)}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {achievements && achievements.length > 0 && achievements.some((a) => a && a.trim()) && (
          <section>
            <h2 className="text-[11px] font-black uppercase tracking-widest mb-[6px]" style={{ color: accentColor }}>Certifications &amp; Awards</h2>
            <ul className="space-y-[3px]">
              {achievements.map((ach, i) => ach && ach.trim() && <li key={i} className="text-[11px] leading-[1.45] text-zinc-700">• {formatText(ach)}</li>)}
            </ul>
          </section>
        )}
      </main>
    );

    return (
      <div
        className="preview-content min-h-full bg-white text-[#18181b] flex"
        style={{ fontFamily: `'${fontFamily}', sans-serif`, fontSize: `${sizeScale}em` }}
      >
        {layout === 'sidebar-left' ? (
          <>
            {sidebarContent}
            {mainContent}
          </>
        ) : (
          <>
            {mainContent}
            {sidebarContent}
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className={`preview-content h-max min-h-full ${s.wrapper}`}
      style={{
        fontFamily: `'${fontFamily}', sans-serif`,
        fontSize: `${sizeScale}em`,
      }}
    >
      <header
        className={`${s.header} ${s.headerBorder || ''}`}
        style={{
          ...(s.headerBorder?.includes('border-l') ? { borderLeftColor: accentColor } : {}),
          ...(layout === 'top-banner' ? { backgroundColor: accentColor } : {}),
          ...(layout === 'tech-grid' ? { borderBottomColor: accentColor } : {}),
        }}
      >
        <div className={personalInfo.photo || personalInfo.logo ? 'flex items-center justify-between gap-[16px] text-left' : ''}>
          {personalInfo.photo && photoPosition === 'left' && (
            <div
              className="overflow-hidden border border-zinc-200 shrink-0"
              style={{ width: `${photoSize}px`, height: `${photoSize}px`, borderRadius: photoRadius }}
            >
              <img
                src={personalInfo.photo}
                alt={personalInfo.fullName || 'Profile'}
                className="w-full h-full object-cover"
                style={{ objectPosition: photoFocus, transform: `scale(${photoZoom})` }}
              />
            </div>
          )}
          {personalInfo.logo && !(personalInfo.photo && photoPosition === 'left') && (
            <img src={personalInfo.logo} alt="Logo" className="w-[52px] h-[52px] object-contain shrink-0 bg-white/90 rounded p-1" />
          )}
          <div className={personalInfo.photo || personalInfo.logo ? 'flex-1' : ''}>
            <h1 className={s.name} style={{ color: layout === 'executive' ? accentColor : layout === 'top-banner' ? '#ffffff' : undefined }}>
              {personalInfo.fullName}
            </h1>
            <p className={`text-[12px] font-bold uppercase tracking-widest ${layout === 'top-banner' ? 'text-white/80' : 'text-zinc-500'}`}>{personalInfo.role}</p>
            <div className={`flex ${personalInfo.photo || personalInfo.logo ? 'justify-start' : 'justify-center'} gap-[16px] text-[10px] mt-[16px] font-medium flex-wrap ${layout === 'top-banner' ? 'text-white/90' : 'text-zinc-400'}`}>
              {personalInfo.location && <span>{personalInfo.location}</span>}
              {personalInfo.email && <><span>•</span><a href={`mailto:${personalInfo.email}`} className="underline">{personalInfo.email}</a></>}
              {personalInfo.phone && <><span>•</span><span>{personalInfo.phone}</span></>}
              {personalInfo.linkedin && <><span>•</span><a href={toUrl(personalInfo.linkedin)} target="_blank" rel="noopener noreferrer" className="underline font-semibold" style={{ color: layout === 'top-banner' ? '#ffffff' : accentColor }}>{shortLinks ? 'LinkedIn' : personalInfo.linkedin}</a></>}
              {personalInfo.github && <><span>•</span><a href={toUrl(personalInfo.github)} target="_blank" rel="noopener noreferrer" className="underline font-semibold" style={{ color: layout === 'top-banner' ? '#ffffff' : accentColor }}>{shortLinks ? 'GitHub' : personalInfo.github}</a></>}
              {personalInfo.website && <><span>•</span><a href={toUrl(personalInfo.website)} target="_blank" rel="noopener noreferrer" className="underline font-semibold" style={{ color: layout === 'top-banner' ? '#ffffff' : accentColor }}>{shortLinks ? 'Website' : personalInfo.website}</a></>}
            </div>
          </div>
          {personalInfo.photo && photoPosition !== 'left' && (
            <div
              className="overflow-hidden border border-zinc-200 shrink-0"
              style={{ width: `${photoSize}px`, height: `${photoSize}px`, borderRadius: photoRadius }}
            >
              <img
                src={personalInfo.photo}
                alt={personalInfo.fullName || 'Profile'}
                className="w-full h-full object-cover"
                style={{ objectPosition: photoFocus, transform: `scale(${photoZoom})` }}
              />
            </div>
          )}
        </div>
      </header>
      <div className={layout === 'top-banner' ? 'px-[48px] pb-[40px]' : ''}>

      {((data.sectionOrder && data.sectionOrder.length > 0)
        ? data.sectionOrder
        : ['summary', 'experience', 'projects', 'education', 'skills', 'achievements']
      ).map((sectionKey) => {
        if (sectionKey === 'summary' && summary) {
          return (
            <section key="summary">
              {renderSectionHeader('Executive Profile')}
              <p className="text-[13px] text-justify leading-[1.6] mb-[24px]">{formatText(summary)}</p>
            </section>
          );
        }
        if (sectionKey === 'experience' && experience && experience.length > 0) {
          return (
            <section key="experience">
              {renderSectionHeader('Professional Experience')}
              {experience.map(exp => (
                <div key={exp.id} className="mb-[24px]">
                  <div className="flex justify-between items-baseline mb-[8px]">
                    <span className="font-black text-[14px] leading-[20px] uppercase">{exp.company}</span>
                    <span className="text-[11px] font-bold italic text-zinc-400">{exp.dates}</span>
                  </div>
                  {exp.role && (
                    <div className="text-[12px] font-bold text-zinc-600 mb-[8px] italic">{formatText(exp.role)}</div>
                  )}
                  {exp.bullets && exp.bullets.length > 0 && (
                    <ul className="space-y-[8px]">
                      {exp.bullets.map((b, i) => (
                        b && <li key={i} className={s.bullet}>• {formatText(b)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          );
        }
        if (sectionKey === 'projects' && projects && projects.length > 0) {
          return (
            <section key="projects">
              {renderSectionHeader('Projects')}
              {projects.map(proj => (
                <div key={proj.id} className="mb-[24px]">
                  <div className="flex justify-between items-baseline mb-[8px]">
                    <span className="font-black text-[14px] leading-[20px]">{formatText(proj.name)}</span>
                    {proj.technologies && (
                      <span className="text-[10px] font-bold text-zinc-400 italic truncate max-w-[200px]">{proj.technologies}</span>
                    )}
                  </div>
                  {proj.link && (
                    <div className="text-[10px] mb-[4px]" style={{ color: accentColor }}>{proj.link}</div>
                  )}
                  {proj.bullets && proj.bullets.length > 0 && (
                    <ul className="space-y-[8px]">
                      {proj.bullets.map((b, i) => (
                        b && <li key={i} className={s.bullet}>• {formatText(b)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          );
        }
        if (sectionKey === 'education' && education && education.length > 0) {
          return (
            <section key="education">
              {renderSectionHeader('Education')}
              {education.map(edu => (
                <div key={edu.id} className="flex justify-between mb-[12px]">
                  <div>
                    <span className="text-[13px] font-bold">{edu.school}</span>
                    {edu.degree && (
                      <span className="text-[13px] font-medium italic"> — {edu.degree}</span>
                    )}
                    {edu.grade && (
                      <span className="text-[11px] text-zinc-400 ml-[8px]">({edu.grade})</span>
                    )}
                  </div>
                  <span className="text-[11px] text-zinc-400 shrink-0 ml-[16px]">{edu.dates || edu.year}</span>
                </div>
              ))}
            </section>
          );
        }
        if (sectionKey === 'skills' && ((isSkillsObject && Object.keys(skills).length > 0) || (Array.isArray(skills) && skillsList.length > 0))) {
          return (
            <section key="skills">
              {renderSectionHeader('Core Expertise')}
              {isSkillsObject ? (
                <div className="space-y-[8px]">
                  {Object.entries(skills).map(([category, value]) => (
                    <div key={category} className="text-[12px]">
                      <span className="font-bold" style={{ color: accentColor }}>{category}: </span>
                      <span className="text-zinc-600">{value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-[8px]">
                  {skillsList.map((skill, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-bold px-[8px] py-[2px] rounded uppercase tracking-tighter"
                      style={{
                        border: `1px solid ${accentColor}20`,
                        color: accentColor,
                        backgroundColor: `${accentColor}08`,
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>
          );
        }
        if (sectionKey === 'achievements' && achievements && achievements.length > 0 && achievements.some(a => a && a.trim())) {
          return (
            <section key="achievements">
              {renderSectionHeader('Achievements & Leadership')}
              <ul className="space-y-[8px]">
                {achievements.map((ach, i) => (
                  ach && ach.trim() && <li key={i} className={s.bullet}>• {formatText(ach)}</li>
                ))}
              </ul>
            </section>
          );
        }
        return null;
      })}
      </div>

      {!isMock && (
        <div className="mt-[80px] pt-[40px] border-t border-zinc-50 text-[8px] text-center text-zinc-300 uppercase tracking-widest">
          Rendered by Lexicon Premium Engine (XeLaTeX-v4) — Generated {new Date().toLocaleDateString()}
        </div>
      )}
    </div>
  );
};

export default ResumeOutput;
