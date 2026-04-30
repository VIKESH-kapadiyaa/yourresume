import React from 'react';
import DenseResumeTemplate from './DenseResumeTemplate';

const ResumeOutput = ({ data, template, visual = {}, isMock = false }) => {
  const { personalInfo, summary, experience, education, skills } = data;

  // Use the dense template as default and for 'dense' template
  if (template === 'dense') {
    return <DenseResumeTemplate data={data} visual={visual} />;
  }

  const accentColor = visual.accentColor || '#18181b';
  const fontFamily = visual.fontFamily || 'Inter';
  const fontSize = visual.fontSize || 'base';
  const sizeScale = fontSize === 'compact' ? 0.9 : fontSize === 'comfortable' ? 1.1 : 1;

  const styles = {
    apex: {
      wrapper: `p-16 text-[#1a1a1a]`,
      header: "text-center mb-10",
      name: "text-4xl font-black tracking-tighter uppercase mb-2",
      section: "mb-4 text-xs font-bold uppercase tracking-[0.2em] pt-4 pb-1",
      sectionBorder: `border-b-2`,
      bullet: "text-[13px] leading-relaxed mb-1"
    },
    executive: {
      wrapper: `p-16 text-[#1c1917]`,
      header: "pl-8 mb-10",
      headerBorder: `border-l-8`,
      name: "text-4xl font-bold tracking-tight mb-1",
      section: "mb-4 font-bold italic text-lg pt-6 pb-1",
      sectionBorder: `border-b`,
      bullet: "text-[14px] leading-relaxed mb-1 list-none italic"
    },
    academic: {
      wrapper: `p-16 text-black leading-tight`,
      header: "text-center pb-6 mb-8",
      headerBorder: `border-double border-b-4 border-black`,
      name: "text-3xl font-medium tracking-wide mb-1",
      section: "text-center text-sm font-bold uppercase py-1 my-6 tracking-widest",
      sectionBorder: `border-y border-black`,
      bullet: "text-[12px] leading-snug mb-2"
    },
    classic: {
      wrapper: `p-16 text-[#1a1a1a]`,
      header: "mb-10",
      name: "text-3xl font-bold tracking-tight mb-2",
      section: "mb-4 text-sm font-bold uppercase tracking-widest pt-4 pb-1",
      sectionBorder: `border-b`,
      bullet: "text-[13px] leading-relaxed mb-1"
    }
  };

  const s = styles[template] || styles.apex;

  // Handle both old format (array) and new format (object) for skills
  const skillsList = Array.isArray(skills)
    ? skills
    : Object.values(skills || {}).flatMap(v => v.split(',').map(s => s.trim())).filter(Boolean);

  return (
    <div
      className={`preview-content h-full ${s.wrapper}`}
      style={{
        fontFamily: `'${fontFamily}', sans-serif`,
        fontSize: `${sizeScale}em`,
      }}
    >
      <header
        className={`${s.header} ${s.headerBorder || ''}`}
        style={s.headerBorder?.includes('border-l') ? { borderLeftColor: accentColor } : undefined}
      >
        <h1 className={s.name} style={{ color: template === 'executive' ? accentColor : undefined }}>
          {personalInfo.fullName}
        </h1>
        <p className="text-[12px] font-bold text-zinc-500 uppercase tracking-widest">{personalInfo.role}</p>
        <div className="flex justify-center gap-4 text-[10px] mt-4 font-medium text-zinc-400 flex-wrap">
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.email && <><span>•</span><span>{personalInfo.email}</span></>}
          {personalInfo.phone && <><span>•</span><span>{personalInfo.phone}</span></>}
          {personalInfo.linkedin && <><span>•</span><span>{personalInfo.linkedin}</span></>}
        </div>
      </header>

      {summary && (
        <section>
          <h2
            className={`${s.section} ${s.sectionBorder || ''}`}
            style={{ borderColor: accentColor, color: template === 'executive' ? accentColor : undefined }}
          >
            Executive Profile
          </h2>
          <p className="text-[13px] text-justify leading-relaxed mb-6">{summary}</p>
        </section>
      )}

      <section>
        <h2
          className={`${s.section} ${s.sectionBorder || ''}`}
          style={{ borderColor: accentColor, color: template === 'executive' ? accentColor : undefined }}
        >
          Professional Experience
        </h2>
        {experience.map(exp => (
          <div key={exp.id} className="mb-6">
            <div className="flex justify-between items-baseline mb-2">
              <span className="font-black text-sm uppercase">{exp.company}</span>
              <span className="text-[11px] font-bold italic text-zinc-400">{exp.dates}</span>
            </div>
            {exp.role && (
              <div className="text-[12px] font-bold text-zinc-600 mb-2 italic">{exp.role}</div>
            )}
            <ul className="space-y-2">
              {exp.bullets.map((b, i) => (
                b && <li key={i} className={s.bullet}>• {b}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2
          className={`${s.section} ${s.sectionBorder || ''}`}
          style={{ borderColor: accentColor, color: template === 'executive' ? accentColor : undefined }}
        >
          Education
        </h2>
        {education.map(edu => (
          <div key={edu.id} className="flex justify-between mb-2">
            <span className="text-[13px] font-bold">
              {edu.school} — <span className="font-medium italic">{edu.degree}</span>
            </span>
            <span className="text-[11px] text-zinc-400">{edu.dates || edu.year}</span>
          </div>
        ))}
      </section>

      <section>
        <h2
          className={`${s.section} ${s.sectionBorder || ''}`}
          style={{ borderColor: accentColor, color: template === 'executive' ? accentColor : undefined }}
        >
          Core Expertise
        </h2>
        <div className="flex flex-wrap gap-2">
          {skillsList.map((skill, i) => (
            <span
              key={i}
              className="text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-tighter"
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
      </section>

      {!isMock && (
        <div className="mt-20 pt-10 border-t border-zinc-50 text-[8px] text-center text-zinc-300 uppercase tracking-widest">
          Rendered by Lexicon Premium Engine (XeLaTeX-v4) — Generated {new Date().toLocaleDateString()}
        </div>
      )}
    </div>
  );
};

export default ResumeOutput;
