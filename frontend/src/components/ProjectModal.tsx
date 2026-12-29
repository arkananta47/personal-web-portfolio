import { Calendar, ExternalLink, Eye, Github, X } from 'lucide-react';
import { formatReleaseDate, formatViewCount } from '../lib/format';
import type { Project } from '../types';

export function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-700/80 bg-[#0F172A] shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#0F172A]/95 px-6 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-sky-300">
              {project.category}
            </span>
            <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-emerald-300">
              {project.status}
            </span>
            {formatReleaseDate(project.created_at) && (
              <span className="inline-flex items-center gap-1 font-normal text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-sky-400" />
                Released {formatReleaseDate(project.created_at)}
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-mono font-normal text-slate-400">
              <Eye className="h-3.5 w-3.5 text-slate-400" />
              {formatViewCount(project.view_count)} views
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {project.image_url && (
          <div className="border-b border-slate-800 bg-slate-950">
            <img
              src={project.image_url}
              alt={project.title}
              className="max-h-96 w-full object-contain"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-100">
            {project.title}
          </h2>
          <p className="mt-2 text-base font-medium text-sky-300">{project.summary}</p>

          <div className="my-5 border-t border-slate-800" />

          <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300 whitespace-pre-line">
            {project.description}
          </div>

          {project.tech_stack.length > 0 && (
            <div className="mt-6">
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                Tools &amp; Libraries
              </h4>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-xs font-semibold text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-300 transition"
              >
                <ExternalLink className="h-4 w-4" /> Open Dashboard / Report
              </a>
            )}
            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-sky-400/50 hover:text-sky-300 transition"
              >
                <Github className="h-4 w-4" /> Repository / Notebook
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
