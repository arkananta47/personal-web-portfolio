import {
  BarChart3,
  BookOpen,
  Database,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Github,
  Linkedin,
  PieChart,
  Presentation,
  Video,
} from 'lucide-react';
import type { Project, ProjectLink } from '../types';

export type PlatformKey =
  | 'github'
  | 'gdrive'
  | 'colab'
  | 'gdocs'
  | 'gsheets'
  | 'gslides'
  | 'kaggle'
  | 'powerbi'
  | 'tableau'
  | 'looker'
  | 'notion'
  | 'figma'
  | 'youtube'
  | 'linkedin'
  | 'medium'
  | 'huggingface'
  | 'streamlit'
  | 'jupyter'
  | 'canva'
  | 'onedrive'
  | 'dropbox'
  | 'pdf'
  | 'link';

export interface PlatformMeta {
  key: PlatformKey;
  name: string;
  defaultLabel: string;
  badgeClass: string;
}

const PLATFORMS: Record<PlatformKey, PlatformMeta> = {
  github: {
    key: 'github',
    name: 'GitHub',
    defaultLabel: 'GitHub Repository',
    badgeClass: 'border-slate-600/80 bg-slate-800/70 text-slate-200',
  },
  gdrive: {
    key: 'gdrive',
    name: 'Google Drive',
    defaultLabel: 'Google Drive',
    badgeClass: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300',
  },
  colab: {
    key: 'colab',
    name: 'Google Colab',
    defaultLabel: 'Google Colab Notebook',
    badgeClass: 'border-amber-400/40 bg-amber-500/10 text-amber-300',
  },
  gdocs: {
    key: 'gdocs',
    name: 'Google Docs',
    defaultLabel: 'Google Docs Report',
    badgeClass: 'border-sky-400/35 bg-sky-500/10 text-sky-300',
  },
  gsheets: {
    key: 'gsheets',
    name: 'Google Sheets',
    defaultLabel: 'Google Sheets',
    badgeClass: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300',
  },
  gslides: {
    key: 'gslides',
    name: 'Google Slides',
    defaultLabel: 'Presentation Slides',
    badgeClass: 'border-amber-400/35 bg-amber-500/10 text-amber-300',
  },
  kaggle: {
    key: 'kaggle',
    name: 'Kaggle',
    defaultLabel: 'Kaggle Notebook / Dataset',
    badgeClass: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-300',
  },
  powerbi: {
    key: 'powerbi',
    name: 'Power BI',
    defaultLabel: 'Power BI Dashboard',
    badgeClass: 'border-amber-400/40 bg-amber-500/10 text-amber-300',
  },
  tableau: {
    key: 'tableau',
    name: 'Tableau',
    defaultLabel: 'Tableau Dashboard',
    badgeClass: 'border-indigo-400/35 bg-indigo-500/10 text-indigo-300',
  },
  looker: {
    key: 'looker',
    name: 'Looker Studio',
    defaultLabel: 'Looker Studio Dashboard',
    badgeClass: 'border-sky-400/35 bg-sky-500/10 text-sky-300',
  },
  notion: {
    key: 'notion',
    name: 'Notion',
    defaultLabel: 'Notion Page',
    badgeClass: 'border-slate-500/50 bg-slate-800/70 text-slate-200',
  },
  figma: {
    key: 'figma',
    name: 'Figma',
    defaultLabel: 'Figma Design',
    badgeClass: 'border-pink-400/35 bg-pink-500/10 text-pink-300',
  },
  youtube: {
    key: 'youtube',
    name: 'YouTube',
    defaultLabel: 'Demo Video',
    badgeClass: 'border-rose-400/35 bg-rose-500/10 text-rose-300',
  },
  linkedin: {
    key: 'linkedin',
    name: 'LinkedIn',
    defaultLabel: 'LinkedIn Post',
    badgeClass: 'border-sky-400/40 bg-sky-500/10 text-sky-300',
  },
  medium: {
    key: 'medium',
    name: 'Medium',
    defaultLabel: 'Article on Medium',
    badgeClass: 'border-slate-500/50 bg-slate-800/70 text-slate-200',
  },
  huggingface: {
    key: 'huggingface',
    name: 'Hugging Face',
    defaultLabel: 'Hugging Face Space',
    badgeClass: 'border-amber-400/35 bg-amber-500/10 text-amber-300',
  },
  streamlit: {
    key: 'streamlit',
    name: 'Streamlit',
    defaultLabel: 'Streamlit App',
    badgeClass: 'border-rose-400/35 bg-rose-500/10 text-rose-300',
  },
  jupyter: {
    key: 'jupyter',
    name: 'Jupyter',
    defaultLabel: 'Jupyter Notebook',
    badgeClass: 'border-amber-400/35 bg-amber-500/10 text-amber-300',
  },
  canva: {
    key: 'canva',
    name: 'Canva',
    defaultLabel: 'Canva Slides',
    badgeClass: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-300',
  },
  onedrive: {
    key: 'onedrive',
    name: 'OneDrive',
    defaultLabel: 'OneDrive Files',
    badgeClass: 'border-sky-400/35 bg-sky-500/10 text-sky-300',
  },
  dropbox: {
    key: 'dropbox',
    name: 'Dropbox',
    defaultLabel: 'Dropbox Files',
    badgeClass: 'border-indigo-400/35 bg-indigo-500/10 text-indigo-300',
  },
  pdf: {
    key: 'pdf',
    name: 'PDF',
    defaultLabel: 'PDF Document',
    badgeClass: 'border-rose-400/35 bg-rose-500/10 text-rose-300',
  },
  link: {
    key: 'link',
    name: 'Link',
    defaultLabel: 'External Link',
    badgeClass: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
  },
};

export function detectPlatform(rawUrl: string): PlatformMeta {
  const input = (rawUrl || '').trim();
  if (!input) return PLATFORMS.link;

  let host = '';
  let path = '';
  try {
    const normalized = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    const parsed = new URL(normalized);
    host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    path = parsed.pathname.toLowerCase();
  } catch {
    return PLATFORMS.link;
  }

  if (host.includes('github.com') || host.endsWith('.github.io')) return PLATFORMS.github;
  if (host.includes('colab.research.google.com') || host === 'colab.google') return PLATFORMS.colab;
  if (host.includes('drive.google.com')) return PLATFORMS.gdrive;
  if (host.includes('docs.google.com')) {
    if (path.includes('/spreadsheets')) return PLATFORMS.gsheets;
    if (path.includes('/presentation')) return PLATFORMS.gslides;
    return PLATFORMS.gdocs;
  }
  if (host.includes('lookerstudio.google.com') || host.includes('datastudio.google.com')) {
    return PLATFORMS.looker;
  }
  if (host.includes('kaggle.com')) return PLATFORMS.kaggle;
  if (host.includes('powerbi.com')) return PLATFORMS.powerbi;
  if (host.includes('tableau.com')) return PLATFORMS.tableau;
  if (host.includes('notion.so') || host.includes('notion.site')) return PLATFORMS.notion;
  if (host.includes('figma.com')) return PLATFORMS.figma;
  if (host.includes('youtube.com') || host === 'youtu.be') return PLATFORMS.youtube;
  if (host.includes('linkedin.com')) return PLATFORMS.linkedin;
  if (host.includes('medium.com')) return PLATFORMS.medium;
  if (host.includes('huggingface.co') || host.endsWith('.hf.space')) return PLATFORMS.huggingface;
  if (host.includes('streamlit.app') || host.includes('streamlit.io')) return PLATFORMS.streamlit;
  if (host.includes('nbviewer.org') || host.includes('jupyter.org')) return PLATFORMS.jupyter;
  if (host.includes('canva.com')) return PLATFORMS.canva;
  if (host.includes('onedrive.live.com') || host === '1drv.ms' || host.includes('sharepoint.com')) {
    return PLATFORMS.onedrive;
  }
  if (host.includes('dropbox.com')) return PLATFORMS.dropbox;
  if (path.endsWith('.pdf')) return PLATFORMS.pdf;

  return PLATFORMS.link;
}

export function PlatformIcon({
  url,
  className = 'h-4 w-4',
}: {
  url: string;
  className?: string;
}) {
  const { key } = detectPlatform(url);

  switch (key) {
    case 'github':
      return <Github className={className} />;
    case 'gdrive':
      // Crisp multi-tone Google Drive triangle mark
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M8.5 3h7l6 10.5h-7L8.5 3Z" fill="#34A853" />
          <path d="M8.5 3 2.5 13.5 6 19.5l6-10.5L8.5 3Z" fill="#FBBC05" />
          <path d="M9 14.5 6 19.5h12l3-5H9Z" fill="#4285F4" />
        </svg>
      );
    case 'colab':
      // Recognizable Google Colab interlocking loops
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="8.5" cy="12" r="4.8" stroke="#F9AB00" strokeWidth="2.8" />
          <circle cx="15.5" cy="12" r="4.8" stroke="#E8710A" strokeWidth="2.8" strokeDasharray="19 12" />
        </svg>
      );
    case 'kaggle':
      // Bold Kaggle "K" monogram
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M7 4v16M17.5 4 9.5 12l8.2 8"
            stroke="#20BEFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'figma':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M9 3h3v6H9a3 3 0 1 1 0-6Z" fill="#F24E1E" />
          <path d="M12 3h3a3 3 0 1 1 0 6h-3V3Z" fill="#FF7262" />
          <path d="M9 9h3v6H9a3 3 0 1 1 0-6Z" fill="#A259FF" />
          <circle cx="15" cy="12" r="3" fill="#1ABCFE" />
          <path d="M9 15h3v3a3 3 0 1 1-3-3Z" fill="#0ACF83" />
        </svg>
      );
    case 'notion':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="3.5" width="16" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.9" />
          <path d="M8.5 16.5V7.5l7 9V7.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'gdocs':
      return <FileText className={className} />;
    case 'gsheets':
      return <FileSpreadsheet className={className} />;
    case 'gslides':
    case 'canva':
      return <Presentation className={className} />;
    case 'powerbi':
    case 'looker':
      return <BarChart3 className={className} />;
    case 'tableau':
      return <PieChart className={className} />;
    case 'youtube':
      return <Video className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'medium':
      return <BookOpen className={className} />;
    case 'onedrive':
    case 'dropbox':
      return <FolderOpen className={className} />;
    case 'huggingface':
    case 'streamlit':
    case 'jupyter':
      return <Database className={className} />;
    case 'pdf':
      return <FileText className={className} />;
    default:
      return <ExternalLink className={className} />;
  }
}

export function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) return trimmed;
  return `https://${trimmed}`;
}

export interface ResolvedProjectLink {
  label: string;
  url: string;
  platform: PlatformMeta;
}

/** Combine legacy live_url / repo_url with extra links[], deduplicating identical URLs. */
export function collectProjectLinks(project: Pick<Project, 'live_url' | 'repo_url' | 'links'>): ResolvedProjectLink[] {
  const seen = new Set<string>();
  const results: ResolvedProjectLink[] = [];

  const pushLink = (item: ProjectLink, fallbackLabel?: string) => {
    const cleanUrl = normalizeUrl(item.url || '');
    if (!cleanUrl) return;
    const dedupeKey = cleanUrl.replace(/\/$/, '').toLowerCase();
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);
    const platform = detectPlatform(cleanUrl);
    results.push({
      url: cleanUrl,
      platform,
      label: item.label?.trim() || fallbackLabel || platform.defaultLabel,
    });
  };

  if (project.live_url?.trim()) {
    const meta = detectPlatform(project.live_url);
    pushLink(
      { label: '', url: project.live_url },
      meta.key === 'link' ? 'Dashboard / Report' : meta.defaultLabel,
    );
  }

  if (project.repo_url?.trim()) {
    const meta = detectPlatform(project.repo_url);
    pushLink(
      { label: '', url: project.repo_url },
      meta.key === 'link' ? 'Repository / Notebook' : meta.defaultLabel,
    );
  }

  if (Array.isArray(project.links)) {
    for (const extra of project.links) {
      if (extra?.url?.trim()) {
        pushLink(extra);
      }
    }
  }

  return results;
}
