import type { PropsWithChildren } from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { captions } from './captions';

export const palette = { ink: '#172A2A', teal: '#168B7A', coral: '#EF7E61', amber: '#E8AC44', cream: '#F4F3EC', line: '#BAC7C2', white: '#FFFEF8' };
export const font = 'Inter, Microsoft YaHei, Noto Sans CJK SC, sans-serif';

export function SceneShell({ children, tone = 'cream' }: PropsWithChildren<{ tone?: 'cream' | 'ink' }>) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: tone === 'cream' ? palette.cream : palette.ink, color: tone === 'cream' ? palette.ink : palette.cream, fontFamily: font, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: '72px 88px 92px', opacity: interpolate(frame, [0, 0.6 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) }) }}>
        {children}
      </div>
    </AbsoluteFill>
  );
}

export function Kicker({ children, light = false }: PropsWithChildren<{ light?: boolean }>) {
  return <div style={{ fontSize: 24, letterSpacing: 4, fontWeight: 700, color: light ? '#B7DDD6' : palette.teal, textTransform: 'uppercase' }}>{children}</div>;
}

export function CaptionTrack() {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', justifyContent: 'flex-end', alignItems: 'center', padding: '0 140px 72px' }}>
      {captions.map((caption) => {
        const from = Math.round(caption.startMs / 1000 * fps);
        const durationInFrames = Math.round((caption.endMs - caption.startMs) / 1000 * fps);
        return (
          <Sequence key={caption.startMs} from={from} durationInFrames={durationInFrames} layout="none">
            <div style={{ maxWidth: 1440, borderRadius: 12, backgroundColor: 'rgba(23,42,42,.88)', color: palette.white, fontSize: 34, lineHeight: 1.45, letterSpacing: 1, padding: '14px 24px', textAlign: 'center', boxShadow: '0 12px 40px rgba(0,0,0,.16)' }}>{caption.text}</div>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
}

export function SourceImage({ src, alt, position = 'center' }: { src: string; alt: string; position?: string }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <Img src={staticFile(src)} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: position, scale: interpolate(frame, [0, durationInFrames], [1.01, 1.07], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1), output: 'perceptual-scale' }) }} />;
}

export function SimulationLabel() {
  return <div style={{ position: 'absolute', left: 88, top: 72, background: 'rgba(23,42,42,.9)', color: palette.white, fontSize: 24, fontWeight: 700, padding: '13px 18px', borderRadius: 8, letterSpacing: 1 }}>情境预演 · 非现场事实影像</div>;
}

export function BrowserFrame({ children, src, alt, crop = 'top' }: PropsWithChildren<{ src: string; alt: string; crop?: string }>) {
  return (
    <div style={{ position: 'relative', background: palette.white, border: `1px solid ${palette.line}`, borderRadius: 24, boxShadow: '0 24px 60px rgba(23,42,42,.14)', overflow: 'hidden', height: '100%' }}>
      <div style={{ height: 44, borderBottom: `1px solid ${palette.line}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px' }}><i style={{ width: 9, height: 9, borderRadius: 99, background: palette.coral }} /><i style={{ width: 9, height: 9, borderRadius: 99, background: palette.amber }} /><i style={{ width: 9, height: 9, borderRadius: 99, background: palette.teal }} /></div>
      <Img src={staticFile(src)} alt={alt} style={{ width: '100%', height: 'calc(100% - 44px)', objectFit: 'cover', objectPosition: crop }} />
      {children}
    </div>
  );
}

type CursorPoint = { frame: number; x: number; y: number };

export function InteractionCursor({ points, clickFrames = [] }: { points: CursorPoint[]; clickFrames?: number[] }) {
  const frame = useCurrentFrame();
  const input = points.map((point) => point.frame);
  const x = interpolate(frame, input, points.map((point) => point.x), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const y = interpolate(frame, input, points.map((point) => point.y), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const clickDistance = Math.min(...clickFrames.map((clickFrame) => Math.abs(frame - clickFrame)), 99);
  const pulse = interpolate(clickDistance, [0, 8], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, zIndex: 8, pointerEvents: 'none', transform: `scale(${1 - pulse * 0.08})`, filter: 'drop-shadow(0 3px 7px rgba(23,42,42,.35))' }}>
      <div style={{ position: 'absolute', width: 54, height: 54, borderRadius: 99, border: `3px solid ${palette.coral}`, left: -20, top: -20, opacity: pulse, transform: `scale(${0.45 + pulse * 0.9})` }} />
      <svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true"><path d="M3 2.5v31l8.2-7.2 5.4 12.1 6.6-3-5.5-11.6 11.3-.7L3 2.5Z" fill={palette.white} stroke={palette.ink} strokeWidth="3" strokeLinejoin="round" /></svg>
    </div>
  );
}

export function ActionToast({ children, from, tone = 'teal' }: PropsWithChildren<{ from: number; tone?: 'teal' | 'amber' | 'coral' }>) {
  const frame = useCurrentFrame();
  const color = tone === 'teal' ? palette.teal : tone === 'amber' ? palette.amber : palette.coral;
  const opacity = interpolate(frame, [from, from + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const translateY = interpolate(frame, [from, from + 12], [14, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return <div style={{ opacity, transform: `translateY(${translateY}px)`, background: 'rgba(255,254,248,.96)', border: `2px solid ${color}`, borderRadius: 12, boxShadow: '0 10px 28px rgba(23,42,42,.18)', color: palette.ink, fontSize: 21, lineHeight: 1.4, padding: '13px 16px' }}>{children}</div>;
}
