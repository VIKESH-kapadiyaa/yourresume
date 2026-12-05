import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

/**
 * Upsert user profile in public.profiles
 */
export async function syncUserProfile(userId, profile) {
  if (!supabase || !userId) return;
  try {
    await supabase.from('profiles').upsert(
      {
        id: userId,
        full_name: profile.fullName || profile.name || '',
        email: profile.email || '',
        target_role: profile.targetRole || '',
        avatar_url: profile.avatarUrl || '',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  } catch (err) {
    console.warn('Supabase profile sync skipped:', err?.message);
  }
}

/**
 * Save current resumeData, visual, and activeTemplate for user
 */
export async function saveResumeToCloud(userId, { resumeData, visual, activeTemplate }) {
  if (!supabase || !userId) return;
  try {
    await supabase.from('resumes').upsert(
      {
        user_id: userId,
        title: resumeData?.personalInfo?.fullName || 'Untitled Resume',
        resume_data: resumeData,
        visual,
        active_template: activeTemplate,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
  } catch (err) {
    console.warn('Supabase resume save skipped:', err?.message);
  }
}

/**
 * Load user's profile, resume, versions, and latest ATS report from Supabase
 */
export async function loadUserCloudData(userId) {
  if (!supabase || !userId) return null;
  try {
    const [profileRes, resumeRes, versionsRes, atsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('resumes').select('*').eq('user_id', userId).maybeSingle(),
      supabase
        .from('resume_versions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('ats_reports')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    return {
      profile: profileRes?.data || null,
      resume: resumeRes?.data || null,
      versions: (versionsRes?.data || []).map((v) => ({
        id: v.id,
        name: v.name,
        timestamp: v.created_at,
        data: v.data,
        visual: v.visual,
        template: v.template,
      })),
      atsReport: atsRes?.data?.results || null,
      jobDescription: atsRes?.data?.job_description || '',
    };
  } catch (err) {
    console.warn('Supabase cloud load skipped:', err?.message);
    return null;
  }
}

/**
 * Save a new version snapshot to public.resume_versions
 */
export async function saveVersionToCloud(userId, version) {
  if (!supabase || !userId || !version) return null;
  try {
    const { data } = await supabase
      .from('resume_versions')
      .insert({
        user_id: userId,
        name: version.name,
        data: version.data,
        visual: version.visual,
        template: version.template,
      })
      .select()
      .single();
    return data;
  } catch (err) {
    console.warn('Supabase version save skipped:', err?.message);
    return null;
  }
}

/**
 * Delete a version snapshot from public.resume_versions
 */
export async function deleteVersionFromCloud(userId, versionId) {
  if (!supabase || !userId || !versionId) return;
  try {
    await supabase
      .from('resume_versions')
      .delete()
      .eq('user_id', userId)
      .eq('id', versionId);
  } catch (err) {
    console.warn('Supabase version delete skipped:', err?.message);
  }
}

/**
 * Save ATS diagnostics report to public.ats_reports
 */
export async function saveAtsReportToCloud(userId, jobDescription, results) {
  if (!supabase || !userId || !results) return;
  try {
    await supabase.from('ats_reports').insert({
      user_id: userId,
      job_description: jobDescription || '',
      results,
    });
  } catch (err) {
    console.warn('Supabase ATS save skipped:', err?.message);
  }
}
