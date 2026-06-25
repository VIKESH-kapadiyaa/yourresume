// src/utils/latexParser.js

/**
 * Extracts content matching curly brace groups in LaTeX: \command{arg1}{arg2}...
 */
function extractBraceContent(str, startIdx = 0) {
  const args = [];
  let currentIdx = startIdx;

  while (currentIdx < str.length) {
    // Find next opening brace
    const openBrace = str.indexOf('{', currentIdx);
    if (openBrace === -1) break;

    // Check if there is only whitespace between currentIdx and openBrace
    const intervening = str.substring(currentIdx, openBrace).trim();
    if (intervening !== '') {
      // Not a contiguous brace group
      break;
    }

    // Match nesting braces
    let depth = 1;
    let closeBrace = openBrace + 1;
    while (closeBrace < str.length && depth > 0) {
      if (str[closeBrace] === '{' && str[closeBrace - 1] !== '\\') {
        depth++;
      } else if (str[closeBrace] === '}' && str[closeBrace - 1] !== '\\') {
        depth--;
      }
      if (depth > 0) closeBrace++;
    }

    if (depth === 0) {
      args.push(str.substring(openBrace + 1, closeBrace));
      currentIdx = closeBrace + 1;
    } else {
      break; // Unmatched brace
    }
  }

  return { args, endIdx: currentIdx };
}

/**
 * Parses LaTeX resume code and updates the resume data model.
 */
export function parseLaTeX(latex) {
  const cleanLatex = latex
    .replace(/\\%/g, '%') // unescape %
    .replace(/\\&/g, '&') // unescape &
    .replace(/\\_/g, '_') // unescape _
    .replace(/\\\$/g, '$') // unescape $
    .replace(/\\#/g, '#'); // unescape #

  // Initialize fresh resume structure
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
    },
    summary: '',
    experience: [],
    education: [],
    projects: [],
    skills: {},
    achievements: [],
  };

  // 1. Parse Personal Info (at the top before the first section)
  const firstSectionIdx = cleanLatex.indexOf('\\section');
  const headerSection = firstSectionIdx !== -1 ? cleanLatex.substring(0, firstSectionIdx) : cleanLatex;

  // Try to find Name (often in large font or \name command)
  const nameMatch = headerSection.match(/\\name\s*\{([^}]+)\}/i) || 
                    headerSection.match(/\\textbf\{\\Huge\s*([^}]+)\}/i) || 
                    headerSection.match(/\\Huge\s*\\textbf\{([^}]+)\}/i) ||
                    headerSection.match(/\\Huge\s*([^\\\n]+)/i);
  if (nameMatch) {
    result.personalInfo.fullName = nameMatch[1].trim();
  }

  // Try to find Role
  const roleMatch = headerSection.match(/\\role\s*\{([^}]+)\}/i) || 
                    headerSection.match(/\\large\s*([^\\\n|•]+)/i);
  if (roleMatch) {
    result.personalInfo.role = roleMatch[1].trim();
  }

  // Extract contact links (emails, phones, URLs)
  const emailMatch = headerSection.match(/[\w.-]+@[\w.-]+\.\w+/);
  if (emailMatch) result.personalInfo.email = emailMatch[0];

  const phoneMatch = headerSection.match(/(\+?\d[\d\s-]{7,16})/);
  if (phoneMatch) result.personalInfo.phone = phoneMatch[0].trim();

  const linkedinMatch = headerSection.match(/(linkedin\.com\/in\/[\w-]+)/i);
  if (linkedinMatch) result.personalInfo.linkedin = linkedinMatch[0];

  const githubMatch = headerSection.match(/(github\.com\/[\w-]+)/i);
  if (githubMatch) result.personalInfo.github = githubMatch[0];

  const websiteMatch = headerSection.match(/(?:https?:\/\/)?([\w.-]+\.(?:online|io|com|org|net|me|design))/i);
  if (websiteMatch && (!emailMatch || websiteMatch[0] !== emailMatch[0])) {
    result.personalInfo.website = websiteMatch[0];
  }

  // Guess location (e.g. "San Francisco, CA" or similar patterns not matching URLs/emails)
  const locationLines = headerSection.split(/[|•\n]/);
  for (const line of locationLines) {
    const trimmed = line.trim();
    if (trimmed && 
        trimmed.includes(',') && 
        !trimmed.includes('@') && 
        !trimmed.includes('.') && 
        !trimmed.includes('\\') && 
        trimmed.length < 40) {
      result.personalInfo.location = trimmed;
      break;
    }
  }

  // 2. Parse Sections
  const sectionRegex = /\\section\s*\{([^}]+)\}/g;
  let sections = [];
  let match;

  while ((match = sectionRegex.exec(cleanLatex)) !== null) {
    sections.push({
      title: match[1].trim(),
      index: match.index,
      contentStart: match.index + match[0].length
    });
  }

  // Fill in content ranges for sections
  for (let i = 0; i < sections.length; i++) {
    const nextIdx = i + 1 < sections.length ? sections[i+1].index : cleanLatex.length;
    sections[i].content = cleanLatex.substring(sections[i].contentStart, nextIdx);
  }

  // Process each section
  for (const sec of sections) {
    const titleLower = sec.title.toLowerCase();

    if (titleLower.includes('summary') || titleLower.includes('profile')) {
      // Summary section: grab clean text without LaTeX markup
      result.summary = sec.content
        .replace(/\\begin\{document\}/g, '')
        .replace(/\\end\{document\}/g, '')
        .replace(/\\[\w]+(\[[^\]]*\])?(\{([^}]*)\})?/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    } 
    else if (titleLower.includes('experience') || titleLower.includes('work') || titleLower.includes('employment')) {
      result.experience = parseExperienceOrProjects(sec.content, true);
    } 
    else if (titleLower.includes('project')) {
      result.projects = parseExperienceOrProjects(sec.content, false);
    } 
    else if (titleLower.includes('education')) {
      result.education = parseEducation(sec.content);
    } 
    else if (titleLower.includes('skill')) {
      result.skills = parseSkills(sec.content);
    } 
    else if (titleLower.includes('achievement') || titleLower.includes('award') || titleLower.includes('leadership')) {
      result.achievements = parseBullets(sec.content);
    }
  }

  // Fallback for personal info if still blank
  if (!result.personalInfo.fullName) {
    const nameMatch2 = cleanLatex.match(/\\name\s*\{([^}]+)\}/i);
    if (nameMatch2) result.personalInfo.fullName = nameMatch2[1].trim();
  }

  return result;
}

/**
 * Parses Work Experience or Projects from section content.
 */
function parseExperienceOrProjects(content, isExperience) {
  const list = [];
  // Find all \resumeSubheading or similar
  const subheadingRegex = /\\resumeSubheading|\\resumeProjectHeading/g;
  let matches = [];
  let match;

  while ((match = subheadingRegex.exec(content)) !== null) {
    matches.push({
      type: match[0],
      index: match.index,
      argsStart: match.index + match[0].length
    });
  }

  for (let i = 0; i < matches.length; i++) {
    const nextIdx = i + 1 < matches.length ? matches[i+1].index : content.length;
    const block = content.substring(matches[i].argsStart, nextIdx);

    const { args } = extractBraceContent(block, 0);

    const item = { id: Date.now() + i };

    if (isExperience) {
      // \resumeSubheading{Company}{Location}{Role}{Dates}
      item.company = args[0] ? args[0].trim() : '';
      item.location = args[1] ? args[1].trim() : '';
      item.role = args[2] ? args[2].trim() : '';
      item.dates = args[3] ? args[3].trim() : '';
      item.bullets = parseBullets(block);
      list.push(item);
    } else {
      // \resumeProjectHeading{Project Name}{Technologies}
      item.name = args[0] ? args[0].trim() : '';
      item.technologies = args[1] ? args[1].trim() : '';
      item.link = '';
      item.bullets = parseBullets(block);
      list.push(item);
    }
  }

  // Fallback if no subheadings found, but bullets exist
  if (list.length === 0) {
    const bullets = parseBullets(content);
    if (bullets.length > 0) {
      if (isExperience) {
        list.push({ id: Date.now(), company: 'Experience', role: '', dates: '', bullets });
      } else {
        list.push({ id: Date.now(), name: 'Project', technologies: '', link: '', bullets });
      }
    }
  }

  return list;
}

/**
 * Parses Education items.
 */
function parseEducation(content) {
  const list = [];
  const subheadingRegex = /\\resumeSubheading|\\resumeEducationHeading/g;
  let matches = [];
  let match;

  while ((match = subheadingRegex.exec(content)) !== null) {
    matches.push({
      index: match.index,
      argsStart: match.index + match[0].length
    });
  }

  for (let i = 0; i < matches.length; i++) {
    const nextIdx = i + 1 < matches.length ? matches[i+1].index : content.length;
    const block = content.substring(matches[i].argsStart, nextIdx);

    const { args } = extractBraceContent(block, 0);

    if (args.length >= 2) {
      // Either \resumeSubheading{School}{Location}{Degree}{Dates}
      // or custom education format
      list.push({
        id: Date.now() + i,
        school: args[0] ? args[0].trim() : '',
        degree: args[2] ? args[2].trim() : (args[1] ? args[1].trim() : ''),
        year: args[3] ? args[3].trim() : '',
        grade: '',
      });
    }
  }

  // Fallback regex for standard education lines
  if (list.length === 0) {
    const lines = content.split('\n');
    let idx = 0;
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && (trimmed.includes('University') || trimmed.includes('Institute') || trimmed.includes('College'))) {
        list.push({
          id: Date.now() + idx++,
          school: trimmed.replace(/[\b\v\t\\{}]+/g, '').trim(),
          degree: 'Degree',
          year: '',
          grade: '',
        });
      }
    }
  }

  return list;
}

/**
 * Parses Skill Categories: \textbf{Category}: Skill1, Skill2
 */
function parseSkills(content) {
  const skills = {};
  const lines = content.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check for standard format: \textbf{Category}: Skill1, Skill2
    // or \item \textbf{Category}: Skill1...
    const match = trimmed.match(/\\textbf\{([^}]+)\}\s*:\s*([^\\•\n]+)/) ||
                  trimmed.match(/\*\s*([^:]+)\s*:\s*([^\\•\n]+)/);
    if (match) {
      const category = match[1].trim();
      const value = match[2].trim();
      skills[category] = value;
    }
  }

  // Fallback if structure is plain
  if (Object.keys(skills).length === 0) {
    const cleanContent = content.replace(/\\[\w]+/g, '').replace(/[{}]/g, '').trim();
    if (cleanContent) {
      skills['Technical Skills'] = cleanContent.split('\n').map(l => l.trim()).filter(Boolean).join(', ');
    }
  }

  return skills;
}

/**
 * Parses bullet points starting with \item.
 */
function parseBullets(content) {
  const bullets = [];
  const itemRegex = /\\item\s+([^\n\\•]+)/g;
  let match;

  while ((match = itemRegex.exec(content)) !== null) {
    const bullet = match[1].trim();
    if (bullet) {
      bullets.push(bullet);
    }
  }

  // Fallback to plain list parsing if no \item tags
  if (bullets.length === 0) {
    const lines = content.split('\n');
    for (const line of lines) {
      const trimmed = line.trim().replace(/^[-•*+]\s*/, '');
      if (trimmed && !trimmed.startsWith('\\') && trimmed.length > 5) {
        bullets.push(trimmed);
      }
    }
  }

  return bullets;
}
