import { useEffect, useRef } from 'react';
import { useTheme } from '../lib/theme';

interface GalaxyStar {
  angle: number;
  distance: number;
  radius: number;
  speed: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface BgStar {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  speedY: number;
  twinklePhase: number;
  twinkleSpeed: number;
  depth: number;
  sparkle: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

interface GlidingPlane {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  bobPhase: number;
  trail: { x: number; y: number }[];
}

const DARK_GALAXY_COLORS = ['#E0F2FE', '#7DD3FC', '#A5B4FC', '#C4B5FD', '#FDE68A', '#FFFFFF'];
const LIGHT_GALAXY_COLORS = ['#0284C7', '#0369A1', '#4F46E5', '#6366F1', '#D97706', '#0EA5E9'];

/**
 * Rotating spiral galaxy canvas + twinkling starfield + shooting stars + gliding paper planes
 * crafted to stay crisp and lively in both Dark Mode and Light Mode.
 */
export function StarfieldBg() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let galaxyStars: GalaxyStar[] = [];
    let bgStars: BgStar[] = [];
    let shooters: ShootingStar[] = [];
    let planes: GlidingPlane[] = [];
    let nextShooterAt = performance.now() + 2200;
    let rafId = 0;
    let lastTime = performance.now();
    let globalRotation = 0;

    const init = () => {
      const maxR = Math.max(width, height) * 0.62;
      const arms = 3;
      const armCount = 290;

      galaxyStars = Array.from({ length: armCount }, (_, i) => {
        const arm = i % arms;
        const frac = Math.pow(Math.random(), 0.78);
        const distance = 20 + frac * maxR;
        const spin = frac * 4.5;
        const scatter = (Math.random() - 0.5) * (0.42 + frac * 0.62);
        const angle = (arm * Math.PI * 2) / arms + spin + scatter;
        return {
          angle,
          distance,
          radius: (1 - frac * 0.35) * (1.0 + Math.random() * 1.65),
          speed: 0.00018 + (1 - frac) * 0.00024,
          alpha: 0.38 + (1 - frac * 0.5) * 0.58,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.0012 + Math.random() * 0.0028,
        };
      });

      const bgCount = Math.min(140, Math.max(70, Math.floor((width * height) / 13000)));
      bgStars = Array.from({ length: bgCount }, (_, i) => {
        const depth = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.75 + depth * 1.5,
          alpha: 0.35 + depth * 0.55,
          speedY: -(0.009 + depth * 0.025),
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.001 + Math.random() * 0.0026,
          depth,
          sparkle: i % 9 === 0,
        };
      });

      // Two graceful gliding paper airplanes cruising at different altitudes
      planes = [
        {
          x: width * 0.14,
          y: height * 0.24,
          vx: 0.055,
          vy: -0.007,
          scale: 1,
          bobPhase: 0,
          trail: [],
        },
        {
          x: width * 0.72,
          y: height * 0.68,
          vx: -0.042,
          vy: -0.005,
          scale: 0.8,
          bobPhase: Math.PI,
          trail: [],
        },
      ];
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    };

    const spawnShooter = () => {
      shooters.push({
        x: Math.random() * width * 0.78,
        y: Math.random() * height * 0.42,
        vx: 0.5 + Math.random() * 0.28,
        vy: 0.22 + Math.random() * 0.14,
        length: 115 + Math.random() * 65,
        life: 0,
        maxLife: 900,
      });
    };

    const drawSparkle = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(0, -r * 2.2);
      ctx.quadraticCurveTo(0, 0, r * 2.2, 0);
      ctx.quadraticCurveTo(0, 0, 0, r * 2.2);
      ctx.quadraticCurveTo(0, 0, -r * 2.2, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r * 2.2);
      ctx.fill();
      ctx.restore();
    };

    const drawPaperPlane = (
      x: number,
      y: number,
      angle: number,
      scale: number,
      isLight: boolean,
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);

      const mainFill = isLight ? 'rgba(2, 132, 199, 0.82)' : 'rgba(224, 242, 254, 0.88)';
      const foldFill = isLight ? 'rgba(79, 70, 229, 0.55)' : 'rgba(56, 189, 248, 0.72)';
      const strokeColor = isLight ? 'rgba(3, 105, 161, 0.9)' : 'rgba(186, 230, 253, 0.9)';

      ctx.shadowColor = isLight ? 'rgba(2, 132, 199, 0.28)' : 'rgba(56, 189, 248, 0.45)';
      ctx.shadowBlur = 10;

      // Upper wing
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-14, -10);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fillStyle = mainFill;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // Lower wing fold
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fillStyle = foldFill;
      ctx.fill();

      ctx.restore();
    };

    const draw = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      const isLight = themeRef.current === 'light';
      const palette = isLight ? LIGHT_GALAXY_COLORS : DARK_GALAXY_COLORS;

      ctx.clearRect(0, 0, width, height);

      const scrollShift = Math.min(180, window.scrollY * 0.09);
      const cx = width * 0.56;
      const cy = height * 0.44 - scrollShift * 0.5;

      // Spiral galaxy core glow
      const maxCoreR = Math.max(width, height) * 0.38;
      const coreGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxCoreR);
      if (isLight) {
        coreGrad.addColorStop(0, 'rgba(14, 165, 233, 0.26)');
        coreGrad.addColorStop(0.28, 'rgba(99, 102, 241, 0.16)');
        coreGrad.addColorStop(0.62, 'rgba(56, 189, 248, 0.06)');
        coreGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
      } else {
        coreGrad.addColorStop(0, 'rgba(125, 211, 252, 0.2)');
        coreGrad.addColorStop(0.28, 'rgba(129, 140, 248, 0.13)');
        coreGrad.addColorStop(0.62, 'rgba(56, 189, 248, 0.045)');
        coreGrad.addColorStop(1, 'rgba(6, 10, 22, 0)');
      }
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, maxCoreR, 0, Math.PI * 2);
      ctx.fill();

      if (!prefersReduced) {
        globalRotation += dt * 0.00006;
      }

      // Rotating elliptical orbit guide rings (subtle in both modes)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.62);
      ctx.setLineDash([7, 12]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.18)' : 'rgba(125, 211, 252, 0.12)';
      for (const frac of [0.22, 0.42]) {
        ctx.beginPath();
        ctx.rotate(globalRotation * (frac === 0.22 ? 1.2 : -0.8));
        ctx.arc(0, 0, Math.max(width, height) * frac, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      // Rotating spiral galaxy arms
      const tiltY = 0.62;
      for (let i = 0; i < galaxyStars.length; i++) {
        const s = galaxyStars[i];
        const ang = s.angle + globalRotation + (prefersReduced ? 0 : now * s.speed * 0.15);
        const px = cx + Math.cos(ang) * s.distance;
        const py = cy + Math.sin(ang) * s.distance * tiltY;

        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        const twinkle = prefersReduced
          ? 1
          : 0.58 + 0.42 * Math.sin(now * s.twinkleSpeed + s.twinklePhase);
        const alpha = (isLight ? s.alpha * 0.68 : s.alpha) * twinkle;

        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillStyle = palette[i % palette.length];
        ctx.beginPath();
        ctx.arc(px, py, isLight ? s.radius * 1.05 : s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting background stars & 4-point sparkles
      const scrollY = window.scrollY;
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        if (!prefersReduced) {
          s.y += s.speedY * dt;
          if (s.y < -6) s.y = height + 6;
        }
        let drawY = (s.y - scrollY * (0.04 + s.depth * 0.09)) % height;
        if (drawY < 0) drawY += height;

        const twinkle = prefersReduced
          ? 1
          : 0.52 + 0.48 * Math.sin(now * s.twinkleSpeed + s.twinklePhase);
        const alpha = Math.min(1, (isLight ? s.alpha * 0.65 : s.alpha) * twinkle);
        const color = palette[i % palette.length];

        if (s.sparkle) {
          drawSparkle(s.x, drawY, s.radius * 1.4, color, alpha);
        } else {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(s.x, drawY, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Gliding paper airplanes with delicate dashed trails
      for (let i = 0; i < planes.length; i++) {
        const p = planes[i];
        if (!prefersReduced) {
          p.x += p.vx * dt;
          p.y += (p.vy + Math.sin(now * 0.0014 + p.bobPhase) * 0.014) * dt;

          // Wrap cleanly around screen edges
          if (p.vx > 0 && p.x > width + 50) {
            p.x = -50;
            p.y = height * (0.18 + Math.random() * 0.55);
            p.trail = [];
          } else if (p.vx < 0 && p.x < -50) {
            p.x = width + 50;
            p.y = height * (0.25 + Math.random() * 0.55);
            p.trail = [];
          }
          if (p.y < -40) {
            p.y = height + 30;
            p.trail = [];
          }

          if (p.trail.length === 0) {
            p.trail.push({ x: p.x, y: p.y });
          } else {
            const last = p.trail[p.trail.length - 1];
            if (Math.hypot(p.x - last.x, p.y - last.y) > 8) {
              p.trail.push({ x: p.x, y: p.y });
              if (p.trail.length > 26) p.trail.shift();
            }
          }
        }

        // Draw trail
        if (p.trail.length > 2) {
          ctx.save();
          ctx.setLineDash([4, 6]);
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.42)' : 'rgba(125, 211, 252, 0.36)';
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let j = 1; j < p.trail.length; j++) {
            ctx.lineTo(p.trail[j].x, p.trail[j].y);
          }
          ctx.stroke();
          ctx.restore();
        }

        const vyInst = p.vy + Math.sin(now * 0.0014 + p.bobPhase) * 0.014;
        const angle = Math.atan2(vyInst, p.vx);
        drawPaperPlane(p.x, p.y, angle, p.scale, isLight);
      }

      // Shooting stars — visible in BOTH Dark Mode and Light Mode
      if (!prefersReduced) {
        if (now >= nextShooterAt && shooters.length < 2) {
          spawnShooter();
          nextShooterAt = now + 3200 + Math.random() * 3600;
        }
        shooters = shooters.filter((sh) => {
          sh.life += dt;
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;
          const t = sh.life / sh.maxLife;
          if (t >= 1) return false;
          const fade = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
          const norm = Math.hypot(sh.vx, sh.vy);
          const tailX = sh.x - (sh.vx / norm) * sh.length;
          const tailY = sh.y - (sh.vy / norm) * sh.length;

          const grad = ctx.createLinearGradient(sh.x, sh.y, tailX, tailY);
          if (isLight) {
            grad.addColorStop(0, `rgba(2, 132, 199, ${0.85 * fade})`);
            grad.addColorStop(0.45, `rgba(79, 70, 229, ${0.42 * fade})`);
            grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          } else {
            grad.addColorStop(0, `rgba(224, 242, 254, ${0.92 * fade})`);
            grad.addColorStop(0.45, `rgba(125, 211, 252, ${0.44 * fade})`);
            grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          }

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = isLight ? 1.85 : 1.75;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sh.x, sh.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
          return true;
        });
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw(performance.now());
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500 ${
        theme === 'light'
          ? 'bg-gradient-to-b from-[#DCEBFF] via-[#EAF3FF] to-[#F4F8FF]'
          : 'bg-gradient-to-b from-[#050812] via-[#070C1B] to-[#0B1120]'
      }`}
      aria-hidden="true"
    >
      <div
        className="absolute -top-40 right-[-8%] h-[36rem] w-[36rem] rounded-full blur-[130px] animate-nebula"
        style={{
          background:
            theme === 'light' ? 'rgba(14, 165, 233, 0.24)' : 'rgba(56, 189, 248, 0.11)',
        }}
      />
      <div
        className="absolute top-[38%] -left-40 h-[34rem] w-[34rem] rounded-full blur-[135px] animate-nebula"
        style={{
          background:
            theme === 'light' ? 'rgba(99, 102, 241, 0.18)' : 'rgba(129, 140, 248, 0.09)',
          animationDelay: '-6s',
        }}
      />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
