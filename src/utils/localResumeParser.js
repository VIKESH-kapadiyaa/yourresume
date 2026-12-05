// src/utils/localResumeParser.js
// Deterministic client-side resume parser (zero API calls).

const SECTION_PATTERNS = {
  summary: /^(summary|professional summary|profile|executive summary|about|about me|objective)$/i,
  education: /^(education|academic background|academics|qualifications)$/i,
  experience: /^(experience|work experience|professional experience|employment|work history|internships)$/i,
  projects: /^(projects|key projects|personal projects|academic projects)$/i,
  skills: /^(skills|technical skills|core competencies|core expertise|technologies|tech stack)$/i,
  achievements: /^(achievements|achievements\s+(?:&|and)\s+leadership|leadership|awards|honors|certifications|certifications\s*\/\s*awards|certifications and awards|extracurriculars)$/i,
};

const DATE_REGEX =
  /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*\d{4}|\d{4})\s*(?:[-–—]|to)\s*(?:present|current|now|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*\d{4}|\d{4})|(?:expected|completed by|graduating)\s+\d{4}/i;

function detectSection(line) {
  const cleaned = line.replace(/[:\-_•|]/g, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length > 45) return null;
  for (const [key, regex] of Object.entries(SECTION_PATTERNS)) {
    if (regex.test(cleaned)) return key;
  }
  return null;
}

function isBulletLine(line) {
  return /^([•\-*▪◦►]|\d+\.)\s+/.test(line);
}

function isStandaloneBullet(line) {
  return /^[•\-*▪◦►]+$/.test(line.trim());
}

function shouldMergeContinuation(prevBullet, nextLine) {
  if (!prevBullet || !nextLine) return false;
  const trimmedPrev = prevBullet.trim();
  const trimmedNext = nextLine.trim();
  if (/^[a-z0-9,.;:)\]]/.test(trimmedNext)) return true;
  if (!/[.!?]$/.test(trimmedPrev)) return true;
  return false;
}
function stripBullet(line) {
  return line.replace(/^([•\-*▪◦►]|\d+\.)\s+/, '').trim();
}

export function parseResumeLocally(rawText, photo = '') {
  const lines = (rawText || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const result = {
    personalInfo: {
      fullName: '',
      role: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      website: '',
      photo: photo || '',
    },
    summary: '',
    experience: [],
    education: [],
    projects: [],
    skills: {},
    achievements: [],
    sectionOrder: [],
  };

  // Extract contact details anywhere in header / full text
  const fullText = lines.join('\n');
  const emailMatch = fullText.match(/[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) result.personalInfo.email = emailMatch[0];

  const phoneMatch = fullText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}/);
  if (phoneMatch && phoneMatch[0].replace(/\D/g, '').length >= 10) {
    result.personalInfo.phone = phoneMatch[0].trim();
  }

  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+/i);
  if (linkedinMatch) result.personalInfo.linkedin = linkedinMatch[0].replace(/^https?:\/\//i, '');

  const githubMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[\w-]+/i);
  if (githubMatch) result.personalInfo.github = githubMatch[0].replace(/^https?:\/\//i, '');

  // Partition lines into sections and record exact order
  const buckets = {
    header: [],
    summary: [],
    education: [],
    experience: [],
    projects: [],
    skills: [],
    achievements: [],
  };

  let currentSection = 'header';
  for (const line of lines) {
    const sec = detectSection(line);
    if (sec) {
      currentSection = sec;
      if (!result.sectionOrder.includes(sec)) {
        result.sectionOrder.push(sec);
      }
      continue;
    }
    buckets[currentSection].push(line);
  }

  // Ensure all standard sections exist in sectionOrder
  const defaultOrder = ['summary', 'education', 'experience', 'projects', 'skills', 'achievements'];
  defaultOrder.forEach((sec) => {
    if (!result.sectionOrder.includes(sec)) result.sectionOrder.push(sec);
  });

  // Parse header (Name + Role)
  const headerCandidates = buckets.header.filter(
    (l) => !l.includes('@') && !/linkedin|github/i.test(l) && l.replace(/\D/g, '').length < 8 && l.length < 70
  );
  if (headerCandidates.length > 0) {
    result.personalInfo.fullName = headerCandidates[0].split(/[|•]/)[0].trim();
  }
  if (headerCandidates.length > 1) {
    const second = headerCandidates[1];
    if (!/\d{4}/.test(second) && second.length < 65) {
      result.personalInfo.role = second.split(/[|•]/)[0].trim();
    }
  }

  // Summary
  if (buckets.summary.length > 0) {
    result.summary = buckets.summary.join(' ').replace(/^[“"]|[”"]$/g, '').trim();
  }

  // Education (supports single-line and 2-line Degree+CGPA / School+Expected Year formats)
  let currentEdu = null;
  buckets.education.forEach((line, idx) => {
    const dateMatch = line.match(DATE_REGEX);
    const gradeMatch = line.match(/(?:CGPA|GPA|Marks|Percentage)\s*:?\s*(\d+(?:\.\d+)?(?:\s*\/\s*\d+|%)?)/i);

    const cleaned = line
      .replace(DATE_REGEX, '')
      .replace(gradeMatch ? gradeMatch[0] : '', '')
      .replace(/[|•]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const looksLikeDegree = /b\.?tech|m\.?tech|b\.?sc|m\.?sc|b\.?e|m\.?e|bachelor|master|ph\.?d|diploma|high school/i.test(cleaned);
    const looksLikeSchool = /university|college|institute|school|academy/i.test(cleaned);

    if (looksLikeDegree && !looksLikeSchool) {
      currentEdu = {
        id: Date.now() + idx,
        degree: cleaned,
        school: '',
        year: dateMatch ? dateMatch[0].trim() : '',
        grade: gradeMatch ? gradeMatch[1].trim() : '',
      };
      result.education.push(currentEdu);
    } else if (looksLikeSchool && currentEdu && !currentEdu.school) {
      currentEdu.school = cleaned;
      if (dateMatch && !currentEdu.year) currentEdu.year = dateMatch[0].trim();
      if (gradeMatch && !currentEdu.grade) currentEdu.grade = gradeMatch[1].trim();
    } else if (looksLikeSchool || looksLikeDegree || dateMatch) {
      const parts = cleaned.split(/\s[-–—]\s/);
      currentEdu = {
        id: Date.now() + idx,
        school: parts[0] || cleaned,
        degree: parts.slice(1).join(' - ') || '',
        year: dateMatch ? dateMatch[0].trim() : '',
        grade: gradeMatch ? gradeMatch[1].trim() : '',
      };
      result.education.push(currentEdu);
    } else if (currentEdu) {
      if (dateMatch && !currentEdu.year) currentEdu.year = dateMatch[0].trim();
      if (gradeMatch && !currentEdu.grade) currentEdu.grade = gradeMatch[1].trim();
    }
  });

  // Experience (supports "Role, Company   Dates" and wrapped multi-line bullets)
  let activeExp = null;
  buckets.experience.forEach((line, idx) => {
    if (isStandaloneBullet(line)) return;
    if (isBulletLine(line)) {
      if (!activeExp) {
        activeExp = { id: Date.now() + 100 + idx, company: 'Experience', role: '', dates: '', bullets: [] };
        result.experience.push(activeExp);
      }
      activeExp.bullets.push(stripBullet(line));
    } else {
      const dateMatch = line.match(DATE_REGEX);
      const hasRoleCompanySep = /\s+[-–—|]\s+/.test(line.replace(DATE_REGEX, '').trim()) ||
        (/^[A-Z][^.,;]{1,50},\s+[A-Z]/.test(line.replace(DATE_REGEX, '').trim()) && !/[.!?]$/.test(line));

      if (dateMatch || !activeExp || (hasRoleCompanySep && activeExp.bullets.length > 0)) {
        const withoutDate = line.replace(DATE_REGEX, '').replace(/[|•]/g, ' - ').trim();
        let role = withoutDate;
        let company = '';
        if (/\s+[-–—]\s+/.test(withoutDate)) {
          const segs = withoutDate.split(/\s+[-–—]\s+/);
          role = segs[0] || '';
          company = segs[1] || '';
        } else if (withoutDate.includes(',')) {
          const commaIdx = withoutDate.indexOf(',');
          role = withoutDate.slice(0, commaIdx).trim();
          company = withoutDate.slice(commaIdx + 1).trim();
        }
        activeExp = {
          id: Date.now() + 100 + idx,
          role,
          company,
          dates: dateMatch ? dateMatch[0].trim() : '',
          bullets: [],
        };
        result.experience.push(activeExp);
      } else if (activeExp.bullets.length > 0) {
        const lastIdx = activeExp.bullets.length - 1;
        if (shouldMergeContinuation(activeExp.bullets[lastIdx], line)) {
          activeExp.bullets[lastIdx] = `${activeExp.bullets[lastIdx]} ${line}`.replace(/\s+/g, ' ').trim();
        } else {
          activeExp.bullets.push(line);
        }
      } else if (!activeExp.company) {
        activeExp.company = line;
      } else {
        activeExp.bullets.push(line);
      }
    }
  });

  // Projects (supports "Project Name [React | Tailwind | ...]", "Name | Tech", and wrapped bullets)
  let activeProj = null;
  buckets.projects.forEach((line, idx) => {
    if (isStandaloneBullet(line)) return;
    if (isBulletLine(line)) {
      if (!activeProj) {
        activeProj = { id: Date.now() + 200 + idx, name: 'Project', technologies: '', link: '', bullets: [] };
        result.projects.push(activeProj);
      }
      activeProj.bullets.push(stripBullet(line));
    } else {
      const bracketMatch = line.match(/^(.*?)\s*\[([^\]]+)\]\s*$/);
      const pipeMatch = !bracketMatch && !/[.!?]\s*$/.test(line) && /^[^!?]{2,80}\s*[|]\s*[^!?]{2,100}$/.test(line);

      if (bracketMatch) {
        activeProj = {
          id: Date.now() + 200 + idx,
          name: bracketMatch[1].trim(),
          technologies: bracketMatch[2].replace(/\s*\|\s*/g, ', ').trim(),
          link: '',
          bullets: [],
        };
        result.projects.push(activeProj);
      } else if (pipeMatch || !activeProj) {
        const [namePart, techPart] = line.split(/\s*[|:]\s*/);
        activeProj = {
          id: Date.now() + 200 + idx,
          name: (namePart || line).trim(),
          technologies: (techPart || '').trim(),
          link: '',
          bullets: [],
        };
        result.projects.push(activeProj);
      } else if (activeProj.bullets.length > 0) {
        const lastIdx = activeProj.bullets.length - 1;
        if (shouldMergeContinuation(activeProj.bullets[lastIdx], line)) {
          activeProj.bullets[lastIdx] = `${activeProj.bullets[lastIdx]} ${line}`.replace(/\s+/g, ' ').trim();
        } else {
          activeProj.bullets.push(line);
        }
      } else {
        activeProj.bullets.push(line);
      }
    }
  });

  // Skills (handles wrapped lines after Category: values)
  const uncategorized = [];
  let lastSkillCat = null;
  buckets.skills.forEach((line) => {
    const clean = stripBullet(line);
    const colonIdx = clean.indexOf(':');
    if (colonIdx > 0 && colonIdx < 32) {
      const cat = clean.slice(0, colonIdx).trim();
      const vals = clean.slice(colonIdx + 1).trim();
      if (cat && vals) {
        result.skills[cat] = vals;
        lastSkillCat = cat;
      }
    } else if (lastSkillCat && clean) {
      result.skills[lastSkillCat] = `${result.skills[lastSkillCat]}, ${clean}`;
    } else if (clean) {
      uncategorized.push(clean);
    }
  });
  if (uncategorized.length > 0 && Object.keys(result.skills).length === 0) {
    result.skills['Skills'] = uncategorized.join(', ');
  }

  // Achievements / Certifications
  buckets.achievements.forEach((line) => {
    const clean = stripBullet(line);
    if (clean) result.achievements.push(clean);
  });

  return result;
}

export function isLowQualityParse(parsed) {
  if (!parsed) return true;
  const hasName = Boolean(parsed.personalInfo?.fullName);
  const sectionCount =
    (parsed.experience?.length > 0 ? 1 : 0) +
    (parsed.education?.length > 0 ? 1 : 0) +
    (parsed.projects?.length > 0 ? 1 : 0) +
    (Object.keys(parsed.skills || {}).length > 0 ? 1 : 0);
  return !hasName || sectionCount < 2;
}
