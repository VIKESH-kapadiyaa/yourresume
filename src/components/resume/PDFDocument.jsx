import React from 'react';
import { Document, Page, Text, View, Image, Link } from '@react-pdf/renderer';

// Register a standard font. We'll use Helvetica since it's built-in and clean,
// or we could register Inter if we had the font file. Let's use Helvetica.
// For a highly polished look we could fetch a font but sticking to Helvetica avoids network font loading issues.

const baseStyles = {
  page: {
    padding: '28pt 32pt',
    fontFamily: 'Helvetica',
    backgroundColor: '#ffffff',
  },
  name: {
    fontSize: 20,
    fontWeight: 'black',
    textAlign: 'center',
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  contactLine: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    fontSize: 9.5,
    marginBottom: 6,
    color: '#333333',
  },
  contactItem: {
    marginHorizontal: 4,
  },
  contactSeparator: {
    marginHorizontal: 4,
    color: '#999999',
  },
  sectionHeader: {
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
    marginTop: 8,
    marginBottom: 4,
    paddingBottom: 1,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'black',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
  },
  // Table
  table: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    marginBottom: 4,
  },
  tableHeader: {
    display: 'flex',
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    paddingBottom: 2,
    marginBottom: 2,
  },
  tableRow: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 2,
  },
  thYear: { width: '15%', fontSize: 9.5, fontFamily: 'Helvetica-Bold', color: '#555555' },
  thDegree: { width: '35%', fontSize: 9.5, fontFamily: 'Helvetica-Bold', color: '#555555' },
  thSchool: { width: '35%', fontSize: 9.5, fontFamily: 'Helvetica-Bold', color: '#555555' },
  thGrade: { width: '15%', fontSize: 9.5, fontFamily: 'Helvetica-Bold', color: '#555555', textAlign: 'right' },
  
  tdYear: { width: '15%', fontSize: 10 },
  tdDegree: { width: '35%', fontSize: 10 },
  tdSchool: { width: '35%', fontSize: 10 },
  tdGrade: { width: '15%', fontSize: 10, textAlign: 'right' },

  // Experience
  expHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  expRoleCompany: {
    display: 'flex',
    flexDirection: 'row',
  },
  expRole: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  expCompany: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  expDates: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  
  // Bullets
  bulletContainer: {
    display: 'flex',
    flexDirection: 'row',
    marginTop: 2,
    marginBottom: 1,
    paddingLeft: 12,
  },
  bulletPoint: {
    width: 10,
    fontSize: 10,
  },
  bulletText: {
    flex: 1,
    fontSize: 10,
    lineHeight: 1.4,
    color: '#222222',
  },

  // Projects
  projHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  projName: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  projTech: {
    fontSize: 9.5,
    color: '#444444',
  },
  projLink: {
    fontSize: 9,
    marginTop: 1,
  },

  // Skills
  skillRow: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 1,
  },
  skillCategory: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    marginRight: 4,
  },
  skillValue: {
    fontSize: 10,
    color: '#333333',
    flex: 1,
  },
  
  summary: {
    fontSize: 10,
    color: '#333333',
    marginTop: 2,
    textAlign: 'justify',
  }
};

const createStyles = (scale) => {
  const scaled = {};
  for (const [key, rules] of Object.entries(baseStyles)) {
    scaled[key] = {};
    for (const [prop, val] of Object.entries(rules)) {
      if (typeof val === 'number') {
        scaled[key][prop] = val * scale;
      } else if (typeof val === 'string' && val.includes('pt')) {
        scaled[key][prop] = val.replace(/([0-9.]+)pt/g, (m, num) => `${parseFloat(num) * scale}pt`);
      } else {
        scaled[key][prop] = val;
      }
    }
  }
  return StyleSheet.create(scaled);
};

const SectionHeader = ({ title, styles }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

const BulletList = ({ items, styles }) => (
  <View>
    {items.map((item, i) => item && item.trim() && (
      <View key={i} style={styles.bulletContainer}>
        <Text style={styles.bulletPoint}>•</Text>
        <Text style={styles.bulletText}>{item.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1')}</Text>
      </View>
    ))}
  </View>
);

// Strips basic markdown for PDF since react-pdf doesn't support rich text wrapping easily within a single Text block.
// A more advanced implementation would chunk the text and conditionally apply family: Helvetica-Bold.
const stripMd = (text) => text ? text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1') : '';

export const PDFDocument = ({ data, visual = {}, scale = 1 }) => {
  const styles = createStyles(scale);
  const { personalInfo, summary, education, experience, projects, skills, achievements } = data;
  const accentColor = visual.accentColor || '#1a56db';

  const shortLinks = visual.shortLinks !== false;
  const toUrl = (val) => (/^https?:\/\//i.test(val) ? val : `https://${val}`);

  const contactItems = [
    personalInfo.email ? { label: personalInfo.email, href: `mailto:${personalInfo.email}`, isLink: true } : null,
    personalInfo.phone ? { label: personalInfo.phone, href: null, isLink: false } : null,
    personalInfo.linkedin ? { label: shortLinks ? 'LinkedIn' : personalInfo.linkedin, href: toUrl(personalInfo.linkedin), isLink: true } : null,
    personalInfo.github ? { label: shortLinks ? 'GitHub' : personalInfo.github, href: toUrl(personalInfo.github), isLink: true } : null,
    personalInfo.website ? { label: shortLinks ? 'Website' : personalInfo.website, href: toUrl(personalInfo.website), isLink: true } : null,
    personalInfo.location ? { label: personalInfo.location, href: null, isLink: false } : null,
  ].filter(Boolean);

  const sectionOrder = (data.sectionOrder && data.sectionOrder.length > 0)
    ? data.sectionOrder
    : ['summary', 'education', 'experience', 'projects', 'skills', 'achievements'];

  const sections = {
    summary: summary && summary.trim() ? (
      <View key="summary">
        <SectionHeader title="SUMMARY" styles={styles} />
        <Text style={styles.summary}>{stripMd(summary)}</Text>
      </View>
    ) : null,

    education: education && education.length > 0 ? (
      <View key="education">
        <SectionHeader title="EDUCATION" styles={styles} />
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.thYear}>Year</Text>
            <Text style={styles.thDegree}>Degree / Exam</Text>
            <Text style={styles.thSchool}>Institute</Text>
            <Text style={styles.thGrade}>CGPA / Marks</Text>
          </View>
          {education.map((edu, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tdYear}>{edu.year || edu.dates}</Text>
              <Text style={styles.tdDegree}>{edu.degree}</Text>
              <Text style={styles.tdSchool}>{edu.school}</Text>
              <Text style={styles.tdGrade}>{edu.grade}</Text>
            </View>
          ))}
        </View>
      </View>
    ) : null,

    experience: experience && experience.length > 0 ? (
      <View key="experience">
        <SectionHeader title="EXPERIENCE" styles={styles} />
        {experience.map((exp, i) => (
          <View key={i} style={{ marginBottom: 6 * scale }}>
            <View style={styles.expHeader}>
              <Text style={styles.expRoleCompany}>
                <Text style={styles.expRole}>{stripMd(exp.role)}</Text>
                {exp.company && <Text style={{ fontFamily: 'Helvetica' }}>{' | '}</Text>}
                {exp.company && <Text style={styles.expCompany}>{exp.company}</Text>}
              </Text>
              <Text style={styles.expDates}>{exp.dates}</Text>
            </View>
            {exp.bullets && exp.bullets.length > 0 && <BulletList items={exp.bullets} styles={styles} />}
          </View>
        ))}
      </View>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <View key="projects">
        <SectionHeader title="PROJECTS" styles={styles} />
        {projects.map((proj, i) => (
          <View key={i} style={{ marginBottom: 6 * scale }}>
            <View style={styles.projHeader}>
              <Text>
                <Text style={styles.projName}>{stripMd(proj.name)}</Text>
                {proj.technologies && <Text>{' | '}</Text>}
                {proj.technologies && <Text style={styles.projTech}>{proj.technologies}</Text>}
              </Text>
            </View>
            {proj.link && <Text style={[styles.projLink, { color: accentColor }]}>{proj.link}</Text>}
            {proj.bullets && proj.bullets.length > 0 && <BulletList items={proj.bullets} styles={styles} />}
          </View>
        ))}
      </View>
    ) : null,

    skills: skills && ((typeof skills === 'object' && !Array.isArray(skills) && Object.keys(skills).length > 0) || (Array.isArray(skills) && skills.length > 0)) ? (
      <View key="skills">
        <SectionHeader title="SKILLS" styles={styles} />
        {typeof skills === 'object' && !Array.isArray(skills) ? (
          <View>
            {Object.entries(skills).map(([category, value]) => (
              <View key={category} style={styles.skillRow}>
                <Text style={styles.skillCategory}>{category}:</Text>
                <Text style={styles.skillValue}>{value}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={{ fontSize: 10 * scale }}>{skills.join(' • ')}</Text>
        )}
      </View>
    ) : null,

    achievements: achievements && achievements.length > 0 && achievements.some(a => a.trim()) ? (
      <View key="achievements">
        <SectionHeader title="ACHIEVEMENTS AND LEADERSHIP" styles={styles} />
        <BulletList items={achievements} styles={styles} />
      </View>
    ) : null,
  };

  const isValidPdfImg = (src) =>
    typeof src === 'string' && /^data:image\/(png|jpeg|jpg);base64,/i.test(src);
  const validPhoto = isValidPdfImg(personalInfo.photo) ? personalInfo.photo : null;
  const validLogo = isValidPdfImg(personalInfo.logo) ? personalInfo.logo : null;
  const pdfPhotoSize = Math.round(((visual.photoSize || 64) * 0.85) * scale);
  const pdfPhotoRadius = visual.photoShape === 'circle' ? pdfPhotoSize / 2 : visual.photoShape === 'square' ? 1 : 4 * scale;
  const photoLeft = visual.photoPosition === 'left';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* Header (Name + Contact + Optional Logo/Photo) */}
        {(validPhoto || validLogo) ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 * scale }}>
            {validPhoto && photoLeft ? (
              <Image
                src={validPhoto}
                style={{
                  width: pdfPhotoSize,
                  height: pdfPhotoSize,
                  borderRadius: pdfPhotoRadius,
                  marginRight: 10 * scale,
                }}
              />
            ) : validLogo ? (
              <Image
                src={validLogo}
                style={{
                  width: 44 * scale,
                  height: 44 * scale,
                  marginRight: 10 * scale,
                }}
              />
            ) : null}
            <View style={{ flex: 1, paddingRight: validPhoto && !photoLeft ? 12 * scale : 0 }}>
              {personalInfo.fullName ? (
                <Text style={[styles.name, { textAlign: validLogo ? 'center' : (photoLeft ? 'right' : 'left'), marginBottom: 3 * scale }]}>
                  {personalInfo.fullName}
                </Text>
              ) : null}
              <View style={[styles.contactLine, { justifyContent: validLogo ? 'center' : (photoLeft ? 'flex-end' : 'flex-start'), marginBottom: 0 }]}>
                {contactItems.map((item, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <Text style={styles.contactSeparator}>|</Text>}
                    {item.isLink ? (
                      <Link
                        src={item.href}
                        style={[styles.contactItem, {
                          color: accentColor,
                          fontFamily: 'Helvetica-Bold',
                          textDecoration: 'underline',
                        }]}
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <Text style={[styles.contactItem, { color: '#333333', fontFamily: 'Helvetica' }]}>
                        {item.label}
                      </Text>
                    )}
                  </React.Fragment>
                ))}
              </View>
            </View>
            {validPhoto && !photoLeft ? (
              <Image
                src={validPhoto}
                style={{
                  width: pdfPhotoSize,
                  height: pdfPhotoSize,
                  borderRadius: pdfPhotoRadius,
                }}
              />
            ) : null}
          </View>
        ) : (
          <>
            {personalInfo.fullName ? <Text style={styles.name}>{personalInfo.fullName}</Text> : null}
            <View style={styles.contactLine}>
              {contactItems.map((item, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Text style={styles.contactSeparator}>|</Text>}
                  {item.isLink ? (
                    <Link
                      src={item.href}
                      style={[styles.contactItem, {
                        color: accentColor,
                        fontFamily: 'Helvetica-Bold',
                        textDecoration: 'underline',
                      }]}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <Text style={[styles.contactItem, { color: '#333333', fontFamily: 'Helvetica' }]}>
                      {item.label}
                    </Text>
                  )}
                </React.Fragment>
              ))}
            </View>
          </>
        )}

        {/* Dynamic Sections */}
        {sectionOrder.map((key) => sections[key] || null)}

      </Page>
    </Document>
  );
};
