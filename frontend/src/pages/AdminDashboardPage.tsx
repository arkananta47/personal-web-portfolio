import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Crop,
  FolderKanban,
  GraduationCap,
  ImagePlus,
  Images,
  Link2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  AchievementManager,
  CertificationManager,
  EducationManager,
  ExperienceManager,
} from '../components/AdminProfileSections';
import { ImageEditorModal } from '../components/ImageEditorModal';
import { ReorderButtons, ReorderItem, useSmoothReorder } from '../components/ReorderList';
import { useToast } from '../components/Toast';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { PlatformIcon, detectPlatform } from '../lib/platforms';
import type {
  Achievement,
  Activity,
  ActivityPayload,
  Certification,
  Education,
  Experience,
  Profile,
  ProfilePayload,
  Project,
  ProjectPayload,
} from '../types';

type TabKey =
  | 'profile'
  | 'experiences'
  | 'educations'
  | 'certifications'
  | 'achievements'
  | 'projects'
  | 'activities';

const VALID_TABS: TabKey[] = [
  'profile',
  'experiences',
  'educations',
  'certifications',
  'achievements',
  'projects',
  'activities',
];

const emptyProject: ProjectPayload = {
  flight_code: '',
  title: '',
  summary: '',
  description: '',
  category: 'Data Analysis',
  route_from: '',
  route_to: '',
  tech_stack: [],
  live_url: '',
  repo_url: '',
  links: [],
  image_url: '',
  gallery: [],
  featured: false,
  year: String(new Date().getFullYear()),
  status: 'Completed',
  sort_order: 0,
};

const emptyActivity: ActivityPayload = {
  flight_code: '',
  title: '',
  category: 'Workshop',
  organization: '',
  location: '',
  activity_date: new Date().toISOString().slice(0, 10),
  date_label: '',
  description: '',
  impact: '',
  link_url: '',
  image_url: '',
  highlight: false,
};

const emptyProfile: ProfilePayload = {
  full_name: '',
  callsign: '',
  headline: '',
  bio: '',
  location: 'Surabaya, Indonesia',
  home_base_code: 'ITS',
  email: '',
  github_url: 'https://github.com/arkananta47',
  linkedin_url: 'https://www.linkedin.com/in/muhaqilalqadri/',
  website_url: '',
  avatar_url: '',
  banner_url: '',
  resume_url: '',
  availability: 'Open to data internships & research',
  skills: [],
  years_experience: 'S1 - ITS',
};

const inputCls = 'mt-1 w-full rounded-xl dark-input px-3.5 py-2.5 text-sm';
const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-slate-400';

export function AdminDashboardPage({
  onProfileUpdated,
}: {
  onProfileUpdated: (profile: Profile) => void;
}) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') as TabKey;
  const [activeTab, setActiveTab] = useState<TabKey>(
    VALID_TABS.includes(initialTab) ? initialTab : 'profile',
  );

  // Data state
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [profileForm, setProfileForm] = useState<ProfilePayload>(emptyProfile);
  const [skillsText, setSkillsText] = useState('');
  const [loading, setLoading] = useState(true);

  // Project form state
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [projectForm, setProjectForm] = useState<ProjectPayload>(emptyProject);
  const [techStackText, setTechStackText] = useState('');
  const [uploadingProjectImage, setUploadingProjectImage] = useState(false);
  const [uploadingGalleryImage, setUploadingGalleryImage] = useState(false);

  // Activity form state
  const [editingActivityId, setEditingActivityId] = useState<number | null>(null);
  const [activityFormOpen, setActivityFormOpen] = useState(false);
  const [activityForm, setActivityForm] = useState<ActivityPayload>(emptyActivity);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [editorState, setEditorState] = useState<{
    file?: File | null;
    sourceUrl?: string | null;
    target: 'avatar' | 'banner' | 'project' | 'projectGallery' | 'activity';
    galleryIndex?: number;
  } | null>(null);

  const persistProjectOrder = useCallback(async (ids: number[]) => {
    await api.reorderItems('projects', ids);
  }, []);
  const handleProjectOrderError = useCallback(
    (err: unknown) => showToast(err instanceof Error ? err.message : 'Reorder failed', 'error'),
    [showToast],
  );
  const {
    items: orderedProjects,
    containerRef: projectsListRef,
    movedId: movedProjectId,
    savingOrder: reorderingProjects,
    move: handleReorderProjects,
  } = useSmoothReorder(projects, persistProjectOrder, handleProjectOrderError, setProjects);

  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [projData, actData, expData, eduData, certData, achData, profData] =
        await Promise.all([
          api.getProjects(),
          api.getActivities(),
          api.getExperiences(),
          api.getEducations(),
          api.getCertifications(),
          api.getAchievements(),
          api.getProfile().catch(() => null),
        ]);
      setProjects(projData);
      setActivities(actData);
      setExperiences(expData);
      setEducations(eduData);
      setCertifications(certData);
      setAchievements(achData);
      if (profData) {
        const { id: _id, updated_at: _updated, ...rest } = profData;
        setProfileForm({ ...rest, website_url: '' });
        setSkillsText(rest.skills.join(', '));
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const switchTab = (tab: TabKey) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // --- Project handlers ---
  const openNewProject = () => {
    setEditingProjectId(null);
    setProjectForm({
      ...emptyProject,
      flight_code: `DA-${String(projects.length + 1).padStart(2, '0')}`,
      sort_order: projects.length + 1,
    });
    setTechStackText('');
    setProjectFormOpen(true);
  };

  const openEditProject = (project: Project) => {
    setEditingProjectId(project.id);
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = project;
    setProjectForm({
      ...rest,
      links: Array.isArray(rest.links) ? rest.links : [],
      gallery: Array.isArray(rest.gallery) ? rest.gallery : [],
    });
    setTechStackText(rest.tech_stack.join(', '));
    setProjectFormOpen(true);
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: ProjectPayload = {
      ...projectForm,
      tech_stack: techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      links: (projectForm.links ?? [])
        .map((l) => ({ label: l.label.trim(), url: l.url.trim() }))
        .filter((l) => l.url.length > 0),
      gallery: (projectForm.gallery ?? [])
        .map((g) => ({ image_url: g.image_url.trim(), caption: g.caption.trim() }))
        .filter((g) => g.image_url.length > 0),
    };
    try {
      if (editingProjectId) {
        await api.updateProject(editingProjectId, payload);
        showToast('Project updated');
      } else {
        await api.createProject(payload);
        showToast('Project created');
      }
      setProjectFormOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save project', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (project: Project) => {
    if (!window.confirm(`Delete "${project.title}"?`)) return;
    try {
      await api.deleteProject(project.id);
      showToast('Project deleted');
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete project', 'error');
    }
  };

  const handleSelectImage = (
    e: ChangeEvent<HTMLInputElement>,
    target: 'avatar' | 'banner' | 'project' | 'projectGallery' | 'activity',
    galleryIndex?: number,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditorState({ file, target, galleryIndex });
    e.target.value = '';
  };

  const handleEditedImageSave = async (editedFile: File) => {
    const target = editorState?.target;
    const galleryIndex = editorState?.galleryIndex;
    setEditorState(null);
    if (!target) return;

    if (target === 'avatar') {
      setUploadingAvatar(true);
      try {
        const result = await api.uploadProfileAvatar(editedFile);
        setProfileForm((prev) => ({ ...prev, avatar_url: result.url }));
        onProfileUpdated({ ...(profileForm as Profile), id: 1, avatar_url: result.url });
        showToast('Profile picture uploaded');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Avatar upload failed', 'error');
      } finally {
        setUploadingAvatar(false);
      }
      return;
    }

    if (target === 'banner') {
      setUploadingBanner(true);
      try {
        const result = await api.uploadProfileBanner(editedFile);
        setProfileForm((prev) => ({ ...prev, banner_url: result.url }));
        onProfileUpdated({ ...(profileForm as Profile), id: 1, banner_url: result.url });
        showToast('Profile banner uploaded');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Banner upload failed', 'error');
      } finally {
        setUploadingBanner(false);
      }
      return;
    }

    if (target === 'project') {
      setUploadingProjectImage(true);
      try {
        const result = await api.uploadProjectImage(editedFile);
        setProjectForm((prev) => ({ ...prev, image_url: result.url }));
        showToast('Project preview uploaded');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Image upload failed', 'error');
      } finally {
        setUploadingProjectImage(false);
      }
      return;
    }

    if (target === 'projectGallery') {
      setUploadingGalleryImage(true);
      try {
        const result = await api.uploadProjectImage(editedFile);
        setProjectForm((prev) => {
          const list = [...(prev.gallery ?? [])];
          if (galleryIndex !== undefined && list[galleryIndex]) {
            list[galleryIndex] = { ...list[galleryIndex], image_url: result.url };
          } else {
            list.push({ image_url: result.url, caption: '' });
          }
          return { ...prev, gallery: list };
        });
        showToast(galleryIndex !== undefined ? 'Photo updated' : 'Photo added to gallery');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gallery upload failed', 'error');
      } finally {
        setUploadingGalleryImage(false);
      }
      return;
    }

    setUploadingImage(true);
    try {
      const result = await api.uploadActivityImage(editedFile);
      setActivityForm((prev) => ({ ...prev, image_url: result.url }));
      showToast('Photo uploaded');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  // --- Activity handlers ---
  const openNewActivity = () => {
    setEditingActivityId(null);
    setActivityForm({
      ...emptyActivity,
      flight_code: `ACT-${String(activities.length + 1).padStart(2, '0')}`,
    });
    setActivityFormOpen(true);
  };

  const openEditActivity = (activity: Activity) => {
    setEditingActivityId(activity.id);
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = activity;
    setActivityForm({ ...rest, image_url: rest.image_url ?? '' });
    setActivityFormOpen(true);
  };

  const handleSaveActivity = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingActivityId) {
        await api.updateActivity(editingActivityId, activityForm);
        showToast('Activity updated');
      } else {
        await api.createActivity(activityForm);
        showToast('Activity added');
      }
      setActivityFormOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save activity', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteActivity = async (activity: Activity) => {
    if (!window.confirm(`Delete "${activity.title}"?`)) return;
    try {
      await api.deleteActivity(activity.id);
      showToast('Activity deleted');
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete activity', 'error');
    }
  };

  // --- Profile handler ---
  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: ProfilePayload = {
      ...profileForm,
      website_url: '',
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      const updated = await api.updateProfile(payload);
      onProfileUpdated(updated);
      showToast('Profile saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: TabKey; label: string; icon: typeof UserCircle2 }[] = [
    { key: 'profile', label: 'Profile', icon: UserCircle2 },
    { key: 'experiences', label: `Experience (${experiences.length})`, icon: Briefcase },
    { key: 'educations', label: `Education (${educations.length})`, icon: GraduationCap },
    { key: 'certifications', label: `Certifications (${certifications.length})`, icon: BadgeCheck },
    { key: 'achievements', label: `Awards (${achievements.length})`, icon: Trophy },
    { key: 'projects', label: `Projects (${projects.length})`, icon: FolderKanban },
    { key: 'activities', label: `Activities (${activities.length})`, icon: CalendarDays },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl cloud-card p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">Admin Panel</h1>
          <p className="mt-1 text-xs text-slate-400">Signed in as {user?.email}</p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-400/35 bg-slate-900 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 transition cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => switchTab(key)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === key
                ? 'bg-sky-400 text-slate-950'
                : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-8 h-56 rounded-3xl bg-slate-800/40 animate-pulse" />
      ) : (
        <div className="mt-7">
          {/* ==================== PROFILE TAB ==================== */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="rounded-3xl cloud-card p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-bold text-slate-100">
                Profile &amp; Contact
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input
                    className={inputCls}
                    value={profileForm.full_name}
                    onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    className={inputCls}
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    placeholder="Surabaya, Indonesia"
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Headline</label>
                <input
                  className={inputCls}
                  value={profileForm.headline}
                  onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className={labelCls}>About</label>
                <textarea
                  rows={5}
                  className={inputCls}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Availability</label>
                  <input
                    className={inputCls}
                    value={profileForm.availability}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, availability: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Skills (comma separated)</label>
                  <input
                    className={inputCls}
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="Python, SQL, PostgreSQL, Pandas, Excel, Statistics"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Email (optional)</label>
                  <input
                    className={inputCls}
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>GitHub URL</label>
                  <input
                    className={inputCls}
                    value={profileForm.github_url}
                    onChange={(e) => setProfileForm({ ...profileForm, github_url: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>LinkedIn URL</label>
                  <input
                    className={inputCls}
                    value={profileForm.linkedin_url}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, linkedin_url: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Resume / CV URL (optional)</label>
                  <input
                    className={inputCls}
                    value={profileForm.resume_url}
                    onChange={(e) => setProfileForm({ ...profileForm, resume_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="sm:col-span-2 rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className={labelCls}>Profile Picture</label>
                    <div className="flex items-center gap-2">
                      {profileForm.avatar_url && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditorState({ sourceUrl: profileForm.avatar_url, target: 'avatar' })
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/50 cursor-pointer"
                        >
                          <Crop className="h-3.5 w-3.5" /> Edit / Crop
                        </button>
                      )}
                      <label className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer">
                        <ImagePlus className="h-3.5 w-3.5" />
                        {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleSelectImage(e, 'avatar')}
                          disabled={uploadingAvatar}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {profileForm.avatar_url && (
                      <div className="relative w-fit shrink-0">
                        <img
                          src={profileForm.avatar_url}
                          alt="Profile preview"
                          className="h-20 w-20 rounded-2xl border border-slate-700 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setProfileForm({ ...profileForm, avatar_url: '' })}
                          className="absolute -right-2 -top-2 rounded-full bg-slate-950 p-1 text-slate-300 hover:text-rose-300 border border-slate-700 cursor-pointer"
                          aria-label="Remove profile picture"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                    <input
                      className={inputCls}
                      value={profileForm.avatar_url}
                      onChange={(e) => setProfileForm({ ...profileForm, avatar_url: e.target.value })}
                      placeholder="Upload JPG/PNG/WEBP above (max 5 MB) or paste an image URL"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className={labelCls}>Profile Cover Banner (3:1)</label>
                    <div className="flex items-center gap-2">
                      {profileForm.banner_url && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditorState({ sourceUrl: profileForm.banner_url, target: 'banner' })
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/50 cursor-pointer"
                        >
                          <Crop className="h-3.5 w-3.5" /> Edit / Crop
                        </button>
                      )}
                      <label className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer">
                        <ImagePlus className="h-3.5 w-3.5" />
                        {uploadingBanner ? 'Uploading...' : 'Upload Banner'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleSelectImage(e, 'banner')}
                          disabled={uploadingBanner}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  {profileForm.banner_url && (
                    <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950 aspect-[3/1]">
                      <img
                        src={profileForm.banner_url}
                        alt="Profile banner preview"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setProfileForm({ ...profileForm, banner_url: '' })}
                        className="absolute right-2 top-2 rounded-full bg-slate-950/80 p-1.5 text-slate-300 hover:text-rose-300 cursor-pointer"
                        aria-label="Remove profile banner"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  <input
                    className={inputCls}
                    value={profileForm.banner_url}
                    onChange={(e) => setProfileForm({ ...profileForm, banner_url: e.target.value })}
                    placeholder="Upload JPG/PNG/WEBP above (max 5 MB) or paste a banner URL"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}

          {/* ==================== LINKEDIN-STYLE SECTIONS ==================== */}
          {activeTab === 'experiences' && (
            <ExperienceManager
              items={experiences}
              onRefresh={loadAll}
              onOrderChange={setExperiences}
            />
          )}
          {activeTab === 'educations' && (
            <EducationManager
              items={educations}
              onRefresh={loadAll}
              onOrderChange={setEducations}
            />
          )}
          {activeTab === 'certifications' && (
            <CertificationManager
              items={certifications}
              onRefresh={loadAll}
              onOrderChange={setCertifications}
            />
          )}
          {activeTab === 'achievements' && (
            <AchievementManager
              items={achievements}
              onRefresh={loadAll}
              onOrderChange={setAchievements}
            />
          )}

          {/* ==================== PROJECTS TAB ==================== */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-100">Projects</h2>
                <button
                  type="button"
                  onClick={openNewProject}
                  className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Project
                </button>
              </div>

              {projectFormOpen && (
                <form
                  onSubmit={handleSaveProject}
                  className="rounded-3xl cloud-card p-6 space-y-4 border-sky-400/40"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-slate-100">
                      {editingProjectId ? 'Edit Project' : 'New Project'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setProjectFormOpen(false)}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <input
                        className={inputCls}
                        value={projectForm.category}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, category: e.target.value })
                        }
                        placeholder="Data Analysis / SQL"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Year</label>
                      <input
                        className={inputCls}
                        value={projectForm.year}
                        onChange={(e) => setProjectForm({ ...projectForm, year: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>Status</label>
                      <select
                        className={inputCls}
                        value={projectForm.status}
                        onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                      >
                        <option value="Completed">Completed</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Live">Live</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Tools &amp; Libraries (comma separated)</label>
                      <input
                        className={inputCls}
                        value={techStackText}
                        onChange={(e) => setTechStackText(e.target.value)}
                        placeholder="Python, SQL, Pandas, Seaborn, Power BI"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Summary</label>
                    <input
                      className={inputCls}
                      value={projectForm.summary}
                      onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Details</label>
                    <textarea
                      rows={4}
                      className={inputCls}
                      value={projectForm.description}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, description: e.target.value })
                      }
                      required
                    />
                  </div>

                  {/* Links & Resources with automatic platform icon detection */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label className={`${labelCls} inline-flex items-center gap-1.5`}>
                          <Link2 className="h-3.5 w-3.5 text-sky-400" /> Project Links &amp; Resources
                        </label>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Paste any URL (GitHub, Google Drive, Colab, Kaggle, Power BI, Tableau, Slides, YouTube, PDF, etc.) — the logo automatically matches the platform.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setProjectForm((prev) => ({
                            ...prev,
                            links: [...(prev.links ?? []), { label: '', url: '' }],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Link
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                          <span>Primary Link 1 (Dashboard / Report / Drive)</span>
                          {projectForm.live_url && (
                            <span className="inline-flex items-center gap-1 text-sky-300">
                              <PlatformIcon url={projectForm.live_url} className="h-3.5 w-3.5" />
                              {detectPlatform(projectForm.live_url).name}
                            </span>
                          )}
                        </label>
                        <div className="relative mt-1">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                            <PlatformIcon url={projectForm.live_url} className="h-4 w-4" />
                          </span>
                          <input
                            className="w-full rounded-xl dark-input py-2.5 pl-9 pr-3.5 text-sm"
                            value={projectForm.live_url}
                            onChange={(e) =>
                              setProjectForm({ ...projectForm, live_url: e.target.value })
                            }
                            placeholder="https://drive.google.com/... or Power BI / Looker URL"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                          <span>Primary Link 2 (Repository / Notebook)</span>
                          {projectForm.repo_url && (
                            <span className="inline-flex items-center gap-1 text-sky-300">
                              <PlatformIcon url={projectForm.repo_url} className="h-3.5 w-3.5" />
                              {detectPlatform(projectForm.repo_url).name}
                            </span>
                          )}
                        </label>
                        <div className="relative mt-1">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                            <PlatformIcon url={projectForm.repo_url} className="h-4 w-4" />
                          </span>
                          <input
                            className="w-full rounded-xl dark-input py-2.5 pl-9 pr-3.5 text-sm"
                            value={projectForm.repo_url}
                            onChange={(e) =>
                              setProjectForm({ ...projectForm, repo_url: e.target.value })
                            }
                            placeholder="https://github.com/... or Colab / Kaggle URL"
                          />
                        </div>
                      </div>
                    </div>

                    {(projectForm.links ?? []).length > 0 && (
                      <div className="space-y-2.5 border-t border-slate-800/80 pt-3">
                        <p className="text-[11px] font-medium text-slate-400">Additional Links</p>
                        {(projectForm.links ?? []).map((linkItem, idx) => {
                          const meta = detectPlatform(linkItem.url);
                          return (
                            <div
                              key={idx}
                              className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/50 p-3 sm:flex-row sm:items-center"
                            >
                              <div
                                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${meta.badgeClass}`}
                                title={`Detected platform: ${meta.name}`}
                              >
                                <PlatformIcon url={linkItem.url} className="h-4 w-4" />
                              </div>
                              <input
                                className="w-full sm:w-44 rounded-lg dark-input px-3 py-2 text-xs"
                                value={linkItem.label}
                                onChange={(e) => {
                                  const next = [...(projectForm.links ?? [])];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  setProjectForm({ ...projectForm, links: next });
                                }}
                                placeholder={`Label (${meta.defaultLabel})`}
                              />
                              <input
                                className="w-full flex-1 rounded-lg dark-input px-3 py-2 text-xs"
                                value={linkItem.url}
                                onChange={(e) => {
                                  const next = [...(projectForm.links ?? [])];
                                  next[idx] = { ...next[idx], url: e.target.value };
                                  setProjectForm({ ...projectForm, links: next });
                                }}
                                placeholder="https://drive.google.com/..., colab, kaggle, slides..."
                              />
                              <span className="hidden lg:inline-flex shrink-0 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[10px] font-medium text-slate-400">
                                {meta.name}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = (projectForm.links ?? []).filter((_, i) => i !== idx);
                                  setProjectForm({ ...projectForm, links: next });
                                }}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-400/30 text-rose-300 hover:bg-rose-500/10 cursor-pointer self-end sm:self-auto"
                                aria-label="Remove link"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Project preview image upload + URL + live preview */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className={labelCls}>Project Preview Image (optional)</label>
                      <div className="flex items-center gap-2">
                        {projectForm.image_url && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditorState({ sourceUrl: projectForm.image_url, target: 'project' })
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/50 cursor-pointer"
                          >
                            <Crop className="h-3.5 w-3.5" /> Edit / Crop
                          </button>
                        )}
                        <label className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer">
                          <ImagePlus className="h-3.5 w-3.5" />
                          {uploadingProjectImage ? 'Uploading...' : 'Upload Preview'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleSelectImage(e, 'project')}
                            disabled={uploadingProjectImage}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>
                    <input
                      className={inputCls}
                      value={projectForm.image_url}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, image_url: e.target.value })
                      }
                      placeholder="Upload JPG/PNG/WEBP above (max 5 MB) or paste an image URL"
                    />
                    {projectForm.image_url && (
                      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                        <img
                          src={projectForm.image_url}
                          alt="Project preview"
                          className="h-44 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setProjectForm({ ...projectForm, image_url: '' })}
                          className="absolute right-2 top-2 rounded-full bg-slate-950/80 p-1.5 text-slate-300 hover:text-rose-300 cursor-pointer"
                          aria-label="Remove project preview"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Additional Photos: Achievements, Lecturer Recognition, Documentation */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label className={`${labelCls} inline-flex items-center gap-1.5`}>
                          <Images className="h-3.5 w-3.5 text-amber-300" />
                          Additional Photos &amp; Recognition ({(projectForm.gallery ?? []).length})
                        </label>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Add certificates, award photos, lecturer appreciation screenshots, or extra dashboard views with captions.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setProjectForm((prev) => ({
                              ...prev,
                              gallery: [...(prev.gallery ?? []), { image_url: '', caption: '' }],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/50 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add URL
                        </button>
                        <label className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer">
                          <ImagePlus className="h-3.5 w-3.5" />
                          {uploadingGalleryImage ? 'Uploading...' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleSelectImage(e, 'projectGallery')}
                            disabled={uploadingGalleryImage}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>

                    {(projectForm.gallery ?? []).length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(projectForm.gallery ?? []).map((photo, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                          >
                            {photo.image_url ? (
                              <div className="relative overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                                <img
                                  src={photo.image_url}
                                  alt={photo.caption || `Gallery photo ${idx + 1}`}
                                  className="h-36 w-full object-cover"
                                />
                                <div className="absolute right-2 top-2 flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditorState({
                                        sourceUrl: photo.image_url,
                                        target: 'projectGallery',
                                        galleryIndex: idx,
                                      })
                                    }
                                    className="rounded-full bg-slate-950/85 p-1.5 text-slate-200 hover:text-sky-300 cursor-pointer"
                                    title="Edit / Crop"
                                    aria-label="Edit photo"
                                  >
                                    <Crop className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = (projectForm.gallery ?? []).filter(
                                        (_, i) => i !== idx,
                                      );
                                      setProjectForm({ ...projectForm, gallery: next });
                                    }}
                                    className="rounded-full bg-slate-950/85 p-1.5 text-slate-200 hover:text-rose-300 cursor-pointer"
                                    title="Remove photo"
                                    aria-label="Remove photo"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-slate-700 bg-slate-900/50 px-3 py-2">
                                <span className="text-[11px] text-slate-400">No image yet</span>
                                <div className="flex items-center gap-1.5">
                                  <label className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300 cursor-pointer">
                                    <ImagePlus className="h-3 w-3" /> Upload
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      onChange={(e) => handleSelectImage(e, 'projectGallery', idx)}
                                      disabled={uploadingGalleryImage}
                                      className="sr-only"
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = (projectForm.gallery ?? []).filter(
                                        (_, i) => i !== idx,
                                      );
                                      setProjectForm({ ...projectForm, gallery: next });
                                    }}
                                    className="rounded-full p-1 text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                                    aria-label="Remove slot"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            )}

                            <input
                              className="w-full rounded-lg dark-input px-3 py-1.5 text-xs"
                              value={photo.caption}
                              onChange={(e) => {
                                const next = [...(projectForm.gallery ?? [])];
                                next[idx] = { ...next[idx], caption: e.target.value };
                                setProjectForm({ ...projectForm, gallery: next });
                              }}
                              placeholder="Caption (e.g. Best Project — Lecturer Recognition)"
                            />
                            <div className="flex items-center gap-1.5">
                              <input
                                className="w-full flex-1 rounded-lg dark-input px-3 py-1.5 text-[11px]"
                                value={photo.image_url}
                                onChange={(e) => {
                                  const next = [...(projectForm.gallery ?? [])];
                                  next[idx] = { ...next[idx], image_url: e.target.value };
                                  setProjectForm({ ...projectForm, gallery: next });
                                }}
                                placeholder="Image URL"
                              />
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  const next = [...(projectForm.gallery ?? [])];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  setProjectForm({ ...projectForm, gallery: next });
                                }}
                                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-sky-400/50 disabled:opacity-35 cursor-pointer"
                                title="Move up"
                                aria-label="Move photo up"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === (projectForm.gallery ?? []).length - 1}
                                onClick={() => {
                                  const next = [...(projectForm.gallery ?? [])];
                                  [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                  setProjectForm({ ...projectForm, gallery: next });
                                }}
                                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-sky-400/50 disabled:opacity-35 cursor-pointer"
                                title="Move down"
                                aria-label="Move photo down"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={projectForm.featured}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, featured: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-600 accent-sky-400"
                      />
                      Feature on Home Page
                    </label>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setProjectFormOpen(false)}
                        className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving || uploadingProjectImage || uploadingGalleryImage}
                        className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {saving ? 'Saving...' : editingProjectId ? 'Update Project' : 'Save Project'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div ref={projectsListRef} className="grid gap-4">
                {orderedProjects.map((p, idx) => (
                  <ReorderItem key={p.id} id={p.id} highlighted={movedProjectId === p.id}>
                    <div className="flex flex-col gap-4 rounded-2xl cloud-card p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <ReorderButtons
                          index={idx}
                          total={orderedProjects.length}
                          busy={reorderingProjects}
                          onMove={(d) => handleReorderProjects(idx, d)}
                        />
                        {p.image_url && (
                          <img
                            src={p.image_url}
                            alt={p.title}
                            className="h-14 w-20 shrink-0 rounded-xl border border-slate-800 object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                              {p.category}
                            </span>
                            <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                              {p.status}
                            </span>
                            {p.featured && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                                <Sparkles className="h-2.5 w-2.5" /> Featured
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 font-display text-base font-bold text-slate-100 truncate">
                            {p.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">{p.summary}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditProject(p)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:border-sky-400/50 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(p)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </ReorderItem>
                ))}
                {orderedProjects.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-10 text-center text-sm text-slate-400">
                    No projects yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== ACTIVITIES TAB ==================== */}
          {activeTab === 'activities' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-100">Activities</h2>
                <button
                  type="button"
                  onClick={openNewActivity}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Activity
                </button>
              </div>

              {activityFormOpen && (
                <form
                  onSubmit={handleSaveActivity}
                  className="rounded-3xl cloud-card p-6 space-y-4 border-amber-400/40"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-slate-100">
                      {editingActivityId ? 'Edit Activity' : 'Add Activity'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActivityFormOpen(false)}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={activityForm.title}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, title: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <select
                        className={inputCls}
                        value={activityForm.category}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, category: e.target.value })
                        }
                      >
                        <option value="Workshop">Workshop</option>
                        <option value="Competition">Competition</option>
                        <option value="Internship">Internship</option>
                        <option value="Volunteering">Volunteering</option>
                        <option value="Talk">Talk</option>
                        <option value="Certification">Certification</option>
                        <option value="Community">Community</option>
                        <option value="Hobby">Hobby</option>
                        <option value="Fun">Fun</option>
                        <option value="Travel">Travel</option>
                        <option value="Sports">Sports</option>
                        <option value="Creative">Creative</option>
                        <option value="Gaming">Gaming</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className={labelCls}>Organization</label>
                      <input
                        className={inputCls}
                        value={activityForm.organization}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, organization: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Location</label>
                      <input
                        className={inputCls}
                        value={activityForm.location}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, location: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Date (sorting)</label>
                      <input
                        type="date"
                        className={inputCls}
                        value={activityForm.activity_date}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, activity_date: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Display Date</label>
                      <input
                        className={inputCls}
                        value={activityForm.date_label}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, date_label: e.target.value })
                        }
                        placeholder="e.g. Feb 2026"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={activityForm.description}
                      onChange={(e) =>
                        setActivityForm({ ...activityForm, description: e.target.value })
                      }
                      required
                    />
                  </div>

                  {/* Image upload + URL + live preview */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className={labelCls}>Photo / Documentation Image (optional)</label>
                      <div className="flex items-center gap-2">
                        {activityForm.image_url && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditorState({ sourceUrl: activityForm.image_url, target: 'activity' })
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/50 cursor-pointer"
                          >
                            <Crop className="h-3.5 w-3.5" /> Edit / Crop
                          </button>
                        )}
                        <label className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer">
                          <ImagePlus className="h-3.5 w-3.5" />
                          {uploadingImage ? 'Uploading...' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleSelectImage(e, 'activity')}
                            disabled={uploadingImage}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>

                    <input
                      className={inputCls}
                      value={activityForm.image_url}
                      onChange={(e) =>
                        setActivityForm({ ...activityForm, image_url: e.target.value })
                      }
                      placeholder="Upload a file above (JPG/PNG/WEBP, max 5 MB) or paste an image URL"
                    />

                    {activityForm.image_url && (
                      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                        <img
                          src={activityForm.image_url}
                          alt="Activity preview"
                          className="h-44 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setActivityForm({ ...activityForm, image_url: '' })}
                          className="absolute right-2 top-2 rounded-full bg-slate-950/80 p-1.5 text-slate-300 hover:text-rose-300 cursor-pointer"
                          aria-label="Remove image"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Result / Note (optional)</label>
                      <input
                        className={inputCls}
                        value={activityForm.impact}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, impact: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Reference Link (optional)</label>
                      <input
                        className={inputCls}
                        value={activityForm.link_url}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, link_url: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activityForm.highlight}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, highlight: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-600 accent-amber-400"
                      />
                      Highlight this activity (featured photo size)
                    </label>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActivityFormOpen(false)}
                        className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving || uploadingImage}
                        className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60 cursor-pointer"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {saving ? 'Saving...' : editingActivityId ? 'Update Activity' : 'Save Activity'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="grid gap-4">
                {activities.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-col gap-4 rounded-2xl cloud-card p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {a.image_url && (
                        <img
                          src={a.image_url}
                          alt={a.title}
                          className="h-14 w-14 shrink-0 rounded-xl border border-slate-800 object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                            {a.category}
                          </span>
                          <span className="text-xs text-slate-500">
                            {a.date_label || a.activity_date}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-bold text-slate-100 truncate">
                          {a.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400 truncate">
                          {[a.organization, a.location].filter(Boolean).join(' • ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditActivity(a)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:border-sky-400/50 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteActivity(a)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
                {activities.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-10 text-center text-sm text-slate-400">
                    No activities yet.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      <ImageEditorModal
        file={editorState?.file ?? null}
        sourceUrl={editorState?.sourceUrl ?? null}
        title={
          editorState?.target === 'avatar'
            ? 'Edit Profile Picture'
            : editorState?.target === 'banner'
              ? 'Edit Profile Banner'
              : editorState?.target === 'project'
                ? 'Edit Project Preview'
                : editorState?.target === 'projectGallery'
                  ? 'Edit Project Photo'
                  : 'Edit Activity Photo'
        }
        defaultAspect={
          editorState?.target === 'avatar'
            ? '1:1'
            : editorState?.target === 'banner'
              ? '3:1'
              : editorState?.target === 'projectGallery'
                ? '4:3'
                : '16:9'
        }
        defaultFit="cover"
        defaultBackdrop="dark"
        onCancel={() => setEditorState(null)}
        onSave={handleEditedImageSave}
      />
    </div>
  );
}
