import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { ApiNotice } from '../components/ApiNotice';
import { FlightCard } from '../components/FlightCard';
import { ProjectModal } from '../components/ProjectModal';
import { Reveal } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { Project } from '../types';

export function PortfolioPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getProjects();
      setProjects(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const categories = useMemo(() => {
    const unique = new Set(projects.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tech_stack.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [projects, category, search]);

  const handleSelectProject = useCallback((project: Project) => {
    setSelected(project);
    api
      .recordProjectView(project.id)
      .then((res) => {
        setProjects((prev) =>
          prev.map((p) => (p.id === project.id ? { ...p, view_count: res.view_count } : p)),
        );
        setSelected((curr) =>
          curr && curr.id === project.id ? { ...curr, view_count: res.view_count } : curr,
        );
      })
      .catch(() => {});
  }, []);

  const featuredPreviews = useMemo(
    () => projects.filter((p) => p.featured && p.image_url).slice(0, 3),
    [projects],
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
      <div className="relative overflow-hidden rounded-[2rem] sky-hero-bg border border-slate-800/80 px-6 py-10 sm:px-10 animate-fade-up">
        <div className="cosmic-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-sky-400">Projects</p>
              <h1 className="mt-2 font-display text-3xl font-bold text-slate-100 sm:text-4xl">
                Data Analysis &amp; Case Studies
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                Exploratory data analysis, SQL queries, visualization dashboards, and statistical
                modeling notebooks — click any preview image to zoom in.
              </p>
            </div>
            {user && (
              <Link
                to="/admin?tab=projects"
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition"
              >
                <Plus className="h-4 w-4" /> Add Project
              </Link>
            )}
          </div>

          <div className="mt-7 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                    category === cat
                      ? 'bg-sky-400 text-slate-950 font-semibold'
                      : 'border border-slate-700 bg-slate-900/70 text-slate-300 hover:border-sky-400/50'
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
                placeholder="Search title or tool..."
                className="w-full rounded-full dark-input py-2 pl-10 pr-4 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Featured preview strip when projects have uploaded previews */}
      {featuredPreviews.length > 0 && (
        <Reveal variant="up" className="mt-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPreviews.map((item) => (
              <button
                key={`fp-${item.id}`}
                type="button"
                onClick={() => handleSelectProject(item)}
                className="group relative overflow-hidden rounded-2xl border border-amber-400/25 bg-slate-900 text-left cursor-pointer"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/92 via-slate-950/50 to-transparent p-4 pt-12">
                  <p className="text-[11px] font-medium text-amber-300">{item.category}</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </Reveal>
      )}

      {error && <ApiNotice message={error} onRetry={loadProjects} />}

      {loading ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-3xl bg-slate-800/40 animate-pulse" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, idx) => (
            <Reveal key={project.id} variant="scale" delay={Math.min(idx * 70, 280)}>
              <TiltCard maxTilt={4} className="h-full">
                <FlightCard project={project} onSelect={handleSelectProject} />
              </TiltCard>
            </Reveal>
          ))}
        </div>
      ) : (
        !error && (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-800 bg-slate-900/30 p-12 text-center text-sm text-slate-400">
            No matching projects found.
          </div>
        )
      )}

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
