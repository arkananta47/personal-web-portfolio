import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useTheme } from '../lib/theme';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'Profile' },
  { to: '/portfolio', label: 'Projects' },
  { to: '/activities', label: 'Activities' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 animate-nav-drop ${
        scrolled
          ? theme === 'light'
            ? 'bg-white/65 backdrop-blur-lg border-b border-slate-200/60'
            : 'bg-[#060A16]/55 backdrop-blur-lg border-b border-slate-800/40'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between md:justify-center px-5 sm:px-8 lg:px-10 relative">
        {/* Seamless animated links directly over the cosmic/sky backdrop */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {navLinks.map((link, idx) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              style={{ animationDelay: `${idx * 60}ms` }}
              className={({ isActive }) =>
                `group relative py-1.5 text-sm font-medium tracking-wide transition-colors duration-200 ${
                  isActive
                    ? 'text-sky-300'
                    : 'text-slate-300 hover:text-sky-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="transition-transform duration-200 inline-block group-hover:-translate-y-0.5">
                    {link.label}
                  </span>
                  <span
                    className={`absolute -bottom-0.5 left-0 h-[2px] rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-amber-300 transition-all duration-300 ${
                      isActive ? 'w-full opacity-100' : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-70'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}

          <NavLink
            to={user ? '/admin' : '/admin/login'}
            className={({ isActive }) =>
              `group relative py-1.5 text-sm font-medium tracking-wide transition-colors duration-200 ${
                isActive ? 'text-amber-300' : 'text-slate-400 hover:text-sky-300'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="transition-transform duration-200 inline-block group-hover:-translate-y-0.5">
                  {user ? 'Manage' : 'Admin'}
                </span>
                <span
                  className={`absolute -bottom-0.5 left-0 h-[2px] rounded-full bg-amber-300 transition-all duration-300 ${
                    isActive ? 'w-full opacity-100' : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-70'
                  }`}
                />
              </>
            )}
          </NavLink>
        </nav>

        {/* Dark / Light Mode Toggle button — floats right, blends seamlessly */}
        <div className="flex items-center gap-2 md:absolute md:right-8 lg:right-10 ml-auto md:ml-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-700/50 bg-transparent text-slate-300 hover:border-sky-400/50 hover:text-sky-300 transition-all duration-300 cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 transition-transform duration-500 group-hover:rotate-90" />
            ) : (
              <Moon className="h-4 w-4 transition-transform duration-500 group-hover:-rotate-12" />
            )}
          </button>

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-full border border-slate-700/50 bg-transparent p-2 text-slate-300 hover:text-sky-300"
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div
          className={`md:hidden border-t backdrop-blur-xl px-5 pb-4 pt-2 ${
            theme === 'light'
              ? 'border-slate-200 bg-white/90'
              : 'border-slate-800 bg-[#060A16]/92'
          }`}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-sky-500/15 text-sky-300'
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink
              to={user ? '/admin' : '/admin/login'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-medium ${
                  isActive
                    ? 'bg-amber-400/15 text-amber-300'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-sky-300'
                }`
              }
            >
              {user ? 'Manage' : 'Admin'}
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
