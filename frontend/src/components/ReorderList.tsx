import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

interface Identifiable {
  id: number;
}

/**
 * Provides smooth FLIP (First, Last, Invert, Play) reordering animation
 * with instant optimistic UI updates, parent sync, and rollback on failure.
 */
export function useSmoothReorder<T extends Identifiable>(
  sourceItems: T[],
  persistOrder: (ids: number[]) => Promise<void>,
  onError?: (err: unknown) => void,
  onReordered?: (nextItems: T[]) => void,
) {
  const [items, setItems] = useState<T[]>(sourceItems);
  const [movedId, setMovedId] = useState<number | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const prevTopsRef = useRef<Map<number, number>>(new Map());
  const lastSourceRef = useRef<T[]>(sourceItems);
  const savingRef = useRef(false);
  const clearHighlightTimer = useRef<number | null>(null);
  const cleanupTimersRef = useRef<Map<number, number>>(new Map());

  // Sync only when parent actually delivers a new sourceItems array reference
  // (never when savingOrder toggles back to false, which caused the snap-back bug).
  useEffect(() => {
    if (sourceItems !== lastSourceRef.current) {
      lastSourceRef.current = sourceItems;
      if (!savingRef.current) {
        setItems(sourceItems);
      }
    }
  }, [sourceItems]);

  useEffect(() => {
    return () => {
      if (clearHighlightTimer.current) {
        window.clearTimeout(clearHighlightTimer.current);
      }
      cleanupTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      cleanupTimersRef.current.clear();
    };
  }, []);

  // FLIP animation runs synchronously right after DOM reorder
  useLayoutEffect(() => {
    const container = containerRef.current;
    const prevTops = prevTopsRef.current;
    if (!container || prevTops.size === 0) return;

    const children = Array.from(
      container.querySelectorAll<HTMLElement>('[data-reorder-id]'),
    );

    children.forEach((el) => {
      const id = Number(el.dataset.reorderId);
      const oldTop = prevTops.get(id);
      if (oldTop === undefined) return;
      const newTop = el.getBoundingClientRect().top;
      const deltaY = oldTop - newTop;
      if (Math.abs(deltaY) < 1) return;

      const prevTimer = cleanupTimersRef.current.get(id);
      if (prevTimer) window.clearTimeout(prevTimer);

      el.style.transition = 'none';
      el.style.transform = `translate3d(0, ${deltaY}px, 0)`;
      el.style.zIndex = id === movedId ? '10' : '1';

      // Force layout reflow so the inverted position is painted first
      void el.getBoundingClientRect();

      el.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0, 0, 0)';

      const timerId = window.setTimeout(() => {
        el.style.zIndex = '';
        el.style.transition = '';
        el.style.transform = '';
        cleanupTimersRef.current.delete(id);
      }, 450);
      cleanupTimersRef.current.set(id, timerId);
    });

    prevTopsRef.current = new Map();
  }, [items, movedId]);

  const move = useCallback(
    async (index: number, direction: -1 | 1) => {
      if (savingRef.current) return;
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= items.length) return;

      // Capture positions BEFORE mutating state
      const container = containerRef.current;
      const map = new Map<number, number>();
      if (container) {
        container.querySelectorAll<HTMLElement>('[data-reorder-id]').forEach((el) => {
          map.set(Number(el.dataset.reorderId), el.getBoundingClientRect().top);
        });
      }
      prevTopsRef.current = map;

      const snapshot = items;
      const next = [...items];
      const [moved] = next.splice(index, 1);
      next.splice(nextIndex, 0, moved);

      savingRef.current = true;
      setMovedId(moved.id);
      setItems(next);
      setSavingOrder(true);

      if (clearHighlightTimer.current) {
        window.clearTimeout(clearHighlightTimer.current);
      }
      clearHighlightTimer.current = window.setTimeout(() => {
        setMovedId(null);
      }, 700);

      try {
        await persistOrder(next.map((x) => x.id));
        // Keep parent state in sync so switching tabs or subsequent renders keep this order
        lastSourceRef.current = next;
        onReordered?.(next);
      } catch (err) {
        // Revert smoothly on error
        setItems(snapshot);
        onError?.(err);
      } finally {
        savingRef.current = false;
        setSavingOrder(false);
      }
    },
    [items, persistOrder, onError, onReordered],
  );

  return { items, containerRef, movedId, savingOrder, move };
}

export function ReorderItem({
  id,
  highlighted,
  className = '',
  children,
}: {
  id: number;
  highlighted: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-reorder-id={id}
      className={`relative rounded-2xl transition-shadow duration-500 will-change-transform ${
        highlighted ? 'ring-2 ring-sky-400/60 shadow-[0_0_24px_rgba(56,189,248,0.22)]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function ReorderButtons({
  index,
  total,
  busy,
  onMove,
}: {
  index: number;
  total: number;
  busy: boolean;
  onMove: (direction: -1 | 1) => void;
}) {
  return (
    <div className="flex flex-col gap-1 shrink-0">
      <button
        type="button"
        disabled={busy || index === 0}
        onClick={() => onMove(-1)}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition-all hover:border-sky-400/60 hover:text-sky-300 hover:-translate-y-0.5 active:scale-90 disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
        title="Move up"
        aria-label="Move up"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={busy || index === total - 1}
        onClick={() => onMove(1)}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition-all hover:border-sky-400/60 hover:text-sky-300 hover:translate-y-0.5 active:scale-90 disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
        title="Move down"
        aria-label="Move down"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
