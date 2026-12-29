import { useEffect, useState } from 'react';
import { LottiePlayer } from './LottiePlayer';
import { useTheme } from '../lib/theme';

// Module-level flag: plays on every fresh page open/refresh (F5),
// but does NOT replay when clicking links inside the React app.
let introPlayedThisLoad = false;

export function WelcomeSplash() {
  const { theme } = useTheme();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !introPlayedThisLoad;
  });
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  const dismiss = () => {
    if (leaving) return;
    introPlayedThisLoad = true;
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 620);
  };

  useEffect(() => {
    if (!visible) return;
    introPlayedThisLoad = true;
    document.body.style.overflow = 'hidden';

    const start = performance.now();
    const duration = 2300;
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        dismiss();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  const isLight = theme === 'light';

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-all duration-600 ease-out ${
        isLight
          ? 'bg-gradient-to-b from-[#E0F2FE] via-[#F0F7FF] to-white'
          : 'bg-gradient-to-b from-[#040711] via-[#070D1F] to-[#0B1120]'
      } ${leaving ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'}`}
      role="status"
      aria-label="Opening portfolio"
    >
      <div
        className="pointer-events-none absolute h-[36rem] w-[36rem] rounded-full blur-[130px] animate-nebula"
        style={{
          background: isLight ? 'rgba(56, 189, 248, 0.25)' : 'rgba(56, 189, 248, 0.18)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute h-[24rem] w-[24rem] rounded-full blur-[110px]"
        style={{
          background: isLight ? 'rgba(129, 140, 248, 0.2)' : 'rgba(129, 140, 248, 0.14)',
          transform: 'translate(32%, 22%)',
        }}
        aria-hidden="true"
      />
      <div className="cosmic-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="relative flex h-60 w-60 sm:h-68 sm:w-68 items-center justify-center">
          <div
            className="absolute inset-0 rounded-full border border-dashed border-sky-400/40 animate-orbit-slow"
            aria-hidden="true"
          >
            <span className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-sky-400 shadow-[0_0_18px_rgba(56,189,248,0.95)]" />
          </div>
          <div
            className="absolute inset-5 rounded-full border border-indigo-400/30 animate-orbit-reverse"
            aria-hidden="true"
          >
            <span className="absolute bottom-4 right-4 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.9)]" />
          </div>
          <LottiePlayer
            src="/animations/planet-orbit.lottie"
            className="h-44 w-44 sm:h-52 sm:w-52"
          />
        </div>

        <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight animate-fade-up">
          <span
            className={`bg-gradient-to-r bg-clip-text text-transparent animate-shimmer-text ${
              isLight
                ? 'from-slate-900 via-sky-600 to-indigo-600'
                : 'from-slate-100 via-sky-200 to-indigo-300'
            }`}
          >
            Aqil Alqadri
          </span>
        </h2>
        <p className="mt-2 font-mono text-xs uppercase tracking-[0.26em] text-sky-400 animate-fade-up">
          Data &bull; Analysis &bull; Exploration
        </p>

        <div
          className={`mt-6 h-[3px] w-52 overflow-hidden rounded-full ${
            isLight ? 'bg-slate-200' : 'bg-slate-800/90'
          }`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-amber-300 transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          onClick={dismiss}
          className={`mt-6 rounded-full border px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
            isLight
              ? 'border-slate-300 bg-white/80 text-slate-700 hover:border-sky-500 hover:text-sky-700'
              : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-sky-400/50 hover:text-sky-200'
          }`}
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
