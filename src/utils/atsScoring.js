/**
 * ATS keyword scoring algorithm.
 * Compares resume text against a job description to find keyword matches,
 * missing keywords, and overall compatibility score.
 */

// Common stop words to exclude from keyword extraction
const STOP_WORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','as','is','was','are','were','be','been','being','have',
  'has','had','do','does','did','will','would','shall','should','may',
  'might','must','can','could','that','which','who','whom','this','these',
  'those','i','me','my','we','our','you','your','he','his','she','her',
  'it','its','they','them','their','what','where','when','how','all',
  'each','every','both','few','more','most','some','any','no','not',
  'only','very','also','just','about','above','after','again','against',
  'between','into','through','during','before','under','over','such',
  'up','down','out','off','then','than','too','so','if','while','work',
  'working','role','able','using','used','use','well','new','including',
  'across','within','strong','ensure','etc','e.g','i.e','per','via',
  'experience','years','team','teams','company','job','position','candidate',
]);

/**
 * Extract meaningful keywords from text.
 * Returns a Map of keyword -> frequency.
 */
function extractKeywords(text) {
  if (!text) return new Map();
  
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\-\/\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1 && !STOP_WORDS.has(w));
  
  const freq = new Map();
  words.forEach(w => freq.set(w, (freq.get(w) || 0) + 1));
  return freq;
}

/**
 * Extract multi-word phrases (bigrams/trigrams) from text.
 */
function extractPhrases(text) {
  if (!text) return new Set();
  
  const cleaned = text.toLowerCase().replace(/[^a-z0-9+#.\-\/\s]/g, ' ');
  const words = cleaned.split(/\s+/).filter(w => w.length > 1);
  const phrases = new Set();
  
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (!STOP_WORDS.has(words[i]) || !STOP_WORDS.has(words[i + 1])) {
      phrases.add(bigram);
    }
    if (i < words.length - 2) {
      const trigram = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
      phrases.add(trigram);
    }
  }
  
  return phrases;
}

/**
 * Run ATS diagnostics comparing resume text against a job description.
 */
export function runATSDiagnostics(resumeText, jobDescription) {
  if (!resumeText || !jobDescription) {
    return {
      score: 0,
      matched: [],
      missing: [],
      suggestions: [],
      sectionChecks: [],
      density: 0,
    };
  }

  const jdKeywords = extractKeywords(jobDescription);
  const resumeKeywords = extractKeywords(resumeText);
  const resumeLower = resumeText.toLowerCase();
  const jdPhrases = extractPhrases(jobDescription);
  const resumePhrases = extractPhrases(resumeText);
  
  // Sort JD keywords by frequency (most important first)
  const sortedJDKeywords = [...jdKeywords.entries()]
    .sort((a, b) => b[1] - a[1])
    .filter(([word]) => word.length > 2)
    .slice(0, 60);
  
  const matched = [];
  const missing = [];
  
  sortedJDKeywords.forEach(([keyword, jdFreq]) => {
    const resumeFreq = resumeKeywords.get(keyword) || 0;
    if (resumeFreq > 0) {
      matched.push({ keyword, jdFreq, resumeFreq, importance: jdFreq >= 3 ? 'high' : jdFreq >= 2 ? 'medium' : 'low' });
    } else {
      missing.push({ keyword, jdFreq, importance: jdFreq >= 3 ? 'high' : jdFreq >= 2 ? 'medium' : 'low' });
    }
  });
  
  // Phrase matching
  const matchedPhrases = [];
  const missingPhrases = [];
  jdPhrases.forEach(phrase => {
    const words = phrase.split(' ');
    if (words.every(w => STOP_WORDS.has(w))) return;
    if (resumeLower.includes(phrase)) {
      matchedPhrases.push(phrase);
    } else {
      missingPhrases.push(phrase);
    }
  });
  
  // Calculate score
  const totalKeywords = sortedJDKeywords.length;
  const matchCount = matched.length;
  const rawScore = totalKeywords > 0 ? (matchCount / totalKeywords) * 100 : 0;
  
  // Weight high-importance keywords more
  const weightedMatched = matched.reduce((acc, m) => {
    const weight = m.importance === 'high' ? 3 : m.importance === 'medium' ? 2 : 1;
    return acc + weight;
  }, 0);
  const weightedTotal = sortedJDKeywords.reduce((acc, [_, freq]) => {
    const weight = freq >= 3 ? 3 : freq >= 2 ? 2 : 1;
    return acc + weight;
  }, 0);
  const weightedScore = weightedTotal > 0 ? (weightedMatched / weightedTotal) * 100 : 0;
  
  const finalScore = Math.round(weightedScore * 0.7 + rawScore * 0.3);
  
  // Keyword density
  const totalWords = resumeText.split(/\s+/).length;
  const keywordCount = matched.reduce((acc, m) => acc + m.resumeFreq, 0);
  const density = totalWords > 0 ? ((keywordCount / totalWords) * 100).toFixed(1) : 0;
  
  // Section checks
  const sectionChecks = [
    {
      label: 'Contact information present',
      passed: /email|phone|@|linkedin/i.test(resumeText),
      type: 'success',
    },
    {
      label: 'Professional summary included',
      passed: resumeText.length > 200,
      type: resumeText.length > 200 ? 'success' : 'warning',
    },
    {
      label: 'Quantified achievements detected',
      passed: /\d+[%$kKmMbB]|\$\d|increased|reduced|improved|saved|generated/i.test(resumeText),
      type: /\d+[%$kKmMbB]|\$\d/i.test(resumeText) ? 'success' : 'warning',
    },
    {
      label: `Keyword density: ${density}%`,
      passed: parseFloat(density) >= 2 && parseFloat(density) <= 8,
      type: parseFloat(density) >= 2 && parseFloat(density) <= 8 ? 'success' : 'warning',
    },
    {
      label: `${matchCount}/${totalKeywords} JD keywords found in resume`,
      passed: finalScore >= 60,
      type: finalScore >= 80 ? 'success' : finalScore >= 60 ? 'warning' : 'error',
    },
  ];
  
  // Suggestions
  const suggestions = [];
  const highMissing = missing.filter(m => m.importance === 'high');
  if (highMissing.length > 0) {
    suggestions.push(`Add high-priority keywords: ${highMissing.slice(0, 5).map(m => `"${m.keyword}"`).join(', ')}`);
  }
  if (parseFloat(density) < 2) {
    suggestions.push('Increase keyword density — your resume may not be matching enough terms from the JD.');
  }
  if (parseFloat(density) > 8) {
    suggestions.push('Reduce keyword stuffing — the density is too high and may be flagged by ATS systems.');
  }
  if (finalScore < 60) {
    suggestions.push('Consider tailoring your bullet points to reflect more terminology from the job description.');
  }
  if (!/(result|impact|achieve|led|drove|built|created|designed|implemented)/i.test(resumeText)) {
    suggestions.push('Use stronger action verbs: "Led", "Drove", "Designed", "Implemented", "Achieved".');
  }
  
  return {
    score: Math.min(99, Math.max(0, finalScore)),
    matched: matched.slice(0, 25),
    missing: missing.slice(0, 20),
    matchedPhrases: matchedPhrases.slice(0, 10),
    missingPhrases: missingPhrases.slice(0, 10),
    suggestions,
    sectionChecks,
    density: parseFloat(density),
    totalKeywords,
    matchCount,
  };
}
