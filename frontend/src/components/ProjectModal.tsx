import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Images,
  X,
  ZoomIn,
} from 'lucide-react';
import { formatReleaseDate, formatViewCount } from '../lib/format';
import { PlatformIcon, collectProjectLinks } from '../lib/platforms';
import type { Project } from '../types';

export function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    setLightboxIdx(null);
  }, [project?.id]);

  const gallery = project?.gallery ?? [];

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxIdx !== null) {
          setLightboxIdx(null);
        } else {
          onClose();
        }
      } else if (lightboxIdx !== null && gallery.length > 1) {
        if (e.key === 'ArrowRight') {
          setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % gallery.length));
        } else if (e.key === 'ArrowLeft') {
          setLightboxIdx((prev) =>
            prev === null ? null : (prev - 1 + gallery.length) % gallery.length,
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, lightboxIdx, gallery.length, onClose]);

  if (!project) return null;

  const links = collectProjectLinks(project);
  const activePhoto = lightboxIdx !== null ? gallery[lightboxIdx] : null;

  return (
    <>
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

            {/* Achievement / Recognition / Additional Photos Gallery */}
            {gallery.length > 0 && (
              <div className="mt-7">
                <h4 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Images className="h-3.5 w-3.5" />
                  Gallery &amp; Recognition ({gallery.length})
                </h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {gallery.map((photo, idx) => (
                    <button
                      key={`${photo.image_url}-${idx}`}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70 text-left transition hover:border-amber-400/50 cursor-zoom-in"
                    >
                      <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                        <img
                          src={photo.image_url}
                          alt={photo.caption || `${project.title} photo ${idx + 1}`}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/75 px-2 py-0.5 text-[10px] font-medium text-slate-200 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                          <ZoomIn className="h-3 w-3" /> Zoom
                        </span>
                      </div>
                      {photo.caption && (
                        <p className="border-t border-slate-800/80 px-3.5 py-2.5 text-xs leading-snug text-slate-300">
                          {photo.caption}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Platform-matched Project Links */}
            {links.length > 0 && (
              <div className="mt-7">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Links &amp; Resources
                </h4>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`group inline-flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition hover:-translate-y-0.5 hover:border-sky-400/60 ${link.platform.badgeClass}`}
                    >
                      <PlatformIcon url={link.url} className="h-4 w-4 shrink-0" />
                      <div className="flex flex-col leading-tight">
                        <span>{link.label}</span>
                        <span className="text-[10px] font-normal opacity-75">
                          {link.platform.name}
                        </span>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gallery Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-md"
          onClick={() => setLightboxIdx(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption || project.title}
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <p className="truncate text-sm font-medium text-slate-200">
                {activePhoto.caption || `${project.title} (${lightboxIdx + 1}/${gallery.length})`}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-xs text-slate-400">
                  {lightboxIdx + 1} / {gallery.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
                  aria-label="Close photo"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="relative flex max-h-[82vh] items-center justify-center bg-slate-950 p-3">
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length)
                  }
                  className="absolute left-3 rounded-full border border-slate-700 bg-slate-950/80 p-2 text-slate-200 hover:border-sky-400 hover:text-sky-300 cursor-pointer"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              <img
                src={activePhoto.image_url}
                alt={activePhoto.caption || project.title}
                className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain"
              />
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % gallery.length)}
                  className="absolute right-3 rounded-full border border-slate-700 bg-slate-950/80 p-2 text-slate-200 hover:border-sky-400 hover:text-sky-300 cursor-pointer"
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
