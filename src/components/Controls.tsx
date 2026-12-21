import React, { useEffect, useRef } from 'react';
import { clamp, makeSeedWaveform, SPECTRUM_PALETTES } from '../constants/presets';
import { STORAGE_KEYS } from '../storage/vaultDb';
import type { PulseDspEngine } from '../audio/dspEngine';

interface PulseErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class PulseErrorBoundary extends React.Component<React.PropsWithChildren, PulseErrorBoundaryState> {
  constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): PulseErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch() {
    // Captured safely by boundary
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-sm w-full rounded-2xl border border-violet-500/40 bg-zinc-950 p-6 space-y-4">
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-violet-300">
              PULSE AUDIO · Safe Recovery
            </div>
            <p className="text-sm text-white/75">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                try {
                  Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
                } catch {
                  // Ignore
                }
                window.location.reload();
              }}
              className="w-full py-2.5 rounded-xl bg-violet-600 text-white text-xs font-mono uppercase tracking-[0.16em] cursor-pointer"
            >
              Reset & Relaunch Rig
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function PulseLogoMark({ accent = '#8b5cf6', size = 34 }: { accent?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className="shrink-0">
      <circle cx="20" cy="20" r="18" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
      <circle cx="20" cy="20" r="13" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      <path d="M20 4 A16 16 0 0 1 35 24" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="20" r="4.5" stroke={accent} strokeWidth="1.5" />
      <circle cx="20" cy="20" r="1.6" fill="#fff" />
      <line x1="29" y1="9" x2="22.5" y2="17.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function FingerprintMark({ accent = '#8b5cf6', size = 28 }: { accent?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={accent}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="M12 11v4" />
      <path d="M8.5 11.5a3.5 3.5 0 0 1 7 0v2.2a7 7 0 0 1-.8 3.3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 1 13 0v1.5c0 2.5-.6 4.7-1.6 6.5" />
      <path d="M3 12a9 9 0 0 1 17.5-3" />
      <path d="M8.5 15.5c-.3 1.7-.9 3.2-1.8 4.5" />
      <path d="M12 18.5c-.2 1-.5 1.8-.9 2.5" />
    </svg>
  );
}

export function GoogleColorMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export function CloudMark({ className = 'w-4 h-4', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  );
}

export function KeyMark({ className = 'w-4 h-4', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
      <circle cx="7.5" cy="15.5" r="4.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </svg>
  );
}

export function LogoutMark({ className = 'w-4 h-4', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export function RefreshMark({ className = 'w-4 h-4', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

export function AlertMark({ className = 'w-4 h-4', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export function EditorialArtwork({
  type = 'rings',
  accent = '#8b5cf6',
  title = 'PULSE',
  coverUrl = null,
  compact = false,
}: {
  type?: string;
  accent?: string;
  title?: string;
  coverUrl?: string | null;
  compact?: boolean;
}) {
  if (coverUrl) {
    return <img src={coverUrl} alt={title} className="w-full h-full object-cover block" />;
  }

  return (
    <div
      className="w-full h-full relative overflow-hidden flex items-center justify-center"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${accent}44 0%, #09090d 66%, #020204 100%)`,
      }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full">
        {type === 'rings' && (
          <g fill="none">
            <circle cx="100" cy="100" r="78" stroke={accent} strokeOpacity="0.24" strokeWidth="1.4" />
            <circle cx="100" cy="100" r="56" stroke={accent} strokeOpacity="0.52" strokeWidth="1.8" />
            <circle cx="100" cy="100" r="34" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.4" />
            <path d="M22 146 Q100 72 178 146" stroke={accent} strokeOpacity="0.72" strokeWidth="2.2" />
          </g>
        )}
        {type === 'waves' && (
          <g fill="none">
            {[46, 74, 102, 130, 156].map((y, idx) => (
              <path
                key={y}
                d={`M12 ${y} Q56 ${y - 22} 100 ${y} T188 ${y}`}
                stroke={idx === 2 ? '#ffffff' : accent}
                strokeOpacity={idx === 2 ? 0.55 : 0.28 + idx * 0.12}
                strokeWidth={idx === 2 ? 2.2 : 1.5}
              />
            ))}
          </g>
        )}
        {type === 'prism' && (
          <g fill="none">
            <polygon points="100,26 172,158 28,158" stroke={accent} strokeWidth="2" strokeOpacity="0.8" />
            <polygon points="100,56 146,142 54,142" stroke="#ffffff" strokeWidth="1.4" strokeOpacity="0.4" />
            <line x1="20" y1="104" x2="180" y2="104" stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" />
          </g>
        )}
        {type === 'grid' && (
          <g fill="none">
            {[40, 80, 120, 160].map((p) => (
              <React.Fragment key={p}>
                <line x1={p} y1="18" x2={p} y2="182" stroke={accent} strokeOpacity="0.24" strokeWidth="1.2" />
                <line x1="18" y1={p} x2="182" y2={p} stroke={accent} strokeOpacity="0.24" strokeWidth="1.2" />
              </React.Fragment>
            ))}
            <circle cx="100" cy="100" r="44" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.8" />
          </g>
        )}
      </svg>

      {!compact && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.2em] text-white/55 pointer-events-none">
          <span>PULSE</span>
          <span>24-BIT</span>
        </div>
      )}
    </div>
  );
}

export function HardwareToggle({
  checked,
  onChange,
  accent = '#8b5cf6',
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  accent?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-11 h-6 rounded-full p-0.5 transition-all relative shrink-0 cursor-pointer border"
      style={{
        backgroundColor: checked ? `${accent}30` : 'rgba(255,255,255,0.06)',
        borderColor: checked ? accent : 'rgba(255,255,255,0.16)',
      }}
    >
      <span
        className="block w-4.5 h-4.5 rounded-full transition-transform duration-200"
        style={{
          width: '18px',
          height: '18px',
          transform: checked ? 'translateX(20px)' : 'translateX(0px)',
          backgroundColor: checked ? accent : '#a1a1aa',
          boxShadow: checked ? `0 0 10px ${accent}` : 'none',
        }}
      />
    </button>
  );
}

export function TactileSlider({
  label,
  value,
  min,
  max,
  step = 0.01,
  accent = '#8b5cf6',
  displayValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accent?: string;
  displayValue?: string;
  onChange: (value: number) => void;
}) {
  const pct = max > min ? clamp(((value - min) / (max - min)) * 100, 0, 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-white/75">{label}</span>
        <span style={{ color: accent }}>{displayValue}</span>
      </div>
      <div className="relative h-6 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: accent }} />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
        <div
          className="w-3.5 h-3.5 rounded-full bg-white border-2 pointer-events-none absolute -translate-x-1/2"
          style={{ left: `${pct}%`, borderColor: accent, boxShadow: `0 0 10px ${accent}` }}
        />
      </div>
    </div>
  );
}

export function VerticalFader({
  label,
  value = 0,
  accent = '#8b5cf6',
  onChange,
}: {
  label: string;
  value?: number;
  accent?: string;
  onChange: (value: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pct = clamp(((value + 12) / 24) * 100, 0, 100);

  const updateFromY = (clientY: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    let db = Math.round((ratio * 24 - 12) * 2) / 2;
    if (Math.abs(db) <= 0.5) db = 0;
    onChange(db);
  };

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <span className="text-[10px] font-mono" style={{ color: value === 0 ? 'rgba(255,255,255,0.45)' : accent }}>
        {value > 0 ? `+${value.toFixed(1)}` : value.toFixed(1)}
      </span>
      <div
        ref={trackRef}
        onDoubleClick={() => onChange(0)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          updateFromY(e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) updateFromY(e.clientY);
        }}
        className="relative w-10 h-36 flex items-center justify-center cursor-pointer touch-none"
      >
        <div className="w-1.5 h-full rounded-full bg-white/10 relative overflow-hidden">
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/35" />
          <div
            className="absolute inset-x-0 rounded-full"
            style={{
              backgroundColor: accent,
              bottom: value >= 0 ? '50%' : `${pct}%`,
              height: `${Math.abs(pct - 50)}%`,
            }}
          />
        </div>
        <div
          className="absolute w-6 h-3.5 rounded-md bg-zinc-900 border-2 flex items-center justify-center pointer-events-none"
          style={{
            bottom: `calc(${pct}% - 7px)`,
            borderColor: accent,
            boxShadow: `0 0 10px ${accent}66`,
          }}
        >
          <div className="w-3 h-[1.5px] bg-white/80 rounded-full" />
        </div>
      </div>
      <span className="text-[10px] font-mono text-white/55">{label}</span>
    </div>
  );
}

export function EqResponseCurve({ eq = [0, 0, 0, 0, 0], accent = '#8b5cf6' }: { eq?: number[]; accent?: string }) {
  const pts = eq.map((db, idx) => {
    const x = 18 + (idx / 4) * 284;
    const y = 44 - (clamp(db, -12, 12) / 12) * 32;
    return { x, y };
  });

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    d += ` C ${mx} ${pts[i].y}, ${mx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
  }
  const fillPath = `${d} L 302 88 L 18 88 Z`;

  return (
    <div className="w-full h-24 rounded-xl bg-black/60 border border-white/10 p-1.5 overflow-hidden">
      <svg viewBox="0 0 320 88" className="w-full h-full">
        <defs>
          <linearGradient id="pulseEqFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <line x1="12" y1="44" x2="308" y2="44" stroke="rgba(255,255,255,0.16)" strokeDasharray="3 4" />
        <path d={fillPath} fill="url(#pulseEqFill)" />
        <path d={d} fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        {pts.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke={accent} strokeWidth="1.8" />
        ))}
      </svg>
    </div>
  );
}

export function WaveformScrubber({
  waveform = [],
  currentTime = 0,
  duration = 1,
  accent = '#8b5cf6',
  autoPins = [],
  loopA = null,
  loopB = null,
  onSeek,
}: {
  waveform?: number[];
  currentTime?: number;
  duration?: number;
  accent?: string;
  autoPins?: Array<{ label: string; time: number }>;
  loopA?: number | null;
  loopB?: number | null;
  onSeek: (time: number) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const progress = duration > 0 ? clamp(currentTime / duration, 0, 1) : 0;

  const seekAt = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || duration <= 0) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    onSeek(ratio * duration);
  };

  return (
    <div
      ref={ref}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        seekAt(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) seekAt(e.clientX);
      }}
      className="relative w-full h-9 flex items-center gap-[2px] cursor-pointer select-none touch-none"
    >
      {loopA !== null && loopB !== null && duration > 0 && loopB > loopA && (
        <div
          className="absolute top-1 bottom-1 rounded pointer-events-none"
          style={{
            left: `${(loopA / duration) * 100}%`,
            width: `${((loopB - loopA) / duration) * 100}%`,
            backgroundColor: `${accent}26`,
            borderLeft: `1.5px solid ${accent}`,
            borderRight: `1.5px solid ${accent}`,
          }}
        />
      )}

      {(waveform.length ? waveform : makeSeedWaveform('default')).map((h, i, arr) => {
        const barRatio = i / Math.max(1, arr.length - 1);
        const passed = barRatio <= progress;
        return (
          <div
            key={i}
            className="flex-1 rounded-full transition-colors duration-150"
            style={{
              height: `${Math.round(clamp(h, 0.14, 0.98) * 100)}%`,
              backgroundColor: passed ? accent : 'rgba(255,255,255,0.18)',
            }}
          />
        );
      })}

      {duration > 0 &&
        (autoPins || []).map((pin, idx) => (
          <div
            key={`${pin.label}-${idx}`}
            className="absolute top-0.5 w-1.5 h-1.5 rounded-full -translate-x-1/2 pointer-events-none"
            style={{
              left: `${clamp((pin.time / duration) * 100, 2, 98)}%`,
              backgroundColor: '#fff',
              boxShadow: `0 0 6px ${accent}`,
            }}
          />
        ))}

      <div
        className="absolute top-0.5 bottom-0.5 w-[2px] rounded-full bg-white pointer-events-none"
        style={{
          left: `${progress * 100}%`,
          boxShadow: `0 0 10px ${accent}`,
        }}
      />
    </div>
  );
}

export function SpectrumCanvas({
  engine,
  isPlaying,
  accent,
  secondaryAccent = '#38bdf8',
  spectrumPalette = 'dual',
  fpsCap = 60,
}: {
  engine: PulseDspEngine | null;
  isPlaying: boolean;
  accent: string;
  secondaryAccent?: string;
  spectrumPalette?: string;
  fpsCap?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const peaksRef = useRef(new Float32Array(32));
  const dataRef = useRef(new Uint8Array(128));

  useEffect(() => {
    let rafId = 0;
    let lastDraw = 0;
    const minInterval = 1000 / Math.max(15, fpsCap || 60);

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (document.hidden || now - lastDraw < minInterval) return;
      lastDraw = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(120, Math.floor(rect.width * dpr));
      const h = Math.max(120, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      const analyser = engine?.getAnalyser();
      const bars = 32;
      const peaks = peaksRef.current;

      if (analyser && isPlaying) {
        if (dataRef.current.length !== analyser.frequencyBinCount) {
          dataRef.current = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(dataRef.current);
      } else {
        for (let i = 0; i < dataRef.current.length; i++) {
          dataRef.current[i] = Math.max(0, dataRef.current[i] - 5);
        }
      }

      const gap = 4 * dpr;
      const barW = Math.max(2 * dpr, (w - gap * (bars + 1)) / bars);
      const centerY = h * 0.55;

      // Build multi-color horizontal gradient across the spectrum
      let barFill: string | CanvasGradient = accent;
      if (spectrumPalette !== 'theme') {
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        const preset = SPECTRUM_PALETTES.find((p) => p.id === spectrumPalette);
        if (preset?.stops?.length) {
          preset.stops.forEach((col, idx) => {
            grad.addColorStop(idx / Math.max(1, preset.stops.length - 1), col);
          });
        } else {
          grad.addColorStop(0, accent);
          grad.addColorStop(1, secondaryAccent || '#38bdf8');
        }
        barFill = grad;
      }

      for (let i = 0; i < bars; i++) {
        const binIdx = Math.min(dataRef.current.length - 1, Math.floor((i / bars) * 64));
        const val = (dataRef.current[binIdx] || 0) / 255;
        const idle = !isPlaying ? 0.05 + 0.03 * Math.sin(now * 0.002 + i * 0.4) : 0;
        const mag = Math.max(val, idle);
        const bh = mag * (h * 0.44);

        if (bh > peaks[i]) peaks[i] = bh;
        else peaks[i] = Math.max(0, peaks[i] - 1.4 * dpr);

        const x = gap + i * (barW + gap);
        ctx.fillStyle = barFill;
        ctx.fillRect(x, centerY - bh, barW, bh);

        ctx.globalAlpha = 0.28;
        ctx.fillRect(x, centerY + 2 * dpr, barW, bh * 0.52);
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, centerY - peaks[i] - 4 * dpr, barW, 2.2 * dpr);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [engine, isPlaying, accent, secondaryAccent, spectrumPalette, fpsCap]);

  return <canvas ref={canvasRef} className="w-full h-full block rounded-2xl" />;
}
