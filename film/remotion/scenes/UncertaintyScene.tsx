import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Kicker, SceneShell, palette } from '../shared';

export function UncertaintyScene() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneShell tone="ink"><Kicker light>SHANGHAI → FRANKFURT</Kicker>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr .8fr', alignItems: 'center', height: '76%' }}>
        <h1 style={{ margin: 0, fontSize: 116, lineHeight: 1.05, letterSpacing: -5, maxWidth: 1060 }}>你准备了行程。<br /><span style={{ color: '#B7DDD6' }}>它会遇见什么？</span></h1>
        <div style={{ position: 'relative', height: 360 }}><div style={{ position: 'absolute', left: 0, right: 0, top: 178, height: 2, background: '#54706C' }} />
          {[0, 1, 2, 3].map((step) => <div key={step} style={{ position: 'absolute', left: `${step * 31}%`, top: 159, width: 40, height: 40, borderRadius: 99, border: `3px solid ${palette.teal}`, background: step === 2 ? palette.coral : palette.ink, scale: interpolate(frame, [(step + .5) * fps, (step + 1) * fps], [.3, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', output: 'perceptual-scale' }) }} />)}
        </div>
      </div>
    </SceneShell>
  );
}

