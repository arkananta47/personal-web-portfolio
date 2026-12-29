import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Camera,
  Crop,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Pencil,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { ApiNotice } from '../components/ApiNotice';
import { ImageEditorModal } from '../components/ImageEditorModal';
import { Reveal } from '../components/Reveal';
import { useToast } from '../components/Toast';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { Achievement, Certification, Education, Experience, Profile } from '../types';

const DEFAULT_GITHUB = 'https://github.com/arkananta47';
const DEFAULT_LINKEDIN = 'https://www.linkedin.com/in/muhaqilalqadri/';

interface AboutPageProps {
  profile: Profile | null;
  profileError: string | null;
  onRetryProfile: () => void;
  onProfileUpdated?: (profile: Profile) => void;
}

export function AboutPage({
  profile,
  profileError,
  onRetryProfile,
  onProfileUpdated,
}: AboutPageProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [pendingAvatarUrl, setPendingAvatarUrl] = useState<string | null>(null);
  const [pendingBannerFile, setPendingBannerFile] = useState<File | null>(null);
  const [pendingBannerUrl, setPendingBannerUrl] = useState<string | null>(null);
  const [previewExpPhoto, setPreviewExpPhoto] = useState<{ src: string; title: string } | null>(null);
  const [sectionError, setSectionError] = useState<string | null>(null);

  const loadSections = useCallback(async () => {
    setLoading(true);
    try {
      const [exp, edu, cert, ach] = await Promise.all([
        api.getExperiences(),
        api.getEducations(),
        api.getCertifications(),
        api.getAchievements(),
      ]);
      setExperiences(exp);
      setEducations(edu);
      setCertifications(cert);
      setAchievements(ach);
      setSectionError(null);
    } catch (err) {
      setSectionError(err instanceof Error ? err.message : 'Unable to load profile sections');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSections();
  }, [loadSections]);

  const handleAvatarSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingAvatarFile(file);
    e.target.value = '';
  };

  const handleAvatarUpload = async (editedFile: File) => {
    setPendingAvatarFile(null);
    setPendingAvatarUrl(null);
    setUploadingAvatar(true);
    try {
      const { url } = await api.uploadProfileAvatar(editedFile);
      if (profile && onProfileUpdated) {
        onProfileUpdated({ ...profile, avatar_url: url });
      } else {
        onRetryProfile();
      }
      showToast('Profile picture updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to upload photo', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleBannerSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingBannerFile(file);
    e.target.value = '';
  };

  const handleBannerUpload = async (editedFile: File) => {
    setPendingBannerFile(null);
    setPendingBannerUrl(null);
    setUploadingBanner(true);
    try {
      const { url } = await api.uploadProfileBanner(editedFile);
      if (profile && onProfileUpdated) {
        onProfileUpdated({ ...profile, banner_url: url });
      } else {
        onRetryProfile();
      }
      showToast('Profile banner updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to upload banner', 'error');
    } finally {
      setUploadingBanner(false);
    }
  };

  const githubUrl = profile?.github_url || DEFAULT_GITHUB;
  const linkedinUrl = profile?.linkedin_url || DEFAULT_LINKEDIN;

  const initials = (profile?.full_name ?? 'Aqil Alqadri')
    .split(' ')
    .filter((w) => w.length > 0 && !w.endsWith('.'))
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 space-y-6">
      {(profileError || sectionError) && !profile && (
        <ApiNotice
          message={profileError || sectionError || 'API unreachable'}
          onRetry={() => {
            onRetryProfile();
            loadSections();
          }}
        />
      )}

      {/* PROFILE HEADER CARD */}
      <section className="overflow-hidden rounded-[2rem] cloud-card animate-fade-up">
        <div className="relative aspect-[3/1] min-h-[140px] max-h-[300px] w-full sky-hero-bg border-b border-slate-800/80 overflow-hidden">
          {profile?.banner_url ? (
            <img
              src={profile.banner_url}
              alt={`${profile.full_name} banner`}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <>
              <div className="cosmic-grid absolute inset-0 opacity-80" aria-hidden="true" />
              <div
                className="pointer-events-none absolute right-10 top-6 h-24 w-24 rounded-full border border-dashed border-sky-400/35 animate-orbit-slow"
                aria-hidden="true"
              />
            </>
          )}

          {user && (
            <div className="absolute right-4 top-4 flex flex-wrap items-center gap-2">
              {profile?.banner_url && (
                <button
                  type="button"
                  onClick={() => setPendingBannerUrl(profile.banner_url)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-sky-300 backdrop-blur hover:bg-sky-500/20 transition cursor-pointer"
                  title="Adjust existing banner"
                >
                  <Crop className="h-3.5 w-3.5" /> Adjust Banner
                </button>
              )}
              <label
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-slate-950/75 px-3.5 py-1.5 text-xs font-semibold text-sky-300 backdrop-blur hover:bg-sky-500/20 transition cursor-pointer"
                title="Upload new banner"
              >
                <Camera className="h-3.5 w-3.5" />
                {uploadingBanner ? 'Uploading...' : 'Upload Banner'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleBannerSelected}
                  disabled={uploadingBanner}
                  className="sr-only"
                />
              </label>
              <Link
                to="/admin?tab=profile"
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-slate-950/75 px-3.5 py-1.5 text-xs font-semibold text-sky-300 backdrop-blur hover:bg-sky-500/20 transition"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit Profile
              </Link>
            </div>
          )}
        </div>

        <div className="px-6 pb-8 sm:px-9">
          <div className="relative -mt-16 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="relative w-fit">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="h-28 w-28 sm:h-36 sm:w-36 rounded-3xl border-4 border-[#0F172A] object-cover bg-slate-900 shadow-2xl"
                />
              ) : (
                <div className="flex h-28 w-28 sm:h-36 sm:w-36 items-center justify-center rounded-3xl border-4 border-[#0F172A] bg-gradient-to-br from-slate-800 to-slate-900 font-display text-4xl font-bold text-sky-300 ring-1 ring-sky-400/30 shadow-2xl">
                  {initials}
                </div>
              )}

              {/* Direct upload & re-crop buttons when signed in */}
              {user && (
                <div className="absolute -bottom-2 -right-2 flex items-center gap-1.5">
                  {profile?.avatar_url && (
                    <button
                      type="button"
                      onClick={() => setPendingAvatarUrl(profile.avatar_url)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0F172A] bg-slate-800 text-sky-300 shadow-lg hover:bg-slate-700 transition cursor-pointer"
                      title="Adjust existing profile picture"
                      aria-label="Adjust profile picture"
                    >
                      <Crop className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <label
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0F172A] bg-sky-400 text-slate-950 shadow-lg hover:bg-sky-300 transition cursor-pointer"
                    title="Upload new profile picture"
                  >
                    <Camera className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAvatarSelected}
                      disabled={uploadingAvatar}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {profile?.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition"
                >
                  <Mail className="h-3.5 w-3.5" /> Email
                </a>
              )}
              {profile?.resume_url && (
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 transition"
                >
                  <FileText className="h-3.5 w-3.5" /> Resume / CV
                </a>
              )}
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-sky-300 transition"
              >
                <Linkedin className="h-3.5 w-3.5 text-sky-400" /> LinkedIn
              </a>
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-sky-300 transition"
              >
                <Github className="h-3.5 w-3.5" /> GitHub
              </a>
            </div>
          </div>

          <div className="mt-5">
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-100">
              {profile?.full_name ?? 'Aqil Alqadri'}
            </h1>
            <p className="mt-1.5 text-base sm:text-lg text-slate-300">
              {profile?.headline ??
                'Informatics Engineering Student at ITS · Focused on Data Analysis, SQL & Statistics'}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-amber-300" />
                {profile?.location ?? 'Surabaya, Indonesia'}
              </span>
              {educations[0] && (
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-sky-400" />
                  {educations[0].institution}
                </span>
              )}
              {uploadingAvatar && (
                <span className="text-xs font-medium text-sky-300 animate-pulse">
                  Uploading photo...
                </span>
              )}
            </div>

            {profile?.availability && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {profile.availability}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 2-COLUMN LINKEDIN-STYLE CONTENT */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* ABOUT */}
          <Reveal variant="up">
            <section className="rounded-3xl cloud-card p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-slate-100">About</h2>
                {user && (
                  <Link
                    to="/admin?tab=profile"
                    className="text-xs font-medium text-sky-300 hover:underline"
                  >
                    Edit
                  </Link>
                )}
              </div>
              <div className="mt-3 space-y-3 text-sm sm:text-[15px] leading-relaxed text-slate-300 whitespace-pre-line">
                {profile?.bio ??
                  'Undergraduate Informatics Engineering student at ITS focusing on data analysis, SQL, and statistics.'}
              </div>
            </section>
          </Reveal>

          {/* EXPERIENCE */}
          <Reveal variant="up" delay={60}>
            <section className="rounded-3xl cloud-card p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-slate-100">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                    <Briefcase className="h-4 w-4" />
                  </span>
                  Experience
                </h2>
                {user && (
                  <Link
                    to="/admin?tab=experiences"
                    className="text-xs font-medium text-sky-300 hover:underline"
                  >
                    + Add / Manage
                  </Link>
                )}
              </div>

              <div className="mt-6 divide-y divide-slate-800/80">
                {loading ? (
                  <div className="h-24 rounded-2xl bg-slate-800/40 animate-pulse" />
                ) : experiences.length > 0 ? (
                  experiences.map((exp) => (
                    <div key={exp.id} className="py-5 first:pt-0 last:pb-0">
                      <div className="flex gap-4">
                        {/* Company / Organization Logo */}
                        <div className="shrink-0">
                          {exp.logo_url ? (
                            <img
                              src={exp.logo_url}
                              alt={exp.company}
                              className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl border border-slate-700/80 bg-white object-contain p-1 shadow-sm"
                            />
                          ) : (
                            <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                              <Briefcase className="h-5 w-5" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <h3 className="font-display text-base sm:text-lg font-bold text-slate-100">
                                {exp.title}
                              </h3>
                              <p className="text-sm text-slate-300">
                                {exp.company}
                                {exp.employment_type && (
                                  <span className="text-slate-500"> &middot; {exp.employment_type}</span>
                                )}
                              </p>
                            </div>
                            <div className="text-xs text-slate-400 sm:text-right shrink-0">
                              <p>
                                {exp.start_date} &ndash; {exp.is_current ? 'Present' : exp.end_date}
                              </p>
                              {(exp.location || exp.location_type) && (
                                <p className="mt-0.5 text-slate-500">
                                  {[exp.location, exp.location_type].filter(Boolean).join(' · ')}
                                </p>
                              )}
                            </div>
                          </div>
                          {exp.description && (
                            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 whitespace-pre-line">
                              {exp.description}
                            </p>
                          )}
                          {exp.image_url && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewExpPhoto({
                                  src: exp.image_url,
                                  title: `${exp.title} — ${exp.company}`,
                                })
                              }
                              className="group mt-3 block overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 cursor-zoom-in max-w-md"
                            >
                              <img
                                src={exp.image_url}
                                alt={`${exp.title} documentation`}
                                className="h-44 sm:h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </button>
                          )}
                          {exp.skills.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {exp.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="rounded-full border border-slate-800 bg-slate-900/70 px-2.5 py-0.5 text-[11px] text-slate-300"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No experiences added yet.</p>
                )}
              </div>
            </section>
          </Reveal>

          {/* EDUCATION */}
          <Reveal variant="up" delay={90}>
            <section className="rounded-3xl cloud-card p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-slate-100">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/10 text-amber-300">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  Education
                </h2>
                {user && (
                  <Link
                    to="/admin?tab=educations"
                    className="text-xs font-medium text-sky-300 hover:underline"
                  >
                    + Add / Manage
                  </Link>
                )}
              </div>

              <div className="mt-6 divide-y divide-slate-800/80">
                {loading ? (
                  <div className="h-24 rounded-2xl bg-slate-800/40 animate-pulse" />
                ) : educations.length > 0 ? (
                  educations.map((edu) => (
                    <div key={edu.id} className="py-5 first:pt-0 last:pb-0">
                      <div className="flex gap-4">
                        {/* School / Campus Logo */}
                        <div className="shrink-0">
                          {edu.logo_url ? (
                            <img
                              src={edu.logo_url}
                              alt={edu.institution}
                              className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl border border-slate-700/80 bg-white object-contain p-1 shadow-sm"
                            />
                          ) : (
                            <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/10 text-amber-300">
                              <GraduationCap className="h-5 w-5" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <h3 className="font-display text-base sm:text-lg font-bold text-slate-100">
                                {edu.institution}
                              </h3>
                              <p className="text-sm text-slate-300">
                                {[edu.degree, edu.field_of_study].filter(Boolean).join(' — ')}
                              </p>
                              {edu.gpa && (
                                <p className="mt-1 text-xs font-medium text-sky-300">GPA: {edu.gpa}</p>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 sm:text-right shrink-0">
                              <p>
                                {edu.start_date} &ndash; {edu.is_current ? 'Present' : edu.end_date}
                              </p>
                              {edu.location && <p className="mt-0.5 text-slate-500">{edu.location}</p>}
                            </div>
                          </div>
                          {edu.activities_societies && (
                            <p className="mt-2 text-xs text-slate-300">
                              <span className="text-slate-500">Activities &amp; Societies: </span>
                              {edu.activities_societies}
                            </p>
                          )}
                          {edu.description && (
                            <p className="mt-2 text-sm leading-relaxed text-slate-300 whitespace-pre-line">
                              {edu.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No education entries added yet.</p>
                )}
              </div>
            </section>
          </Reveal>

          {/* CERTIFICATIONS */}
          <Reveal variant="up" delay={110}>
            <section className="rounded-3xl cloud-card p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-slate-100">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
                    <BadgeCheck className="h-4 w-4" />
                  </span>
                  Licenses &amp; Certifications
                </h2>
                {user && (
                  <Link
                    to="/admin?tab=certifications"
                    className="text-xs font-medium text-sky-300 hover:underline"
                  >
                    + Add / Manage
                  </Link>
                )}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {certifications.length > 0 ? (
                  certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-4 transition hover:border-emerald-400/35"
                    >
                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-100">
                        {cert.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-300">{cert.issuing_organization}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Issued {cert.issue_date}
                        {cert.expiration_date ? ` · Expires ${cert.expiration_date}` : ''}
                      </p>
                      {cert.credential_id && (
                        <p className="mt-1 font-mono text-[11px] text-slate-500">
                          ID: {cert.credential_id}
                        </p>
                      )}
                      {cert.credential_url && (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-sky-300 hover:border-sky-400/50"
                        >
                          Show credential <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400 sm:col-span-2">
                    No certifications added yet.
                  </p>
                )}
              </div>
            </section>
          </Reveal>

          {/* HONORS & AWARDS */}
          <Reveal variant="up" delay={120}>
            <section className="rounded-3xl cloud-card p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-slate-100">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/10 text-amber-300">
                    <Trophy className="h-4 w-4" />
                  </span>
                  Honors &amp; Awards
                </h2>
                {user && (
                  <Link
                    to="/admin?tab=achievements"
                    className="text-xs font-medium text-sky-300 hover:underline"
                  >
                    + Add / Manage
                  </Link>
                )}
              </div>

              <div className="mt-6 divide-y divide-slate-800/80">
                {achievements.length > 0 ? (
                  achievements.map((award) => (
                    <div key={award.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-100">
                          <Award className="h-4 w-4 text-amber-300 shrink-0" />
                          {award.title}
                        </h3>
                        {award.date_label && (
                          <span className="text-xs text-slate-400">{award.date_label}</span>
                        )}
                      </div>
                      {award.issuer && <p className="mt-0.5 text-xs text-slate-300">{award.issuer}</p>}
                      {award.description && (
                        <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                          {award.description}
                        </p>
                      )}
                      {award.link_url && (
                        <a
                          href={award.link_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:underline"
                        >
                          Reference <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No awards added yet.</p>
                )}
              </div>
            </section>
          </Reveal>
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <Reveal variant="right">
            <section className="rounded-3xl cloud-card p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-100">
                  <Sparkles className="h-4 w-4 text-indigo-300" /> Skills &amp; Tools
                </h2>
                {user && (
                  <Link
                    to="/admin?tab=profile"
                    className="text-xs font-medium text-sky-300 hover:underline"
                  >
                    Edit
                  </Link>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {(
                  profile?.skills ?? [
                    'Python',
                    'SQL',
                    'PostgreSQL',
                    'Pandas',
                    'NumPy',
                    'Data Cleaning',
                    'Exploratory Data Analysis',
                    'Data Visualization',
                    'Excel',
                    'Statistics',
                  ]
                ).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-slate-700/80 bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/40 hover:text-sky-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          </Reveal>

          <Reveal variant="right" delay={80}>
            <section className="rounded-3xl cloud-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-100">Profile Snapshot</h2>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-3.5">
                  <p className="font-display text-2xl font-bold text-sky-300">
                    {experiences.length}
                  </p>
                  <p className="text-[11px] text-slate-400">Experiences</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-3.5">
                  <p className="font-display text-2xl font-bold text-emerald-300">
                    {certifications.length}
                  </p>
                  <p className="text-[11px] text-slate-400">Certifications</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-3.5">
                  <p className="font-display text-2xl font-bold text-amber-300">
                    {educations.length}
                  </p>
                  <p className="text-[11px] text-slate-400">Education</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-3.5">
                  <p className="font-display text-2xl font-bold text-indigo-300">
                    {achievements.length}
                  </p>
                  <p className="text-[11px] text-slate-400">Awards</p>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-2.5 text-xs">
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1120]/60 px-3.5 py-2.5 text-slate-300 hover:border-sky-400/40 hover:text-sky-200 transition"
                >
                  <span className="inline-flex items-center gap-2">
                    <Linkedin className="h-3.5 w-3.5 text-sky-400" /> LinkedIn
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                </a>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1120]/60 px-3.5 py-2.5 text-slate-300 hover:border-sky-400/40 hover:text-sky-200 transition"
                >
                  <span className="inline-flex items-center gap-2">
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                </a>
              </div>
            </section>
          </Reveal>
        </aside>
      </div>
      <ImageEditorModal
        file={pendingAvatarFile}
        sourceUrl={pendingAvatarUrl}
        title="Edit Profile Picture"
        defaultAspect="1:1"
        defaultFit="cover"
        defaultBackdrop="dark"
        onCancel={() => {
          setPendingAvatarFile(null);
          setPendingAvatarUrl(null);
        }}
        onSave={handleAvatarUpload}
      />
      <ImageEditorModal
        file={pendingBannerFile}
        sourceUrl={pendingBannerUrl}
        title="Edit Profile Banner (3:1)"
        defaultAspect="3:1"
        defaultFit="cover"
        defaultBackdrop="dark"
        onCancel={() => {
          setPendingBannerFile(null);
          setPendingBannerUrl(null);
        }}
        onSave={handleBannerUpload}
      />

      {previewExpPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setPreviewExpPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={previewExpPhoto.title}
        >
          <div
            className="relative max-h-[92vh] max-w-4xl w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <p className="truncate text-sm font-semibold text-slate-100">
                {previewExpPhoto.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewExpPhoto(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex max-h-[82vh] items-center justify-center bg-slate-950 p-3">
              <img
                src={previewExpPhoto.src}
                alt={previewExpPhoto.title}
                className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
