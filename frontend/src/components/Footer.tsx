import { Github, Linkedin, Mail } from 'lucide-react';
import type { Profile } from '../types';

const DEFAULT_GITHUB = 'https://github.com/arkananta47';
const DEFAULT_LINKEDIN = 'https://www.linkedin.com/in/muhaqilalqadri/';

export function Footer({ profile }: { profile: Profile | null }) {
  const githubUrl = profile?.github_url || DEFAULT_GITHUB;
  const linkedinUrl = profile?.linkedin_url || DEFAULT_LINKEDIN;

  return (
    <footer className="mt-20 border-t border-slate-800/70 bg-[#080D18]/75 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <div className="text-sm text-slate-400">
          <span className="font-semibold text-slate-200">
            {profile?.full_name || 'Aqil Alqadri'}
          </span>
          <span className="mx-2.5 text-slate-600">&middot;</span>
          <span>Data Enthusiast &bull; S1 Teknik Informatika, ITS</span>
          <span className="mx-2.5 hidden text-slate-600 sm:inline">&middot;</span>
          <span className="block sm:inline text-slate-500">
            {profile?.location || 'Surabaya, Indonesia'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-300">
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/70 px-3.5 py-1.5 hover:border-sky-400/50 hover:text-sky-300 transition"
            >
              <Mail className="h-3.5 w-3.5 text-sky-400" /> Email
            </a>
          )}
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/70 px-3.5 py-1.5 hover:border-sky-400/50 hover:text-sky-300 transition"
          >
            <Github className="h-3.5 w-3.5 text-sky-400" /> GitHub
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/70 px-3.5 py-1.5 hover:border-sky-400/50 hover:text-sky-300 transition"
          >
            <Linkedin className="h-3.5 w-3.5 text-sky-400" /> LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
