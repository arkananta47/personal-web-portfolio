import { RefreshCw, WifiOff } from 'lucide-react';

export function ApiNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="mx-auto my-8 max-w-2xl rounded-3xl border border-amber-400/30 bg-amber-500/10 p-6 text-center backdrop-blur-sm">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/25 bg-slate-900 text-amber-300">
        <WifiOff className="h-5 w-5" />
      </div>
      <h3 className="mt-3 font-display text-base font-bold text-slate-100">
        Cannot reach the Backend API yet
      </h3>
      <p className="mt-1.5 text-sm text-slate-300">{message}</p>
      <p className="mt-2 font-mono text-xs text-amber-200/90">
        Ensure FastAPI is running on port 8000 and DATABASE_URL in backend/.env points to PostgreSQL.
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry Connection
        </button>
      )}
    </div>
  );
}
