import type {
  Achievement,
  AchievementPayload,
  Activity,
  ActivityPayload,
  AdminUser,
  Certification,
  CertificationPayload,
  Education,
  EducationPayload,
  Experience,
  ExperiencePayload,
  Profile,
  ProfilePayload,
  Project,
  ProjectPayload,
  TokenResponse,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
const TOKEN_KEY = 'aqil_portfolio_admin_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const detail =
      data && typeof data === 'object' && 'detail' in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${response.status})`;
    throw new ApiError(detail, response.status);
  }

  return data as T;
}

async function uploadImage(path: string, file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const headers = new Headers();
  const token = getStoredToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    body: formData,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail =
      data && typeof data === 'object' && 'detail' in data
        ? String((data as { detail: unknown }).detail)
        : `Upload failed (${response.status})`;
    throw new ApiError(detail, response.status);
  }
  return data as { url: string };
}

export const api = {
  // Public
  getProfile: () => request<Profile>('/api/profile'),
  getProjects: (params?: { category?: string; featured?: boolean; q?: string }) => {
    const search = new URLSearchParams();
    if (params?.category && params.category !== 'All') search.set('category', params.category);
    if (params?.featured !== undefined) search.set('featured', String(params.featured));
    if (params?.q) search.set('q', params.q);
    const qs = search.toString();
    return request<Project[]>(`/api/projects${qs ? `?${qs}` : ''}`);
  },
  getActivities: (params?: { category?: string; highlight?: boolean; q?: string }) => {
    const search = new URLSearchParams();
    if (params?.category && params.category !== 'All') search.set('category', params.category);
    if (params?.highlight !== undefined) search.set('highlight', String(params.highlight));
    if (params?.q) search.set('q', params.q);
    const qs = search.toString();
    return request<Activity[]>(`/api/activities${qs ? `?${qs}` : ''}`);
  },
  getEducations: () => request<Education[]>('/api/educations'),
  getExperiences: () => request<Experience[]>('/api/experiences'),
  getCertifications: () => request<Certification[]>('/api/certifications'),
  getAchievements: () => request<Achievement[]>('/api/achievements'),

  // Auth
  login: (email: string, password: string) =>
    request<TokenResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getMe: () => request<AdminUser>('/api/auth/me', {}, true),

  // Admin CRUD: Profile
  updateProfile: (payload: ProfilePayload) =>
    request<Profile>('/api/profile', { method: 'PUT', body: JSON.stringify(payload) }, true),
  uploadProfileAvatar: (file: File) => uploadImage('/api/profile/upload-avatar', file),
  uploadProfileBanner: (file: File) => uploadImage('/api/profile/upload-banner', file),

  // Admin CRUD: Projects
  createProject: (payload: ProjectPayload) =>
    request<Project>('/api/projects', { method: 'POST', body: JSON.stringify(payload) }, true),
  updateProject: (id: number, payload: Partial<ProjectPayload>) =>
    request<Project>(
      `/api/projects/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteProject: (id: number) =>
    request<void>(`/api/projects/${id}`, { method: 'DELETE' }, true),
  uploadProjectImage: (file: File) => uploadImage('/api/projects/upload-image', file),
  recordProjectView: (id: number) =>
    request<{ id: number; view_count: number }>(`/api/projects/${id}/view`, { method: 'POST' }),

  // Admin CRUD: Activities
  createActivity: (payload: ActivityPayload) =>
    request<Activity>('/api/activities', { method: 'POST', body: JSON.stringify(payload) }, true),
  updateActivity: (id: number, payload: Partial<ActivityPayload>) =>
    request<Activity>(
      `/api/activities/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteActivity: (id: number) =>
    request<void>(`/api/activities/${id}`, { method: 'DELETE' }, true),
  uploadActivityImage: (file: File) => uploadImage('/api/activities/upload-image', file),
  recordActivityView: (id: number) =>
    request<{ id: number; view_count: number }>(`/api/activities/${id}/view`, { method: 'POST' }),

  // Admin CRUD: Educations
  createEducation: (payload: EducationPayload) =>
    request<Education>('/api/educations', { method: 'POST', body: JSON.stringify(payload) }, true),
  updateEducation: (id: number, payload: Partial<EducationPayload>) =>
    request<Education>(
      `/api/educations/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteEducation: (id: number) =>
    request<void>(`/api/educations/${id}`, { method: 'DELETE' }, true),
  uploadEducationLogo: (file: File) => uploadImage('/api/educations/upload-logo', file),

  // Admin CRUD: Experiences
  createExperience: (payload: ExperiencePayload) =>
    request<Experience>('/api/experiences', { method: 'POST', body: JSON.stringify(payload) }, true),
  updateExperience: (id: number, payload: Partial<ExperiencePayload>) =>
    request<Experience>(
      `/api/experiences/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteExperience: (id: number) =>
    request<void>(`/api/experiences/${id}`, { method: 'DELETE' }, true),
  uploadExperienceLogo: (file: File) => uploadImage('/api/experiences/upload-logo', file),
  uploadExperienceImage: (file: File) => uploadImage('/api/experiences/upload-image', file),
  reorderItems: (
    resource: 'educations' | 'experiences' | 'certifications' | 'achievements' | 'projects',
    ids: number[],
  ) =>
    request<{ status: string; resource: string; count: number }>(
      `/api/reorder/${resource}`,
      { method: 'PUT', body: JSON.stringify({ ids }) },
      true,
    ),

  // Admin CRUD: Certifications
  createCertification: (payload: CertificationPayload) =>
    request<Certification>(
      '/api/certifications',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateCertification: (id: number, payload: Partial<CertificationPayload>) =>
    request<Certification>(
      `/api/certifications/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteCertification: (id: number) =>
    request<void>(`/api/certifications/${id}`, { method: 'DELETE' }, true),

  // Admin CRUD: Achievements
  createAchievement: (payload: AchievementPayload) =>
    request<Achievement>(
      '/api/achievements',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    ),
  updateAchievement: (id: number, payload: Partial<AchievementPayload>) =>
    request<Achievement>(
      `/api/achievements/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
  deleteAchievement: (id: number) =>
    request<void>(`/api/achievements/${id}`, { method: 'DELETE' }, true),
};
