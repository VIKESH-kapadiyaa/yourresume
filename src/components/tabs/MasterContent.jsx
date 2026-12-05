import { useState } from 'react';
import { Plus, Sparkles, X, Trash2, Link } from 'lucide-react';
import useResumeStore from '../../store/useResumeStore';
import { callAI } from '../../utils/aiClient';
import GlassCard from '../ui/GlassCard';
import InputWrapper from '../ui/InputWrapper';

const MasterContent = () => {
  const resumeData = useResumeStore(s => s.resumeData);
  const updatePersonalInfo = useResumeStore(s => s.updatePersonalInfo);
  const visual = useResumeStore(s => s.visual);
  const setVisual = useResumeStore(s => s.setVisual);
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

  const handlePaste = (e, currentArray, targetIdx, updater) => {
    const paste = e.clipboardData.getData('text');
    if (paste.includes('\n') || paste.includes('\r')) {
      e.preventDefault();
      const lines = paste.split(/\r?\n/).map(l => l.replace(/^[*\-•]\s*/, '').trim()).filter(Boolean);
      if (lines.length > 0) {
        const newArray = [...currentArray];
        newArray.splice(targetIdx, 1, ...lines);
        updater(newArray);
      }
    }
  };

  return (
    <div className="space-y-8 md:space-y-12 animate-in fade-in duration-500">
      {/* ── Personal Info ── */}
      <section className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-7 shadow-xs">
        <div className="flex items-center justify-between mb-6 md:mb-8">
          <div>
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-[#EEF3F4] px-3 py-1 rounded-full mb-2">
              Section 01
            </span>
            <h2 className="font-display-tight text-2xl md:text-3xl uppercase tracking-tight text-[#1A1C1E]">Personal Information</h2>
          </div>
          <Sparkles className="text-[#58828B] w-5 h-5" />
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

        <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#1A1C1E] cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={visual.shortLinks !== false}
            onChange={(e) => setVisual('shortLinks', e.target.checked)}
            className="w-4 h-4 rounded accent-[#58828B] cursor-pointer"
          />
          Show short clickable labels (<span className="text-[#58828B] font-bold">LinkedIn | GitHub | Website</span>) instead of full URLs
        </label>

        <InputWrapper label="Summary (Optional)">
          <textarea
            className="premium-input h-24 resize-none leading-relaxed"
            placeholder="A brief professional summary... (leave blank to hide from resume)"
            value={resumeData.summary}
            onChange={(e) => updateSummary(e.target.value)}
          />
        </InputWrapper>

        {/* Profile Photo & Logo Studio */}
        <div className="pt-3 border-t border-[#E8ECEF] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {resumeData.personalInfo.photo ? (
                <div
                  className="w-16 h-16 overflow-hidden border border-[#E8ECEF] bg-zinc-50 shrink-0"
                  style={{
                    borderRadius: visual.photoShape === 'circle' ? '9999px' : visual.photoShape === 'square' ? '2px' : '12px',
                  }}
                >
                  <img
                    src={resumeData.personalInfo.photo}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    style={{
                      objectPosition: visual.photoFocus || 'center',
                      transform: `scale(${visual.photoZoom || 1})`,
                    }}
                  />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#F4F6F7] border border-[#E8ECEF] flex items-center justify-center text-[10px] font-bold text-[#5A6068] uppercase shrink-0">
                  No Photo
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-4 py-2 rounded-full bg-[#EEF3F4] hover:bg-[#DCE6E8] text-[#1A1C1E] text-xs font-bold cursor-pointer transition-colors">
                  {resumeData.personalInfo.photo ? 'Change Photo' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          updatePersonalInfo('photo', reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {resumeData.personalInfo.photo && (
                  <button
                    type="button"
                    onClick={() => updatePersonalInfo('photo', '')}
                    className="px-3.5 py-2 rounded-full bg-[#FBF2F4] hover:bg-[#F4C7CE]/50 text-[#A85D50] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>

            {/* Optional Header Logo */}
            <div className="flex items-center gap-2">
              {resumeData.personalInfo.logo && (
                <img
                  src={resumeData.personalInfo.logo}
                  alt="Logo"
                  className="w-10 h-10 object-contain rounded-lg border border-[#E8ECEF] bg-white p-1"
                />
              )}
              <label className="px-3.5 py-2 rounded-full bg-[#F4F6F7] hover:bg-[#E8ECEF] text-[#1A1C1E] text-xs font-bold cursor-pointer transition-colors">
                {resumeData.personalInfo.logo ? 'Change Logo' : 'Add Logo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        updatePersonalInfo('logo', reader.result);
                      }
                    };
                    reader.readAsDataURL(file);
                    e.target.value = '';
                  }}
                />
              </label>
              {resumeData.personalInfo.logo && (
                <button
                  type="button"
                  onClick={() => updatePersonalInfo('logo', '')}
                  className="px-3 py-2 rounded-full bg-[#FBF2F4] text-[#A85D50] text-xs font-bold cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* Photo Adjustment Controls */}
          {resumeData.personalInfo.photo && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFB] p-4 rounded-2xl border border-[#E8ECEF]">
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-[#5A6068] mb-1.5">
                  <span>Photo Size</span>
                  <span>{visual.photoSize || 64}px</span>
                </div>
                <input
                  type="range"
                  min={44}
                  max={104}
                  step={2}
                  value={visual.photoSize || 64}
                  onChange={(e) => setVisual('photoSize', Number(e.target.value))}
                  className="w-full accent-[#58828B] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-[#5A6068] mb-1.5">
                  <span>Zoom</span>
                  <span>{Number(visual.photoZoom || 1).toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={1.6}
                  step={0.05}
                  value={visual.photoZoom || 1}
                  onChange={(e) => setVisual('photoZoom', Number(e.target.value))}
                  className="w-full accent-[#58828B] cursor-pointer"
                />
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A6068] mb-1.5">Shape</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'square', label: 'Square' },
                    { id: 'rounded', label: 'Rounded' },
                    { id: 'circle', label: 'Circle' },
                  ].map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => setVisual('photoShape', sh.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                        (visual.photoShape || 'rounded') === sh.id
                          ? 'bg-[#1A1C1E] text-white'
                          : 'bg-white border border-[#E8ECEF] text-[#5A6068] hover:border-[#58828B]'
                      }`}
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A6068] mb-1.5">Position &amp; Crop</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {['left', 'right'].map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => setVisual('photoPosition', pos)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold capitalize cursor-pointer transition-colors ${
                        (visual.photoPosition || 'right') === pos
                          ? 'bg-[#58828B] text-white'
                          : 'bg-white border border-[#E8ECEF] text-[#5A6068] hover:border-[#58828B]'
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                  {['top', 'center'].map((foc) => (
                    <button
                      key={foc}
                      type="button"
                      onClick={() => setVisual('photoFocus', foc)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold capitalize cursor-pointer transition-colors ${
                        (visual.photoFocus || 'center') === foc
                          ? 'bg-[#1A1C1E] text-white'
                          : 'bg-white border border-[#E8ECEF] text-[#5A6068] hover:border-[#58828B]'
                      }`}
                    >
                      {foc}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Education ── */}
      <section className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-7 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display-tight text-2xl md:text-3xl uppercase tracking-tight text-[#1A1C1E]">Education</h2>
          <button onClick={addEducation} className="flex items-center gap-1.5 text-xs font-bold bg-[#1A1C1E] hover:bg-[#58828B] text-white px-4 py-2 rounded-full transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
        {resumeData.education.map((edu, idx) => (
          <GlassCard key={edu.id} className="p-4 md:p-6 mb-4 md:mb-6 bg-white border-zinc-200/50 relative group">
            {resumeData.education.length > 1 && (
              <button onClick={() => removeEducation(idx)} className="absolute top-3 right-3 p-1.5 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 opacity-40 md:group-hover:opacity-100 transition-all">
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
      <section className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-7 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display-tight text-2xl md:text-3xl uppercase tracking-tight text-[#1A1C1E]">Experience</h2>
          <button onClick={addExperience} className="flex items-center gap-1.5 text-xs font-bold bg-[#1A1C1E] hover:bg-[#58828B] text-white px-4 py-2 rounded-full transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {resumeData.experience.map((exp, eIdx) => (
          <GlassCard key={exp.id} className="p-4 md:p-6 mb-4 md:mb-6 relative group bg-white border-zinc-200/50">
            {resumeData.experience.length > 1 && (
              <button onClick={() => removeExperience(eIdx)} className="absolute top-3 right-3 p-1.5 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 opacity-40 md:group-hover:opacity-100 transition-all">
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
                    onPaste={(e) => handlePaste(e, exp.bullets, bIdx, (newBullets) => updateExperience(eIdx, 'bullets', newBullets))}
                    placeholder="Describe your achievement..."
                  />
                  <button
                    onClick={() => handleAiImprove(eIdx, bIdx)}
                    disabled={aiLoading === `${eIdx}-${bIdx}`}
                    className="opacity-40 md:group-hover/bullet:opacity-100 p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-all shrink-0 disabled:opacity-50"
                    title="AI Enhance"
                  >
                    {aiLoading === `${eIdx}-${bIdx}` ? (
                      <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                  </button>
                  {exp.bullets.length > 1 && (
                    <button onClick={() => removeBullet(eIdx, bIdx)} className="opacity-40 md:group-hover/bullet:opacity-100 p-2 text-zinc-300 hover:text-red-500 rounded-lg transition-all shrink-0">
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
      <section className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-7 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display-tight text-2xl md:text-3xl uppercase tracking-tight text-[#1A1C1E]">Projects</h2>
          <button onClick={addProject} className="flex items-center gap-1.5 text-xs font-bold bg-[#1A1C1E] hover:bg-[#58828B] text-white px-4 py-2 rounded-full transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {resumeData.projects.map((proj, pIdx) => (
          <GlassCard key={proj.id} className="p-4 md:p-6 mb-4 md:mb-6 relative group bg-white border-zinc-200/50">
            {resumeData.projects.length > 1 && (
              <button onClick={() => removeProject(pIdx)} className="absolute top-3 right-3 p-1.5 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 opacity-40 md:group-hover:opacity-100 transition-all">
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
                    onPaste={(e) => handlePaste(e, proj.bullets, bIdx, (newBullets) => updateProject(pIdx, 'bullets', newBullets))}
                    placeholder="What did you build or achieve?"
                  />
                  {proj.bullets.length > 1 && (
                    <button onClick={() => removeProjectBullet(pIdx, bIdx)} className="opacity-40 md:group-hover/bullet:opacity-100 p-2 text-zinc-300 hover:text-red-500 rounded-lg transition-all shrink-0">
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
      <section className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-7 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display-tight text-2xl md:text-3xl uppercase tracking-tight text-[#1A1C1E]">Skills</h2>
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
                  <button onClick={() => removeSkillCategory(category)} className="p-2 text-zinc-300 hover:text-red-500 rounded-lg hover:bg-red-50 opacity-40 md:group-hover:opacity-100 transition-all shrink-0">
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
      <section className="bg-white rounded-[1.75rem] border border-[#E8ECEF] p-5 md:p-7 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display-tight text-2xl md:text-3xl uppercase tracking-tight text-[#1A1C1E]">Achievements &amp; Leadership</h2>
          <button onClick={addAchievement} className="flex items-center gap-1.5 text-xs font-bold bg-[#1A1C1E] hover:bg-[#58828B] text-white px-4 py-2 rounded-full transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add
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
                onPaste={(e) => handlePaste(e, resumeData.achievements, idx, (newAch) => useResumeStore.setState(s => ({ resumeData: { ...s.resumeData, achievements: newAch } })))}
                placeholder="Describe your achievement..."
              />
              {resumeData.achievements.length > 1 && (
                <button onClick={() => removeAchievement(idx)} className="opacity-40 md:group-hover:opacity-100 p-2 text-zinc-300 hover:text-red-500 rounded-lg transition-all shrink-0">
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
