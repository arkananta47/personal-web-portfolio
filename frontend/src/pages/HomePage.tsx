import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Database,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { ApiNotice } from '../components/ApiNotice';
import { FlightCard } from '../components/FlightCard';
import { LottiePlayer } from '../components/LottiePlayer';
import { ProjectModal } from '../components/ProjectModal';
import { Reveal } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { api } from '../lib/api';
import type { Activity, Education, Experience, Profile, Project } from '../types';

const DEFAULT_GITHUB = 'https://github.com/arkananta47';
const DEFAULT_LINKEDIN = 'https://www.linkedin.com/in/muhaqilalqadri/';
const FOCUS_TAGS = [
  'Data Analysis',
  'SQL & PostgreSQL',
  'Exploratory Visualization',
  'Statistical Thinking',
];

interface HomePageProps {
  profile: Profile | null;
  profileError: string | null;
  onRetryProfile: () => void;
}

export function HomePage({ profile, profileError, onRetryProfile }: HomePageProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % FOCUS_TAGS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [projData, actData, expData, eduData] = await Promise.all([
        api.getProjects(),
        api.getActivities(),
        api.getExperiences(),
        api.getEducations(),
      ]);
      setProjects(projData);
      setActivities(actData);
      setExperiences(expData);
      setEducations(eduData);
      setDataError(null);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to reach backend API');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Smooth scroll-linked parallax for the hero artwork
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    let rafId = 0;
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          setScrollY(Math.min(500, window.scrollY));
          rafId = 0;
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const visibleProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const recentActivities = activities.slice(0, 3);
  const githubUrl = profile?.github_url || DEFAULT_GITHUB;
  const linkedinUrl = profile?.linkedin_url || DEFAULT_LINKEDIN;

  const handleSelectProject = useCallback((project: Project) => {
    setSelectedProject(project);
    api
      .recordProjectView(project.id)
      .then((res) => {
        setProjects((prev) =>
          prev.map((p) => (p.id === project.id ? { ...p, view_count: res.view_count } : p)),
        );
        setSelectedProject((curr) =>
          curr && curr.id === project.id ? { ...curr, view_count: res.view_count } : curr,
        );
      })
      .catch(() => {});
  }, []);

  const retryAll = () => {
    onRetryProfile();
    loadData();
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden sky-hero-bg pt-14 pb-20 sm:pt-20 sm:pb-24 border-b border-slate-800/60">
        <div className="cosmic-grid pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div
              className="lg:col-span-7 animate-fade-up"
              style={{ transform: `translate3d(0, ${scrollY * -0.06}px, 0)` }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-1.5 text-xs font-medium text-sky-300 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{profile?.availability ?? 'Open to data internships & research'}</span>
              </div>

              <h1 className="mt-6 font-display text-4xl font-bold tracking-tight sm:text-6xl lg:leading-[1.08]">
                <span className="bg-gradient-to-r from-slate-100 via-sky-200 to-indigo-300 bg-clip-text text-transparent animate-shimmer-text">
                  {profile?.full_name ?? 'Aqil Alqadri'}
                </span>
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="text-slate-400">Exploring</span>
                <span
                  key={focusIdx}
                  className="inline-flex items-center rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-0.5 font-mono text-xs font-semibold text-sky-300 animate-fade-up"
                >
                  {FOCUS_TAGS[focusIdx]}
                </span>
              </div>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {profile?.headline ??
                  'Informatics Engineering Student at ITS · Focused on Data Analysis, SQL & Statistics'}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-sky-400" />
                  S1 Teknik Informatika · ITS
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-amber-300" />
                  {profile?.location ?? 'Surabaya, Indonesia'}
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_28px_rgba(56,189,248,0.28)] transition hover:bg-sky-300 hover:-translate-y-0.5"
                >
                  Open Profile <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-sky-400/50 hover:text-sky-200"
                >
                  View Projects
                </Link>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900/70 text-slate-300 transition hover:border-sky-400/50 hover:text-sky-300"
                  aria-label="GitHub"
                >
                  <Github className="h-4 w-4" />
                </a>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900/70 text-slate-300 transition hover:border-sky-400/50 hover:text-sky-300"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              </div>

              {/* Clean Metric Cards */}
              <div className="mt-10 grid max-w-xl grid-cols-3 gap-3 sm:gap-4">
                <TiltCard>
                  <Link
                    to="/portfolio"
                    className="block rounded-2xl cloud-card p-4 transition hover:border-sky-400/45"
                  >
                    <p className="font-display text-2xl sm:text-3xl font-bold text-slate-100">
                      {projects.length || '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">Projects</p>
                  </Link>
                </TiltCard>
                <TiltCard>
                  <Link
                    to="/about"
                    className="block rounded-2xl cloud-card p-4 transition hover:border-sky-400/45"
                  >
                    <p className="font-display text-2xl sm:text-3xl font-bold text-sky-300">
                      {experiences.length || '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">Experiences</p>
                  </Link>
                </TiltCard>
                <TiltCard>
                  <Link
                    to="/activities"
                    className="block rounded-2xl cloud-card p-4 transition hover:border-amber-400/45"
                  >
                    <p className="font-display text-2xl sm:text-3xl font-bold text-amber-300">
                      {activities.length || '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">Activities</p>
                  </Link>
                </TiltCard>
              </div>
            </div>

            {/* Hero Artwork with Orbital Rings & Scroll Parallax */}
            <div className="lg:col-span-5 flex justify-center">
              <div
                className="relative flex h-[320px] w-[320px] sm:h-[390px] sm:w-[390px] items-center justify-center"
                style={{ transform: `translate3d(0, ${scrollY * 0.14}px, 0)` }}
              >
                {/* Outer spinning orbital ring */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-sky-400/25 animate-orbit-slow"
                  aria-hidden="true"
                >
                  <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-sky-300 shadow-[0_0_14px_rgba(125,211,252,0.9)]" />
                </div>
                {/* Inner reverse orbital ring */}
                <div
                  className="pointer-events-none absolute inset-6 rounded-full border border-indigo-400/20 animate-orbit-reverse"
                  aria-hidden="true"
                >
                  <span className="absolute bottom-4 right-5 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(253,230,138,0.8)]" />
                </div>
                <div className="relative h-64 w-64 sm:h-72 sm:w-72 animate-float-slow">
                  <LottiePlayer
                    src="/animations/astronaut-laptop.lottie"
                    className="h-full w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {(profileError || dataError) && (
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <ApiNotice message={profileError || dataError || 'API unreachable'} onRetry={retryAll} />
        </div>
      )}

      {/* FOCUS & PROFILE SNAPSHOT */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid items-center gap-8 rounded-[2rem] cloud-card p-6 sm:p-10 lg:grid-cols-12 overflow-hidden">
          <Reveal variant="left" className="lg:col-span-4 flex justify-center order-2 lg:order-1">
            <div className="relative flex h-60 w-60 items-center justify-center rounded-3xl border border-slate-800/80 bg-[#0B1120]/70 p-4">
              <LottiePlayer src="/animations/rocket-space.lottie" className="h-full w-full" />
            </div>
          </Reveal>

          <Reveal variant="right" className="lg:col-span-8 order-1 lg:order-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-sky-400">
              <Sparkles className="h-3.5 w-3.5" /> Focus Areas
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-100 sm:text-4xl">
              Data analysis, SQL, and clear visual insights
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              I focus on cleaning messy datasets, querying relational databases with SQL,
              exploring trends in Python, and presenting straightforward findings through
              charts and reports.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-4 transition hover:border-sky-400/35">
                <Database className="h-5 w-5 text-sky-400" />
                <p className="mt-2.5 text-sm font-semibold text-slate-100">SQL &amp; Data Prep</p>
                <p className="mt-1 text-xs text-slate-400">
                  PostgreSQL queries, joins, CTEs, cleaning spreadsheets.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-4 transition hover:border-indigo-400/35">
                <BarChart3 className="h-5 w-5 text-indigo-300" />
                <p className="mt-2.5 text-sm font-semibold text-slate-100">EDA &amp; Visualization</p>
                <p className="mt-1 text-xs text-slate-400">
                  Pandas, Matplotlib, Seaborn, Excel, Power BI / Looker.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-4 transition hover:border-amber-400/35">
                <GraduationCap className="h-5 w-5 text-amber-300" />
                <p className="mt-2.5 text-sm font-semibold text-slate-100">Statistics &amp; Study</p>
                <p className="mt-1 text-xs text-slate-400">
                  Hypothesis testing, probability, and baseline models.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {educations[0] && (
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
                    <GraduationCap className="h-3.5 w-3.5" /> Education
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-100">
                    {educations[0].institution}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {educations[0].degree} · {educations[0].field_of_study}
                  </p>
                </div>
              )}
              {experiences[0] && (
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                    <Briefcase className="h-3.5 w-3.5" /> Latest Experience
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-100">
                    {experiences[0].title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">{experiences[0].company}</p>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <Reveal variant="up">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-sky-400">
                Selected Work
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
                Featured Projects
              </h2>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-300 hover:text-sky-200"
            >
              All projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        {visibleProjects.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => (
              <Reveal key={project.id} variant="scale" delay={idx * 90}>
                <TiltCard maxTilt={4} className="h-full">
                  <FlightCard project={project} onSelect={handleSelectProject} />
                </TiltCard>
              </Reveal>
            ))}
          </div>
        ) : (
          !dataError && (
            <div className="mt-8 rounded-3xl border border-dashed border-slate-800 bg-slate-900/30 p-10 text-center text-sm text-slate-400">
              No projects published yet.
            </div>
          )
        )}
      </section>

      {/* RECENT ACTIVITIES */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <Reveal variant="up">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
                Timeline
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
                Recent Activities
              </h2>
            </div>
            <Link
              to="/activities"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-300 hover:text-sky-200"
            >
              All activities <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8">
          {recentActivities.length > 0 ? (
            <ActivityTimeline activities={recentActivities} />
          ) : (
            !dataError && (
              <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-900/30 p-10 text-center text-sm text-slate-400">
                No activities added yet.
              </div>
            )
          )}
        </div>
      </section>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
