import React, { useState } from 'react';
import { Plus, Sparkles, X, Trash2, Link } from 'lucide-react';
import useResumeStore from '../../store/useResumeStore';
import { callAI } from '../../utils/aiClient';
import GlassCard from '../ui/GlassCard';
import InputWrapper from '../ui/InputWrapper';

const MasterContent = () => {
  const resumeData = useResumeStore(s => s.resumeData);
  const updatePersonalInfo = useResumeStore(s => s.updatePersonalInfo);
  const updateSummary = useResumeStore(s => s.updateSummary);
  const updateExperience = useResumeStore(s => s.updateExperience);
  const updateBullet = useResumeStore(s => s.updateBullet);
  const addExperience = useResumeStore(s => s.addExperience);
  const removeExperience = useResumeStore(s => s.removeExperience);
  const addBullet = useResumeStore(s => s.addBullet);
  const removeBullet = useResumeStore(s => s.removeBullet);
  const updateEducation = useResumeStore(s => s.updateEducation);
  const addEducation = useResumeStore(s => s.addEducation);
  const removeEducation = useResumeStore(s => s.removeEducation);
  const updateProject = useResumeStore(s => s.updateProject);
  const updateProjectBullet = useResumeStore(s => s.updateProjectBullet);
  const addProject = useResumeStore(s => s.addProject);
  const removeProject = useResumeStore(s => s.removeProject);
  const addProjectBullet = useResumeStore(s => s.addProjectBullet);
  const removeProjectBullet = useResumeStore(s => s.removeProjectBullet);
  const updateSkillCategory = useResumeStore(s => s.updateSkillCategory);
  const addSkillCategory = useResumeStore(s => s.addSkillCategory);
  const removeSkillCategory = useResumeStore(s => s.removeSkillCategory);
  const updateAchievement = useResumeStore(s => s.updateAchievement);
  const addAchievement = useResumeStore(s => s.addAchievement);
  const removeAchievement = useResumeStore(s => s.removeAchievement);

  const [aiLoading, setAiLoading] = useState(null);
  const [newSkillCat, setNewSkillCat] = useState('');

  const handleAiImprove = async (sectionIdx, bulletIdx) => {
    const key = `${sectionIdx}-${bulletIdx}`;
    setAiLoading(key);
    const original = resumeData.experience[sectionIdx].bullets[bulletIdx];

    try {
      const result = await callAI(
        `Convert this resume bullet into a high-impact, STAR-formatted achievement for a premium executive resume: "${original}"`,
        'You are a world-class executive resume writer. Output only 1-2 powerful, quantified lines. No fluff, no preamble.'
      );
      const improved = result.split('\n')[0].replace(/^[*\-•]\s*/, '').trim();
      if (improved) updateBullet(sectionIdx, bulletIdx, improved);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(null);
    }
  };

  // Check if skills is the new object format
  const isObjectSkills = resumeData.skills && typeof resumeData.skills === 'object' && !Array.isArray(resumeData.skills);

  return (
    <div className="space-y-8 md:space-y-12 animate-in fade-in duration-500">
      {/* ── Personal Info ── */}
      <section>
        <div className="flex items-center justify-between mb-6 md:mb-8">
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-zinc-900">Personal Information</h2>
          <Sparkles className="text-zinc-300 w-5 h-5" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <InputWrapper label="Full Name">
            <input className="premium-input" value={resumeData.personalInfo.fullName} onChange={(e) => updatePersonalInfo('fullName', e.target.value)} />
          </InputWrapper>
          <InputWrapper label="Current Title / Role">
            <input className="premium-input" value={resumeData.personalInfo.role} onChange={(e) => updatePersonalInfo('role', e.target.value)} />
          </InputWrapper>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <InputWrapper label="Email">
            <input className="premium-input" value={resumeData.personalInfo.email} onChange={(e) => updatePersonalInfo('email', e.target.value)} />
          </InputWrapper>
          <InputWrapper label="Phone">
            <input className="premium-input" value={resumeData.personalInfo.phone} onChange={(e) => updatePersonalInfo('phone', e.target.value)} />
          </InputWrapper>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <InputWrapper label="Location">
            <input className="premium-input" value={resumeData.personalInfo.location} onChange={(e) => updatePersonalInfo('location', e.target.value)} />
          </InputWrapper>
          <InputWrapper label="LinkedIn">
            <input className="premium-input" value={resumeData.personalInfo.linkedin} onChange={(e) => updatePersonalInfo('linkedin', e.target.value)} />
          </InputWrapper>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <InputWrapper label="GitHub">
            <input className="premium-input" value={resumeData.personalInfo.github || ''} onChange={(e) => updatePersonalInfo('github', e.target.value)} />
          </InputWrapper>
          <InputWrapper label="Website / Portfolio">
            <input className="premium-input" value={resumeData.personalInfo.website || ''} onChange={(e) => updatePersonalInfo('website', e.target.value)} />
          </InputWrapper>
        </div>

        <InputWrapper label="Summary (Optional)">
          <textarea
            className="premium-input h-24 resize-none leading-relaxed"
            placeholder="A brief professional summary... (leave blank to hide from resume)"
            value={resumeData.summary}
            onChange={(e) => updateSummary(e.target.value)}
          />
        </InputWrapper>
      </section>

      {/* ── Education ── */}
      <section>
        <div className="flex items-center justify-between mb-6 md:mb-8 border-t border-zinc-100 pt-8 md:pt-10">
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-zinc-900">Education</h2>
          <button onClick={addEducation} className="flex items-center gap-1.5 md:gap-2 text-xs font-bold bg-zinc-100 px-2.5 md:px-3 py-1.5 rounded-full hover:bg-zinc-200 transition-colors">
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>
        {resumeData.education.map((edu, idx) => (
          <GlassCard key={edu.id} className="p-4 md:p-6 mb-4 md:mb-6 bg-white border-zinc-200/50 relative group">
            {resumeData.education.length > 1 && (
              <button onClick={() => removeEducation(idx)} className="absolute top-3 right-3 p-1.5 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 md:opacity-0 md:group-hover:opacity-100 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <InputWrapper label="Year / Duration">
                <input className="premium-input" placeholder="2020 - 2024" value={edu.year || edu.dates || ''} onChange={(e) => updateEducation(idx, 'year', e.target.value)} />
              </InputWrapper>
              <InputWrapper label="Degree / Exam">
                <input className="premium-input" placeholder="B.Tech - Computer Science" value={edu.degree} onChange={(e) => updateEducation(idx, 'degree', e.target.value)} />
              </InputWrapper>
              <InputWrapper label="Institute">
                <input className="premium-input" value={edu.school} onChange={(e) => updateEducation(idx, 'school', e.target.value)} />
              </InputWrapper>
              <InputWrapper label="CGPA / Marks">
                <input className="premium-input" placeholder="8.5 / 10" value={edu.grade || ''} onChange={(e) => updateEducation(idx, 'grade', e.target.value)} />
              </InputWrapper>
            </div>
          </GlassCard>
        ))}
      </section>

      {/* ── Experience ── */}
      <section>
        <div className="flex items-center justify-between mb-6 md:mb-8 border-t border-zinc-100 pt-8 md:pt-10">
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-zinc-900">Experience</h2>
          <button onClick={addExperience} className="flex items-center gap-1.5 md:gap-2 text-xs font-bold bg-zinc-100 px-2.5 md:px-3 py-1.5 rounded-full hover:bg-zinc-200 transition-colors">
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>

        {resumeData.experience.map((exp, eIdx) => (
          <GlassCard key={exp.id} className="p-4 md:p-6 mb-4 md:mb-6 relative group bg-white border-zinc-200/50">
            {resumeData.experience.length > 1 && (
              <button onClick={() => removeExperience(eIdx)} className="absolute top-3 right-3 p-1.5 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 md:opacity-0 md:group-hover:opacity-100 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 mb-2">
              <InputWrapper label="Role / Title">
                <input className="premium-input font-bold" value={exp.role} onChange={(e) => updateExperience(eIdx, 'role', e.target.value)} />
              </InputWrapper>
              <InputWrapper label="Company / Org">
                <input className="premium-input" value={exp.company} onChange={(e) => updateExperience(eIdx, 'company', e.target.value)} />
              </InputWrapper>
            </div>
            <InputWrapper label="Duration">
              <input className="premium-input w-full md:w-1/2" placeholder="Jan 2023 - Present" value={exp.dates} onChange={(e) => updateExperience(eIdx, 'dates', e.target.value)} />
            </InputWrapper>

            <div className="space-y-3 mt-3">
              <label className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Bullet Points</label>
              {exp.bullets.map((bullet, bIdx) => (
                <div key={bIdx} className="flex gap-2 md:gap-3 items-start group/bullet">
                  <div className="mt-4 h-1.5 w-1.5 rounded-full bg-zinc-300 shrink-0" />
                  <textarea
                    className="flex-1 bg-transparent text-sm leading-relaxed text-zinc-600 focus:text-zinc-900 outline-none resize-none h-14 transition-colors border-b border-transparent focus:border-zinc-200"
                    value={bullet}
                    onChange={(e) => updateBullet(eIdx, bIdx, e.target.value)}
                    placeholder="Describe your achievement..."
                  />
                  <button
                    onClick={() => handleAiImprove(eIdx, bIdx)}
                    disabled={aiLoading === `${eIdx}-${bIdx}`}
                    className="md:opacity-0 md:group-hover/bullet:opacity-100 p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-all shrink-0 disabled:opacity-50"
                    title="AI Enhance"
                  >
                    {aiLoading === `${eIdx}-${bIdx}` ? (
                      <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                  </button>
                  {exp.bullets.length > 1 && (
                    <button onClick={() => removeBullet(eIdx, bIdx)} className="md:opacity-0 md:group-hover/bullet:opacity-100 p-2 text-zinc-300 hover:text-red-500 rounded-lg transition-all shrink-0">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
              <button onClick={() => addBullet(eIdx)} className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-zinc-900 ml-4 transition-colors">
                <Plus className="w-3 h-3" /> Add bullet
              </button>
            </div>
          </GlassCard>
        ))}
      </section>

      {/* ── Projects ── */}
      <section>
        <div className="flex items-center justify-between mb-6 md:mb-8 border-t border-zinc-100 pt-8 md:pt-10">
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-zinc-900">Projects</h2>
          <button onClick={addProject} className="flex items-center gap-1.5 md:gap-2 text-xs font-bold bg-zinc-100 px-2.5 md:px-3 py-1.5 rounded-full hover:bg-zinc-200 transition-colors">
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>

        {resumeData.projects.map((proj, pIdx) => (
          <GlassCard key={proj.id} className="p-4 md:p-6 mb-4 md:mb-6 relative group bg-white border-zinc-200/50">
            {resumeData.projects.length > 1 && (
              <button onClick={() => removeProject(pIdx)} className="absolute top-3 right-3 p-1.5 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 md:opacity-0 md:group-hover:opacity-100 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 mb-2">
              <InputWrapper label="Project Name">
                <input className="premium-input font-bold" value={proj.name} onChange={(e) => updateProject(pIdx, 'name', e.target.value)} />
              </InputWrapper>
              <InputWrapper label="Technologies">
                <input className="premium-input" placeholder="React, Python, TensorFlow..." value={proj.technologies} onChange={(e) => updateProject(pIdx, 'technologies', e.target.value)} />
              </InputWrapper>
            </div>
            <InputWrapper label="Link (Optional)">
              <div className="flex items-center gap-2">
                <Link className="w-4 h-4 text-zinc-300 shrink-0" />
                <input className="premium-input" placeholder="https://github.com/..." value={proj.link || ''} onChange={(e) => updateProject(pIdx, 'link', e.target.value)} />
              </div>
            </InputWrapper>

            <div className="space-y-3 mt-3">
              <label className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Description</label>
              {proj.bullets.map((bullet, bIdx) => (
                <div key={bIdx} className="flex gap-2 md:gap-3 items-start group/bullet">
                  <div className="mt-4 h-1.5 w-1.5 rounded-full bg-zinc-300 shrink-0" />
                  <textarea
                    className="flex-1 bg-transparent text-sm leading-relaxed text-zinc-600 focus:text-zinc-900 outline-none resize-none h-14 transition-colors border-b border-transparent focus:border-zinc-200"
                    value={bullet}
                    onChange={(e) => updateProjectBullet(pIdx, bIdx, e.target.value)}
                    placeholder="What did you build or achieve?"
                  />
                  {proj.bullets.length > 1 && (
                    <button onClick={() => removeProjectBullet(pIdx, bIdx)} className="md:opacity-0 md:group-hover/bullet:opacity-100 p-2 text-zinc-300 hover:text-red-500 rounded-lg transition-all shrink-0">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
              <button onClick={() => addProjectBullet(pIdx)} className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-zinc-900 ml-4 transition-colors">
                <Plus className="w-3 h-3" /> Add bullet
              </button>
            </div>
          </GlassCard>
        ))}
      </section>

      {/* ── Skills (Categorized) ── */}
      <section>
        <div className="flex items-center justify-between mb-6 md:mb-8 border-t border-zinc-100 pt-8 md:pt-10">
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-zinc-900">Skills</h2>
        </div>

        {isObjectSkills ? (
          <div className="space-y-4">
            {Object.entries(resumeData.skills).map(([category, value]) => (
              <div key={category} className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3 group">
                <div className="w-full sm:w-40 shrink-0">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">{category}</span>
                </div>
                <div className="flex gap-2 w-full">
                  <input
                    className="premium-input flex-1"
                    value={value}
                    onChange={(e) => updateSkillCategory(category, e.target.value)}
                    placeholder="Python, JavaScript, React..."
                  />
                  <button onClick={() => removeSkillCategory(category)} className="p-2 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 md:opacity-0 md:group-hover:opacity-100 transition-all shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Add new category */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 mt-4">
              <input
                className="premium-input w-full sm:w-48"
                placeholder="New category name..."
                value={newSkillCat}
                onChange={(e) => setNewSkillCat(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newSkillCat.trim()) {
                    addSkillCategory(newSkillCat.trim());
                    setNewSkillCat('');
                  }
                }}
              />
              <button
                onClick={() => { if (newSkillCat.trim()) { addSkillCategory(newSkillCat.trim()); setNewSkillCat(''); } }}
                className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 bg-zinc-100 px-3 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-3 h-3" /> Add Category
              </button>
            </div>
          </div>
        ) : (
          /* Legacy array skills */
          <div className="flex flex-wrap gap-2">
            {(resumeData.skills || []).map(skill => (
              <span key={skill} className="flex items-center gap-2 bg-zinc-900 text-white px-3 py-1.5 rounded-full text-xs font-bold">
                {skill}
                <X className="w-3 h-3 cursor-pointer hover:text-red-400 transition-colors" onClick={() => removeSkillCategory(skill)} />
              </span>
            ))}
          </div>
        )}
      </section>

      {/* ── Achievements ── */}
      <section>
        <div className="flex items-center justify-between mb-6 md:mb-8 border-t border-zinc-100 pt-8 md:pt-10">
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-zinc-900">Achievements & Leadership</h2>
          <button onClick={addAchievement} className="flex items-center gap-1.5 md:gap-2 text-xs font-bold bg-zinc-100 px-2.5 md:px-3 py-1.5 rounded-full hover:bg-zinc-200 transition-colors">
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>

        <div className="space-y-3">
          {resumeData.achievements.map((ach, idx) => (
            <div key={idx} className="flex gap-2 md:gap-3 items-start group">
              <div className="mt-4 h-1.5 w-1.5 rounded-full bg-zinc-300 shrink-0" />
              <textarea
                className="flex-1 bg-transparent text-sm leading-relaxed text-zinc-600 focus:text-zinc-900 outline-none resize-none h-14 transition-colors border-b border-transparent focus:border-zinc-200"
                value={ach}
                onChange={(e) => updateAchievement(idx, e.target.value)}
                placeholder="Describe your achievement..."
              />
              {resumeData.achievements.length > 1 && (
                <button onClick={() => removeAchievement(idx)} className="md:opacity-0 md:group-hover:opacity-100 p-2 text-zinc-300 hover:text-red-500 rounded-lg transition-all shrink-0">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default MasterContent;
