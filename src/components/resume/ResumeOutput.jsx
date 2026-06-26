import React from 'react';
import DenseResumeTemplate from './DenseResumeTemplate';

const ResumeOutput = ({ data, template, visual = {}, isMock = false }) => {
  const { personalInfo, summary, experience, education, skills, projects, achievements } = data;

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
    }
  };

  const s = styles[template] || styles.apex;

  // Handle both old format (array) and new format (object) for skills
  const skillsList = Array.isArray(skills)
    ? skills
    : Object.values(skills || {}).flatMap(v => v.split(',').map(s => s.trim())).filter(Boolean);

  // Check if skills is an object (categorized)
  const isSkillsObject = skills && typeof skills === 'object' && !Array.isArray(skills);

  const renderSectionHeader = (title) => (
    <h2
      className={`${s.section} ${s.sectionBorder || ''}`}
      style={{ borderColor: accentColor, color: template === 'executive' ? accentColor : undefined }}
    >
      {title}
    </h2>
  );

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
        <div className="flex justify-center gap-[16px] text-[10px] mt-[16px] font-medium text-zinc-400 flex-wrap">
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.email && <><span>•</span><span>{personalInfo.email}</span></>}
          {personalInfo.phone && <><span>•</span><span>{personalInfo.phone}</span></>}
          {personalInfo.linkedin && <><span>•</span><span>{personalInfo.linkedin}</span></>}
          {personalInfo.github && <><span>•</span><span>{personalInfo.github}</span></>}
          {personalInfo.website && <><span>•</span><span>{personalInfo.website}</span></>}
        </div>
      </header>

      {/* Summary / Executive Profile */}
      {summary && (
        <section>
          {renderSectionHeader('Executive Profile')}
          <p className="text-[13px] text-justify leading-[1.6] mb-[24px]">{summary}</p>
        </section>
      )}

      {/* Professional Experience */}
      {experience && experience.length > 0 && (
        <section>
          {renderSectionHeader('Professional Experience')}
          {experience.map(exp => (
            <div key={exp.id} className="mb-[24px]">
              <div className="flex justify-between items-baseline mb-[8px]">
                <span className="font-black text-[14px] leading-[20px] uppercase">{exp.company}</span>
                <span className="text-[11px] font-bold italic text-zinc-400">{exp.dates}</span>
              </div>
              {exp.role && (
                <div className="text-[12px] font-bold text-zinc-600 mb-[8px] italic">{exp.role}</div>
              )}
              {exp.bullets && exp.bullets.length > 0 && (
                <ul className="space-y-[8px]">
                  {exp.bullets.map((b, i) => (
                    b && <li key={i} className={s.bullet}>• {b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section>
          {renderSectionHeader('Projects')}
          {projects.map(proj => (
            <div key={proj.id} className="mb-[24px]">
              <div className="flex justify-between items-baseline mb-[8px]">
                <span className="font-black text-[14px] leading-[20px]">{proj.name}</span>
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
                    b && <li key={i} className={s.bullet}>• {b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section>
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
      )}

      {/* Skills - Categorized format */}
      {isSkillsObject && Object.keys(skills).length > 0 && (
        <section>
          {renderSectionHeader('Core Expertise')}
          <div className="space-y-[8px]">
            {Object.entries(skills).map(([category, value]) => (
              <div key={category} className="text-[12px]">
                <span className="font-bold" style={{ color: accentColor }}>{category}: </span>
                <span className="text-zinc-600">{value}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills - Array format (legacy) */}
      {Array.isArray(skills) && skillsList.length > 0 && (
        <section>
          {renderSectionHeader('Core Expertise')}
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
        </section>
      )}

      {/* Achievements */}
      {achievements && achievements.length > 0 && achievements.some(a => a && a.trim()) && (
        <section>
          {renderSectionHeader('Achievements & Leadership')}
          <ul className="space-y-[8px]">
            {achievements.map((ach, i) => (
              ach && ach.trim() && <li key={i} className={s.bullet}>• {ach}</li>
            ))}
          </ul>
        </section>
      )}

      {!isMock && (
        <div className="mt-[80px] pt-[40px] border-t border-zinc-50 text-[8px] text-center text-zinc-300 uppercase tracking-widest">
          Rendered by Lexicon Premium Engine (XeLaTeX-v4) — Generated {new Date().toLocaleDateString()}
        </div>
      )}
    </div>
  );
};

export default ResumeOutput;
