import React from 'react';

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

  // Contact items
  const contactItems = [
    personalInfo.email,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.website,
    personalInfo.location,
  ].filter(Boolean);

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
      {/* ─── NAME ─── */}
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

      {/* ─── CONTACT LINE ─── */}
      <div style={{
        textAlign: 'center',
        fontSize: '9.5px',
        color: '#333',
        marginBottom: '6px',
      }}>
        {contactItems.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span style={{ margin: '0 6px', color: '#999' }}>|</span>}
            <span style={{
              color: item.includes('@') || item.includes('.') ? accentColor : '#333',
              fontWeight: item.includes('@') || item.includes('linkedin') || item.includes('github') ? 600 : 400,
            }}>
              {item}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* ─── SECTION HEADER HELPER ─── */}
      {renderSection('EDUCATION')}

      {/* ─── EDUCATION TABLE ─── */}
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

      {/* ─── EXPERIENCE ─── */}
      {experience.length > 0 && (
        <>
          {renderSection('EXPERIENCE')}
          {experience.map((exp) => (
            <div key={exp.id} style={{ marginBottom: '6px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}>
                <span>
                  <strong>{exp.role}</strong>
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
                  <li key={i} style={liStyle}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}

      {/* ─── PROJECTS ─── */}
      {projects && projects.length > 0 && (
        <>
          {renderSection('PROJECTS')}
          {projects.map((proj) => (
            <div key={proj.id} style={{ marginBottom: '6px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}>
                <span>
                  <strong>{proj.name}</strong>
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
                  <li key={i} style={liStyle}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}

      {/* ─── SKILLS ─── */}
      {skills && (typeof skills === 'object' && !Array.isArray(skills)) && Object.keys(skills).length > 0 && (
        <>
          {renderSection('SKILLS')}
          <div style={{ fontSize: '10px', lineHeight: '1.5' }}>
            {Object.entries(skills).map(([category, value]) => (
              <div key={category} style={{ marginBottom: '1px' }}>
                <strong>{category}:</strong>{' '}
                <span style={{ color: '#333' }}>{value}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ─── If skills is an array (legacy format) ─── */}
      {skills && Array.isArray(skills) && skills.length > 0 && (
        <>
          {renderSection('SKILLS')}
          <div style={{ fontSize: '10px' }}>
            {skills.join(' • ')}
          </div>
        </>
      )}

      {/* ─── ACHIEVEMENTS ─── */}
      {achievements && achievements.length > 0 && achievements.some(a => a.trim()) && (
        <>
          {renderSection('ACHIEVEMENTS AND LEADERSHIP')}
          <ul style={ulStyle}>
            {achievements.map((ach, i) => ach && (
              <li key={i} style={liStyle}>{ach}</li>
            ))}
          </ul>
        </>
      )}

      {/* ─── Summary (optional, only if filled) ─── */}
      {summary && summary.trim() && (
        <>
          {renderSection('SUMMARY')}
          <p style={{ fontSize: '10px', color: '#333', marginTop: '2px', textAlign: 'justify' }}>
            {summary}
          </p>
        </>
      )}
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
