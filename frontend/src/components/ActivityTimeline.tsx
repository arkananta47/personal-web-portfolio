import { useState } from 'react';
import { Award, Building2, Calendar, Clock, ExternalLink, Eye, MapPin, X } from 'lucide-react';
import { api } from '../lib/api';
import { formatReleaseDate, formatViewCount } from '../lib/format';
import { Reveal } from './Reveal';
import type { Activity } from '../types';

const categoryBadges: Record<string, string> = {
  Competition: 'bg-amber-500/10 text-amber-300 border-amber-400/30',
  Workshop: 'bg-sky-500/10 text-sky-300 border-sky-400/30',
  Internship: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/30',
  Volunteering: 'bg-indigo-500/10 text-indigo-300 border-indigo-400/30',
  Talk: 'bg-rose-500/10 text-rose-300 border-rose-400/30',
  Certification: 'bg-cyan-500/10 text-cyan-300 border-cyan-400/30',
  Community: 'bg-sky-500/10 text-sky-300 border-sky-400/30',
  Hobby: 'bg-pink-500/10 text-pink-300 border-pink-400/30',
  Fun: 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-400/30',
  Travel: 'bg-teal-500/10 text-teal-300 border-teal-400/30',
  Sports: 'bg-lime-500/10 text-lime-300 border-lime-400/30',
  Creative: 'bg-violet-500/10 text-violet-300 border-violet-400/30',
  Gaming: 'bg-purple-500/10 text-purple-300 border-purple-400/30',
};

export function ActivityTimeline({ activities }: { activities: Activity[] }) {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [viewOverrides, setViewOverrides] = useState<Record<number, number>>({});

  const openActivity = (item: Activity) => {
    setSelectedActivity(item);
    api
      .recordActivityView(item.id)
      .then((res) => {
        setViewOverrides((prev) => ({ ...prev, [item.id]: res.view_count }));
        setSelectedActivity((curr) =>
          curr && curr.id === item.id ? { ...curr, view_count: res.view_count } : curr,
        );
      })
      .catch(() => {});
  };

  const getViews = (item: Activity) => viewOverrides[item.id] ?? item.view_count ?? 0;

  return (
    <>
      <div className="relative space-y-5 before:absolute before:left-[15px] before:top-4 before:bottom-4 before:w-px before:bg-slate-800">
        {activities.map((item, idx) => {
          const badgeClass =
            categoryBadges[item.category] ?? 'bg-sky-500/10 text-sky-300 border-sky-400/30';
          const released = formatReleaseDate(item.created_at);
          return (
            <Reveal key={item.id} delay={Math.min(idx * 65, 260)}>
              <div className="relative flex gap-5 sm:gap-6">
                {/* Timeline dot */}
                <div className="relative z-10 mt-6 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      item.highlight ? 'bg-amber-300' : 'bg-sky-400'
                    }`}
                  />
                </div>

                {/* Activity card */}
                <article
                  className={`flex-1 overflow-hidden rounded-3xl cloud-card transition hover:border-sky-400/40 ${
                    item.highlight ? 'border-amber-400/25' : ''
                  }`}
                >
                  {item.image_url && (
                    <button
                      type="button"
                      onClick={() => openActivity(item)}
                      className={`group relative block w-full overflow-hidden border-b border-slate-800 bg-slate-950 cursor-zoom-in ${
                        item.highlight ? 'h-56 sm:h-72' : 'h-44 sm:h-56'
                      }`}
                      aria-label={`View ${item.title}`}
                    >
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      {item.highlight && (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur">
                          <Award className="h-3 w-3" /> Highlight
                        </span>
                      )}
                    </button>
                  )}

                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                        >
                          {item.category}
                        </span>
                        {item.highlight && !item.image_url && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                            <Award className="h-3 w-3" /> Highlight
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-sky-400" />
                        {item.date_label || item.activity_date}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openActivity(item)}
                      className="mt-3 block text-left font-display text-lg font-bold text-slate-100 hover:text-sky-300 transition-colors cursor-pointer"
                    >
                      {item.title}
                    </button>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-400">
                      {item.organization && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5 text-sky-400" />
                          {item.organization}
                        </span>
                      )}
                      {item.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-amber-300" />
                          {item.location}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
                      <div className="flex flex-wrap items-center gap-3">
                        {item.impact && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                            {item.impact}
                          </span>
                        )}
                        {released && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <Clock className="h-3 w-3" /> Posted {released}
                          </span>
                        )}
                        <span
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400"
                          title="Views"
                        >
                          <Eye className="h-3 w-3" /> {formatViewCount(getViews(item))}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openActivity(item)}
                          className="text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
                        >
                          View post
                        </button>
                        {item.link_url && (
                          <a
                            href={item.link_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-sky-200"
                          >
                            Link <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* Activity detail / image lightbox modal */}
      {selectedActivity && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setSelectedActivity(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedActivity.title}
        >
          <div
            className="relative max-h-[92vh] max-w-3xl w-full overflow-y-auto rounded-3xl border border-slate-800 bg-[#0F172A] shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#0F172A]/95 px-5 py-3.5 backdrop-blur">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                    categoryBadges[selectedActivity.category] ??
                    'bg-sky-500/10 text-sky-300 border-sky-400/30'
                  }`}
                >
                  {selectedActivity.category}
                </span>
                {formatReleaseDate(selectedActivity.created_at) && (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    Posted {formatReleaseDate(selectedActivity.created_at)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 font-mono text-slate-400">
                  <Eye className="h-3.5 w-3.5" />
                  {formatViewCount(getViews(selectedActivity))} views
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
                aria-label="Close activity"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedActivity.image_url && (
              <div className="flex max-h-[55vh] items-center justify-center border-b border-slate-800 bg-slate-950 p-2">
                <img
                  src={selectedActivity.image_url}
                  alt={selectedActivity.title}
                  className="max-h-[52vh] w-auto max-w-full rounded-lg object-contain"
                />
              </div>
            )}

            <div className="p-6 space-y-3">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-100">
                {selectedActivity.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-sky-400" />
                  {selectedActivity.date_label || selectedActivity.activity_date}
                </span>
                {selectedActivity.organization && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-sky-400" />
                    {selectedActivity.organization}
                  </span>
                )}
                {selectedActivity.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-amber-300" />
                    {selectedActivity.location}
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300 whitespace-pre-line">
                {selectedActivity.description}
              </p>
              {selectedActivity.impact && (
                <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  {selectedActivity.impact}
                </p>
              )}
              {selectedActivity.link_url && (
                <div className="pt-2">
                  <a
                    href={selectedActivity.link_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition"
                  >
                    Open Reference <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
