export function CloudDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Subtle drifting ambient clouds */}
      <svg
        viewBox="0 0 260 110"
        className="absolute -left-12 top-24 w-56 sm:w-72 text-white/70 animate-drift"
        fill="currentColor"
      >
        <path d="M56 96h148c25 0 44-16 44-36 0-19-16-34-37-35C203 10 186 0 165 0c-22 0-41 12-49 30-6-3-13-4-20-4-23 0-42 15-46 35C22 63 12 72 12 82c0 8 20 14 44 14z" />
      </svg>

      <svg
        viewBox="0 0 220 90"
        className="absolute right-6 top-14 w-40 sm:w-52 text-white/65 animate-float-slow"
        fill="currentColor"
      >
        <path d="M40 80h136c20 0 36-13 36-30 0-16-14-29-32-30C173 8 158 0 140 0c-19 0-35 11-41 26-28 0-50 18-50 40 0 8-4 14-9 14z" />
      </svg>

      {/* Delicate dashed arc accent */}
      <svg
        viewBox="0 0 1200 180"
        className="absolute bottom-0 left-0 w-full opacity-25"
        fill="none"
      >
        <path
          d="M-20 150 C 280 20, 560 175, 860 75 C 1020 25, 1130 95, 1230 50"
          stroke="#0EA5E9"
          strokeWidth="1.75"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
