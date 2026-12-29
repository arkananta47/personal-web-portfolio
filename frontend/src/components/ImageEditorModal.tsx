import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import {
  AlertCircle,
  Check,
  FlipHorizontal2,
  Loader2,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export type AspectKey = '1:1' | '3:1' | '4:1' | '4:3' | '16:9';
type BackdropKey = 'transparent' | 'dark' | 'white';

const ASPECT_OPTIONS: { key: AspectKey; label: string; w: number; h: number }[] = [
  { key: '1:1', label: '1:1', w: 800, h: 800 },
  { key: '3:1', label: '3:1 Banner', w: 1500, h: 500 },
  { key: '4:1', label: '4:1 Slim', w: 1600, h: 400 },
  { key: '4:3', label: '4:3', w: 960, h: 720 },
  { key: '16:9', label: '16:9 Wide', w: 1280, h: 720 },
];

export interface ImageEditorModalProps {
  /** Local file newly picked by the user */
  file?: File | null;
  /** Existing image URL to re-edit without re-uploading */
  sourceUrl?: string | null;
  title?: string;
  defaultAspect?: AspectKey;
  defaultFit?: 'fit' | 'cover';
  defaultBackdrop?: BackdropKey;
  circularPreview?: boolean;
  onCancel: () => void;
  onSave: (editedFile: File) => void;
}

export function ImageEditorModal({
  file = null,
  sourceUrl = null,
  title = 'Edit Image',
  defaultAspect = '1:1',
  defaultFit = 'cover',
  defaultBackdrop = 'transparent',
  circularPreview = false,
  onCancel,
  onSave,
}: ImageEditorModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    ox: number;
    oy: number;
    rectW: number;
    rectH: number;
  } | null>(null);

  const isOpen = Boolean(file || sourceUrl);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [loadingSource, setLoadingSource] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resolvedName, setResolvedName] = useState('image');
  const [resolvedType, setResolvedType] = useState<'image/png' | 'image/jpeg'>('image/jpeg');

  const [aspect, setAspect] = useState<AspectKey>(defaultAspect);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  // Offset stored in normalized canvas fractions (-0.5..0.5 range usually)
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [fitContain, setFitContain] = useState(defaultFit === 'fit');
  const [backdrop, setBackdrop] = useState<BackdropKey>(defaultBackdrop);
  const [exporting, setExporting] = useState(false);

  const activeAspect = ASPECT_OPTIONS.find((a) => a.key === aspect) ?? ASPECT_OPTIONS[0];

  // Load image either from File or by fetching existing sourceUrl
  useEffect(() => {
    if (!isOpen) {
      imgRef.current = null;
      setImgLoaded(false);
      setLoadError(null);
      return;
    }

    setAspect(defaultAspect);
    setZoom(1);
    setRotation(0);
    setFlipX(false);
    setOffset({ x: 0, y: 0 });
    setFitContain(defaultFit === 'fit');
    setBackdrop(defaultBackdrop);
    setImgLoaded(false);
    setLoadError(null);

    let active = true;
    let objectUrl: string | null = null;

    const loadFromBlob = (blob: Blob, name: string) => {
      objectUrl = URL.createObjectURL(blob);
      const isPng = blob.type === 'image/png' || blob.type === 'image/webp';
      setResolvedType(isPng ? 'image/png' : 'image/jpeg');
      setResolvedName(name.replace(/\.[^.]+$/, '') || 'edited');

      const img = new Image();
      img.onload = () => {
        if (!active) return;
        imgRef.current = img;
        setImgLoaded(true);
        setLoadingSource(false);
      };
      img.onerror = () => {
        if (!active) return;
        setLoadError('Could not decode this image file.');
        setLoadingSource(false);
      };
      img.src = objectUrl;
    };

    if (file) {
      setLoadingSource(true);
      loadFromBlob(file, file.name);
    } else if (sourceUrl) {
      setLoadingSource(true);
      fetch(sourceUrl)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.blob();
        })
        .then((blob) => {
          if (!active) return;
          const rawName = sourceUrl.split('/').pop()?.split('?')[0] || 'image';
          loadFromBlob(blob, rawName);
        })
        .catch(() => {
          if (!active) return;
          setLoadError(
            'Unable to load this external image for editing (likely blocked by CORS). Please upload the file from your device instead.',
          );
          setLoadingSource(false);
        });
    }

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, file, sourceUrl, defaultAspect, defaultFit, defaultBackdrop]);

  const drawCanvas = useCallback(
    (target: HTMLCanvasElement, outW: number, outH: number) => {
      const img = imgRef.current;
      const ctx = target.getContext('2d');
      if (!img || !ctx) return;

      target.width = outW;
      target.height = outH;
      ctx.clearRect(0, 0, outW, outH);

      if (backdrop === 'white') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, outW, outH);
      } else if (backdrop === 'dark') {
        ctx.fillStyle = '#0B1120';
        ctx.fillRect(0, 0, outW, outH);
      }

      const rotated90 = rotation % 180 !== 0;
      const srcW = rotated90 ? img.naturalHeight : img.naturalWidth;
      const srcH = rotated90 ? img.naturalWidth : img.naturalHeight;

      const scaleX = outW / srcW;
      const scaleY = outH / srcH;
      const baseScale = fitContain ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY);
      const finalScale = baseScale * zoom;

      ctx.save();
      // Exact proportional pan so preview ALWAYS matches exported image
      ctx.translate(outW / 2 + offset.x * outW, outH / 2 + offset.y * outH);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipX ? -finalScale : finalScale, finalScale);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
    },
    [zoom, rotation, flipX, offset, fitContain, backdrop],
  );

  // Live preview render at sharp resolution
  useEffect(() => {
    if (!imgLoaded || !canvasRef.current) return;
    const previewW = Math.min(720, activeAspect.w);
    const previewH = Math.round(previewW * (activeAspect.h / activeAspect.w));
    drawCanvas(canvasRef.current, previewW, previewH);
  }, [imgLoaded, activeAspect, drawCanvas]);

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      ox: offset.x,
      oy: offset.y,
      rectW: rect.width || 1,
      rectH: rect.height || 1,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    setOffset({
      x: start.ox + (e.clientX - start.clientX) / start.rectW,
      y: start.oy + (e.clientY - start.clientY) / start.rectH,
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setFlipX(false);
    setOffset({ x: 0, y: 0 });
  };

  const handleConfirm = () => {
    if (!imgRef.current) return;
    setExporting(true);
    const outCanvas = document.createElement('canvas');
    drawCanvas(outCanvas, activeAspect.w, activeAspect.h);

    const outType =
      backdrop === 'transparent' && resolvedType === 'image/png' ? 'image/png' : 'image/jpeg';
    const outExt = outType === 'image/png' ? '.png' : '.jpg';

    outCanvas.toBlob(
      (blob) => {
        setExporting(false);
        if (!blob) return;
        const edited = new File([blob], `${resolvedName}${outExt}`, { type: outType });
        onSave(edited);
      },
      outType,
      0.92,
    );
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-2xl max-h-[94vh] overflow-y-auto rounded-3xl border border-slate-700/80 bg-[#0F172A] shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#0F172A]/95 px-5 py-4 backdrop-blur">
          <div>
            <h3 className="font-display text-base font-bold text-slate-100">{title}</h3>
            <p className="text-[11px] text-slate-400">
              Output: {activeAspect.w} &times; {activeAspect.h}px
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
            aria-label="Cancel editing"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Canvas preview frame */}
          <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            {loadingSource && (
              <div className="flex flex-col items-center gap-2 text-xs text-slate-400">
                <Loader2 className="h-6 w-6 animate-spin text-sky-400" />
                Loading image...
              </div>
            )}

            {loadError && !loadingSource && (
              <div className="flex max-w-md flex-col items-center gap-2 text-center text-xs text-rose-300">
                <AlertCircle className="h-6 w-6 text-rose-400" />
                <p>{loadError}</p>
              </div>
            )}

            {imgLoaded && !loadingSource && !loadError && (
              <div
                className={`relative overflow-hidden border border-sky-400/50 shadow-inner bg-[repeating-conic-gradient(#1e293b_0%_25%,#0f172a_0%_50%)] bg-[length:16px_16px] ${
                  circularPreview ? 'rounded-full' : 'rounded-xl'
                }`}
                style={{
                  width: '100%',
                  maxWidth: activeAspect.w / activeAspect.h >= 2.5 ? '100%' : '440px',
                  aspectRatio: `${activeAspect.w} / ${activeAspect.h}`,
                }}
              >
                <canvas
                  ref={canvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="block h-full w-full cursor-grab active:cursor-grabbing touch-none"
                />
              </div>
            )}
          </div>

          <p className="text-center text-[11px] text-slate-400">
            Drag image to reposition &bull; Use Zoom &amp; Fit/Cover to frame perfectly
          </p>

          {/* Aspect ratio */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {ASPECT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setAspect(opt.key);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    aspect === opt.key
                      ? 'bg-sky-400 text-slate-950 font-semibold'
                      : 'border border-slate-700 text-slate-300 hover:border-sky-400/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFitContain((v) => !v)}
                className="rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300 hover:border-sky-400/50 cursor-pointer"
              >
                {fitContain ? 'Mode: Fit' : 'Mode: Cover'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setBackdrop((b) =>
                    b === 'transparent' ? 'dark' : b === 'dark' ? 'white' : 'transparent',
                  )
                }
                className="rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300 hover:border-sky-400/50 cursor-pointer"
              >
                BG: {backdrop}
              </button>
            </div>
          </div>

          {/* Zoom slider */}
          <div className="flex items-center gap-3">
            <ZoomOut className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="range"
              min="0.3"
              max="3.5"
              step="0.02"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
              aria-label="Zoom level"
            />
            <ZoomIn className="h-4 w-4 text-slate-400 shrink-0" />
            <span className="w-12 text-right font-mono text-xs text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          {/* Transform controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-sky-400/50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> -90&deg;
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-sky-400/50 cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" /> +90&deg;
              </button>
              <button
                type="button"
                onClick={() => setFlipX((f) => !f)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  flipX
                    ? 'border-sky-400 bg-sky-500/15 text-sky-300'
                    : 'border-slate-700 text-slate-300 hover:border-sky-400/50'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                Reset
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={exporting || !imgLoaded || Boolean(loadError)}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                {exporting ? 'Saving...' : 'Apply & Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
