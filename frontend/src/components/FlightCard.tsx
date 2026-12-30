import { useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  Database,
  Eye,
  Images,
  LineChart,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import { formatReleaseDate, formatViewCount } from '../lib/format';
import { PlatformIcon, collectProjectLinks } from '../lib/platforms';
import type { Project } from '../types';

interface FlightCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

const statusStyles: Record<string, string> = {
  Live: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  'In Progress': 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  Archived: 'bg-slate-800 text-slate-400 border-slate-700',
  Cruising: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  Landed: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Boarding: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
};

function FallbackPreview({ category, title }: { category: string; title: string }) {
  const lower = category.toLowerCase();
  const Icon = lower.includes('sql')
    ? Database
    : lower.includes('visual') || lower.includes('dashboard')
      ? BarChart3
      : LineChart;

  return (
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden border-b border-slate-800/80 bg-gradient-to-br from-[#0E1A30] via-[#101C36] to-[#0B1120]">
      <div className="cosmic-grid absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="absolute -right-8 -top-8 h-32 w-32 rounded-full blur-2xl"
        style={{ background: 'rgba(56, 189, 248, 0.16)' }}
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-8 -left-6 h-28 w-28 rounded-full blur-2xl"
        style={{ background: 'rgba(129, 140, 248, 0.14)' }}
        aria-hidden="true"
      />
      <div className="relative flex flex-col items-center gap-2 text-center px-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/10 text-sky-300 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
          <Icon className="h-6 w-6" />
        </div>
        <span className="max-w-[220px] truncate font-mono text-[11px] uppercase tracking-widest text-slate-400">
          {category || title}
        </span>
      </div>
    </div>
  );
}

export function FlightCard({ project, onSelect }: FlightCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const statusClass =
    statusStyles[project.status] ?? 'bg-sky-500/15 text-sky-300 border-sky-400/30';
  const releasedLabel = formatReleaseDate(project.created_at);
  const resolvedLinks = collectProjectLinks(project);
  const visibleLinks = resolvedLinks.slice(0, 4);
  const extraLinkCount = resolvedLinks.length - visibleLinks.length;
  const galleryCount = project.gallery?.length ?? 0;

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-3xl cloud-card transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-400/50 hover:shadow-[0_26px_60px_-24px_rgba(56,189,248,0.28)]">
        {/* Project Cover Preview */}
        {project.image_url ? (
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="relative block h-48 w-full overflow-hidden border-b border-slate-800/80 bg-slate-950 cursor-zoom-in"
            aria-label={`Preview image for ${project.title}`}
          >
            <img
              src={project.image_url}
              alt={project.title}
              className="h-full w-full object-cover opacity-95 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium text-slate-200 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
              <ZoomIn className="h-3 w-3" /> Preview
            </span>
            {project.featured && (
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-slate-950/75 px-2.5 py-1 text-[10px] font-semibold text-amber-300 backdrop-blur">
                <Sparkles className="h-2.5 w-2.5" /> Featured
              </span>
            )}
          </button>
        ) : (
          <div className="relative cursor-pointer" onClick={() => onSelect(project)}>
            <FallbackPreview category={project.category} title={project.title} />
            {project.featured && (
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-slate-950/75 px-2.5 py-1 text-[10px] font-semibold text-amber-300 backdrop-blur">
                <Sparkles className="h-2.5 w-2.5" /> Featured
              </span>
            )}
          </div>
        )}

        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
              {project.category}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusClass}`}
            >
              {project.status}
            </span>
          </div>

          <h3 className="mt-4 font-display text-lg font-bold text-slate-100 group-hover:text-sky-300 transition-colors">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
            {project.summary}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tech_stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-300"
              >
                {tech}
              </span>
            ))}
            {project.tech_stack.length > 4 && (
              <span className="rounded-full bg-slate-800/70 px-2.5 py-1 text-[11px] font-medium text-slate-400">
                +{project.tech_stack.length - 4}
              </span>
            )}
          </div>

          {/* Released date, photos & View count metadata */}
          <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-sky-400/80" />
              {releasedLabel ? `Released ${releasedLabel}` : project.year}
            </span>
            <div className="flex items-center gap-2.5">
              {galleryCount > 0 && (
                <span
                  className="inline-flex items-center gap-1 font-mono text-amber-300/90"
                  title={`${galleryCount} extra photo${galleryCount > 1 ? 's' : ''}`}
                >
                  <Images className="h-3 w-3" />
                  {galleryCount}
                </span>
              )}
              <span className="inline-flex items-center gap-1 font-mono" title="Views">
                <Eye className="h-3 w-3 text-slate-400" />
                {formatViewCount(project.view_count)}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
            <div className="flex items-center gap-1.5 flex-wrap">
              {visibleLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-400/50 hover:text-sky-300 transition"
                  title={`${link.label} (${link.platform.name})`}
                  aria-label={`${link.label} (${link.platform.name})`}
                >
                  <PlatformIcon url={link.url} className="h-3.5 w-3.5" />
                </a>
              ))}
              {extraLinkCount > 0 && (
                <span
                  className="inline-flex h-8 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/70 px-2 font-mono text-[10px] font-semibold text-slate-400"
                  title={`${extraLinkCount} more link${extraLinkCount > 1 ? 's' : ''}`}
                >
                  +{extraLinkCount}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelect(project)}
              className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-400 hover:text-slate-950 cursor-pointer"
            >
              Details <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </article>

      {/* Lightbox preview modal */}
      {previewOpen && project.image_url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <div
            className="relative max-h-[92vh] max-w-4xl w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <p className="truncate text-sm font-semibold text-slate-100">{project.title}</p>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex max-h-[82vh] items-center justify-center bg-slate-950 p-3">
              <img
                src={project.image_url}
                alt={project.title}
                className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
