export interface AdminUser {
  id: number;
  email: string;
  full_name: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: AdminUser;
}

export interface Profile {
  id: number;
  full_name: string;
  callsign: string;
  headline: string;
  bio: string;
  location: string;
  home_base_code: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  website_url: string;
  avatar_url: string;
  banner_url: string;
  resume_url: string;
  availability: string;
  skills: string[];
  years_experience: string;
  updated_at?: string;
}

export type ProfilePayload = Omit<Profile, 'id' | 'updated_at'>;

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectPhoto {
  image_url: string;
  caption: string;
}

export interface Project {
  id: number;
  flight_code: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  route_from: string;
  route_to: string;
  tech_stack: string[];
  live_url: string;
  repo_url: string;
  links: ProjectLink[];
  image_url: string;
  gallery: ProjectPhoto[];
  featured: boolean;
  year: string;
  status: string;
  sort_order: number;
  view_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type ProjectPayload = Omit<Project, 'id' | 'view_count' | 'created_at' | 'updated_at'>;

export interface Activity {
  id: number;
  flight_code: string;
  title: string;
  category: string;
  organization: string;
  location: string;
  activity_date: string;
  date_label: string;
  description: string;
  impact: string;
  link_url: string;
  image_url: string;
  highlight: boolean;
  view_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type ActivityPayload = Omit<Activity, 'id' | 'view_count' | 'created_at' | 'updated_at'>;

export interface Education {
  id: number;
  institution: string;
  degree: string;
  field_of_study: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  gpa: string;
  location: string;
  activities_societies: string;
  description: string;
  logo_url: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export type EducationPayload = Omit<Education, 'id' | 'created_at' | 'updated_at'>;

export interface Experience {
  id: number;
  title: string;
  company: string;
  employment_type: string;
  location: string;
  location_type: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
  skills: string[];
  logo_url: string;
  image_url: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export type ExperiencePayload = Omit<Experience, 'id' | 'created_at' | 'updated_at'>;

export interface Certification {
  id: number;
  name: string;
  issuing_organization: string;
  issue_date: string;
  expiration_date: string;
  credential_id: string;
  credential_url: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export type CertificationPayload = Omit<Certification, 'id' | 'created_at' | 'updated_at'>;

export interface Achievement {
  id: number;
  title: string;
  issuer: string;
  date_label: string;
  description: string;
  link_url: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export type AchievementPayload = Omit<Achievement, 'id' | 'created_at' | 'updated_at'>;
