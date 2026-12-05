import React from 'react';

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

/**
 * Dense academic/professional resume template matching the provided format.
 * Single-column, tight spacing, bold section headers with horizontal rules.
 * Supports: education table, experience, projects, categorized skills, achievements.
 */
const DenseResumeTemplate = ({ data, visual = {} }) => {
  const { personalInfo, summary, education, experience, projects, skills, achievements } = data;
  const accentColor = visual.accentColor || '#1a56db';
  const fontFamily = visual.fontFamily || 'Inter';
  const fontSize = visual.fontSize || 'base';
  const baseFontSize = fontSize === 'compact' ? '9.5px' : fontSize === 'comfortable' ? '11.5px' : '10.5px';
  const nameFontSize = fontSize === 'compact' ? '18px' : fontSize === 'comfortable' ? '22px' : '20px';
  const photoSize = visual.photoSize || 64;
  const photoRadius = visual.photoShape === 'circle' ? '9999px' : visual.photoShape === 'square' ? '2px' : '6px';
  const photoPosition = visual.photoPosition || 'right';
  const photoFocus = visual.photoFocus || 'center';
  const photoZoom = visual.photoZoom || 1;

  const shortLinks = visual.shortLinks !== false;
  const toUrl = (val) => (/^https?:\/\//i.test(val) ? val : `https://${val}`);

  // Contact items with clickable hrefs and optional short labels
  const contactItems = [
    personalInfo.email ? { label: personalInfo.email, href: `mailto:${personalInfo.email}`, isLink: true } : null,
    personalInfo.phone ? { label: personalInfo.phone, href: null, isLink: false } : null,
    personalInfo.linkedin ? { label: shortLinks ? 'LinkedIn' : personalInfo.linkedin, href: toUrl(personalInfo.linkedin), isLink: true } : null,
    personalInfo.github ? { label: shortLinks ? 'GitHub' : personalInfo.github, href: toUrl(personalInfo.github), isLink: true } : null,
    personalInfo.website ? { label: shortLinks ? 'Website' : personalInfo.website, href: toUrl(personalInfo.website), isLink: true } : null,
    personalInfo.location ? { label: personalInfo.location, href: null, isLink: false } : null,
  ].filter(Boolean);

  const isEmpty =
    !personalInfo.fullName &&
    contactItems.length === 0 &&
    !summary?.trim() &&
    (!education || education.length === 0) &&
    (!experience || experience.length === 0) &&
    (!projects || projects.length === 0) &&
    (!skills || (Array.isArray(skills) ? skills.length === 0 : Object.keys(skills).length === 0)) &&
    (!achievements || !achievements.some(a => a && a.trim()));

  if (isEmpty) {
    return (
      <div
        className="bg-white text-zinc-400 flex flex-col items-center justify-center text-center"
        style={{
          fontFamily: `'${fontFamily}', 'Segoe UI', Arial, sans-serif`,
          minHeight: '1050px',
          padding: '48px 32px',
        }}
      >
        <p style={{ fontSize: '16px', fontWeight: 700, color: '#52525b', marginBottom: '8px' }}>
          Your Resume Preview
        </p>
        <p style={{ fontSize: '12px', color: '#a1a1aa', maxWidth: '320px', lineHeight: 1.5 }}>
          Upload an existing resume in Smart Import or fill in your details in Master Content to see it rendered live here.
        </p>
      </div>
    );
  }

  const sectionOrder = (data.sectionOrder && data.sectionOrder.length > 0)
    ? data.sectionOrder
    : ['summary', 'education', 'experience', 'projects', 'skills', 'achievements'];

  const sections = {
    summary: summary && summary.trim() ? (
      <React.Fragment key="summary">
        {renderSection('SUMMARY')}
        <p style={{ fontSize: '10px', color: '#333', marginTop: '2px', textAlign: 'justify' }}>
          {formatText(summary)}
        </p>
      </React.Fragment>
    ) : null,

    education: education && education.length > 0 ? (
      <React.Fragment key="education">
        {renderSection('EDUCATION')}
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '10px',
          marginBottom: '4px',
        }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #ccc' }}>
              <th style={thStyle}>Year</th>
              <th style={thStyle}>Degree / Exam</th>
              <th style={thStyle}>Institute</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>CGPA / Marks</th>
            </tr>
          </thead>
          <tbody>
            {education.map((edu) => (
              <tr key={edu.id}>
                <td style={tdStyle}>{edu.year || edu.dates}</td>
                <td style={tdStyle}>{edu.degree}</td>
                <td style={tdStyle}>{edu.school}</td>
                <td style={{ ...tdStyle, textAlign: 'right' }}>{edu.grade || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </React.Fragment>
    ) : null,

    experience: experience && experience.length > 0 ? (
      <React.Fragment key="experience">
        {renderSection('EXPERIENCE')}
        {experience.map((exp) => (
          <div key={exp.id} style={{ marginBottom: '6px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}>
              <span>
                <strong>{formatText(exp.role)}</strong>
                {exp.company && (
                  <span style={{ fontWeight: 400 }}>
                    {' | '}<strong>{exp.company}</strong>
                  </span>
                )}
              </span>
              <span style={{
                fontSize: '10px',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                marginLeft: '12px',
              }}>
                {exp.dates}
              </span>
            </div>
            <ul style={ulStyle}>
              {exp.bullets.map((b, i) => b && (
                <li key={i} style={liStyle}>{formatText(b)}</li>
              ))}
            </ul>
          </div>
        ))}
      </React.Fragment>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <React.Fragment key="projects">
        {renderSection('PROJECTS')}
        {projects.map((proj) => (
          <div key={proj.id} style={{ marginBottom: '6px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}>
              <span>
                <strong>{formatText(proj.name)}</strong>
                {proj.technologies && (
                  <span style={{ fontWeight: 400 }}>
                    {' | '}<span style={{ fontSize: '9.5px', color: '#444' }}>{proj.technologies}</span>
                  </span>
                )}
              </span>
            </div>
            {proj.link && (
              <div style={{ fontSize: '9px', color: accentColor, marginTop: '1px' }}>
                {proj.link}
              </div>
            )}
            <ul style={ulStyle}>
              {proj.bullets.map((b, i) => b && (
                <li key={i} style={liStyle}>{formatText(b)}</li>
              ))}
            </ul>
          </div>
        ))}
      </React.Fragment>
    ) : null,

    skills: skills && ((typeof skills === 'object' && !Array.isArray(skills) && Object.keys(skills).length > 0) || (Array.isArray(skills) && skills.length > 0)) ? (
      <React.Fragment key="skills">
        {renderSection('SKILLS')}
        {typeof skills === 'object' && !Array.isArray(skills) ? (
          <div style={{ fontSize: '10px', lineHeight: '1.5' }}>
            {Object.entries(skills).map(([category, value]) => (
              <div key={category} style={{ marginBottom: '1px' }}>
                <strong>{category}:</strong>{' '}
                <span style={{ color: '#333' }}>{value}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '10px' }}>
            {skills.join(' • ')}
          </div>
        )}
      </React.Fragment>
    ) : null,

    achievements: achievements && achievements.length > 0 && achievements.some(a => a.trim()) ? (
      <React.Fragment key="achievements">
        {renderSection('ACHIEVEMENTS AND LEADERSHIP')}
        <ul style={ulStyle}>
          {achievements.map((ach, i) => ach && (
            <li key={i} style={liStyle}>{formatText(ach)}</li>
          ))}
        </ul>
      </React.Fragment>
    ) : null,
  };

  return (
    <div
      className="bg-white text-black"
      style={{
        fontFamily: `'${fontFamily}', 'Segoe UI', Arial, sans-serif`,
        fontSize: baseFontSize,
        lineHeight: '1.35',
        padding: '28px 32px',
        maxWidth: '100%',
      }}
    >
      {/* ─── HEADER (NAME + CONTACT + OPTIONAL LOGO/PHOTO) ─── */}
      {(personalInfo.photo || personalInfo.logo) ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '6px' }}>
          {personalInfo.photo && photoPosition === 'left' && (
            <div style={{
              width: `${photoSize}px`,
              height: `${photoSize}px`,
              borderRadius: photoRadius,
              overflow: 'hidden',
              border: '1px solid #d4d4d8',
              flexShrink: 0,
            }}>
              <img
                src={personalInfo.photo}
                alt={personalInfo.fullName || 'Profile'}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: photoFocus,
                  transform: `scale(${photoZoom})`,
                }}
              />
            </div>
          )}
          {personalInfo.logo && !(personalInfo.photo && photoPosition === 'left') && (
            <img
              src={personalInfo.logo}
              alt="Logo"
              style={{
                width: '54px',
                height: '54px',
                objectFit: 'contain',
                flexShrink: 0,
              }}
            />
          )}
          <div style={{ flex: 1, textAlign: personalInfo.logo ? 'center' : (photoPosition === 'left' ? 'right' : 'left') }}>
            <h1 style={{
              fontSize: nameFontSize,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              margin: '0 0 3px 0',
              textTransform: 'uppercase',
            }}>
              {personalInfo.fullName}
            </h1>
            <div style={{ fontSize: '9.5px', color: '#333', lineHeight: '1.4' }}>
              {contactItems.map((item, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <span style={{ margin: '0 6px', color: '#999' }}>|</span>}
                  {item.isLink ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: accentColor,
                        fontWeight: 600,
                        textDecoration: 'underline',
                        textUnderlineOffset: '2px',
                      }}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <span style={{ color: '#333' }}>{item.label}</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
          {personalInfo.photo && photoPosition !== 'left' && (
            <div style={{
              width: `${photoSize}px`,
              height: `${photoSize}px`,
              borderRadius: photoRadius,
              overflow: 'hidden',
              border: '1px solid #d4d4d8',
              flexShrink: 0,
            }}>
              <img
                src={personalInfo.photo}
                alt={personalInfo.fullName || 'Profile'}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: photoFocus,
                  transform: `scale(${photoZoom})`,
                }}
              />
            </div>
          )}
          {personalInfo.logo && personalInfo.photo && photoPosition === 'left' && (
            <img
              src={personalInfo.logo}
              alt="Logo"
              style={{
                width: '54px',
                height: '54px',
                objectFit: 'contain',
                flexShrink: 0,
              }}
            />
          )}
        </div>
      ) : (
        <>
          <div style={{ textAlign: 'center', marginBottom: '2px' }}>
            <h1 style={{
              fontSize: nameFontSize,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              margin: 0,
              textTransform: 'uppercase',
            }}>
              {personalInfo.fullName}
            </h1>
          </div>
          <div style={{
            textAlign: 'center',
            fontSize: '9.5px',
            color: '#333',
            marginBottom: '6px',
          }}>
            {contactItems.map((item, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span style={{ margin: '0 6px', color: '#999' }}>|</span>}
                {item.isLink ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: accentColor,
                      fontWeight: 600,
                      textDecoration: 'underline',
                      textUnderlineOffset: '2px',
                    }}
                  >
                    {item.label}
                  </a>
                ) : (
                  <span style={{ color: '#333' }}>{item.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </>
      )}

      {/* ─── DYNAMIC SECTIONS ─── */}
      {sectionOrder.map((key) => sections[key] || null)}
    </div>
  );
};

// ── Helpers ──

function renderSection(title) {
  return (
    <div style={{
      borderBottom: '2px solid #000',
      marginTop: '8px',
      marginBottom: '4px',
      paddingBottom: '1px',
    }}>
      <h2 style={{
        fontSize: '11px',
        fontWeight: 900,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        margin: 0,
      }}>
        {title}
      </h2>
    </div>
  );
}

const thStyle = {
  textAlign: 'left',
  fontWeight: 700,
  fontSize: '9.5px',
  padding: '2px 4px',
  color: '#555',
};

const tdStyle = {
  padding: '2px 4px',
  fontSize: '10px',
  verticalAlign: 'top',
};

const ulStyle = {
  margin: '2px 0 0 0',
  paddingLeft: '14px',
  listStyleType: 'disc',
};

const liStyle = {
  fontSize: '10px',
  lineHeight: '1.4',
  marginBottom: '1px',
  color: '#222',
};

export default DenseResumeTemplate;
