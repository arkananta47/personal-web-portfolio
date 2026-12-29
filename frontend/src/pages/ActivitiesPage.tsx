import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { ApiNotice } from '../components/ApiNotice';
import { LottiePlayer } from '../components/LottiePlayer';
import { Reveal } from '../components/Reveal';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { Activity } from '../types';

const FUN_CATEGORIES = new Set(['Hobby', 'Fun', 'Travel', 'Sports', 'Creative', 'Gaming']);

export function ActivitiesPage() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getActivities();
      setActivities(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load activities');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const categories = useMemo(() => {
    const unique = new Set(activities.map((a) => a.category).filter(Boolean));
    const hasFun = Array.from(unique).some((c) => FUN_CATEGORIES.has(c));
    return ['All', ...(hasFun ? ['Hobby & Fun'] : []), ...Array.from(unique)];
  }, [activities]);

  const filtered = useMemo(() => {
    return activities.filter((a) => {
      const matchesCat =
        category === 'All' ||
        (category === 'Hobby & Fun' ? FUN_CATEGORIES.has(a.category) : a.category === category);
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.organization.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activities, category, search]);

  const highlightedPhotos = useMemo(
    () => activities.filter((a) => a.highlight && a.image_url).slice(0, 3),
    [activities],
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
      <div className="relative overflow-hidden grid items-center gap-6 rounded-[2rem] sky-hero-bg border border-slate-800/80 px-6 py-9 sm:px-10 lg:grid-cols-12 animate-fade-up">
        <div className="cosmic-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative lg:col-span-8">
          <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
            Activities
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-100 sm:text-4xl">
            Past Activities &amp; Events
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-300 sm:text-base">
            Workshops, competitions, campus events, and personal moments — including hobbies,
            travel, sports, and things I enjoy outside of data.
          </p>
          {user && (
            <div className="mt-5">
              <Link
                to="/admin?tab=activities"
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition"
              >
                <Plus className="h-4 w-4" /> Add Activity
              </Link>
            </div>
          )}
        </div>

        <div className="relative lg:col-span-4 flex justify-center lg:justify-end">
          <div className="h-40 w-40 sm:h-44 sm:w-44 animate-float-slow">
            <LottiePlayer src="/animations/space-galaxy.lottie" className="h-full w-full" />
          </div>
        </div>
      </div>

      {highlightedPhotos.length > 0 && (
        <Reveal variant="up" className="mt-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {highlightedPhotos.map((item) => (
              <div
                key={`hl-${item.id}`}
                className="group relative overflow-hidden rounded-2xl border border-amber-400/25 bg-slate-900"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/92 via-slate-950/50 to-transparent p-4 pt-12">
                  <p className="text-xs font-medium text-amber-300">
                    {item.date_label || item.activity_date}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                    {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      )}

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                category === cat
                  ? 'bg-amber-400 text-slate-950 font-semibold'
                  : 'border border-slate-700 bg-slate-900/70 text-slate-300 hover:border-amber-300/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activities..."
            className="w-full rounded-full dark-input py-2 pl-10 pr-4 text-sm"
          />
        </div>
      </div>

      {error && <ApiNotice message={error} onRetry={loadActivities} />}

      <div className="mt-8">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 rounded-3xl bg-slate-800/40 animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <ActivityTimeline activities={filtered} />
        ) : (
          !error && (
            <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-900/30 p-12 text-center text-sm text-slate-400">
              No activities match your filter.
            </div>
          )
        )}
      </div>
    </div>
  );
}
