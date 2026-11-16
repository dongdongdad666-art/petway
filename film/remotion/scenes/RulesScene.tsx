import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Kicker, SceneShell, palette } from '../shared';

const cards = [['承运方', '客舱重量与运输包'], ['目的地', '身份与健康材料'], ['时间版本', '检索日不等于生效日']];
export function RulesScene() {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return <SceneShell><Kicker>01 / 分散规则</Kicker><h2 style={{ fontSize: 82, letterSpacing: -3, margin: '26px 0 54px' }}>缺一项信息，下一步就会改变。</h2><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>{cards.map(([title, body], index) => <div key={title} style={{ minHeight: 310, padding: 34, border: `1px solid ${palette.line}`, borderRadius: 20, background: index === 2 ? palette.ink : palette.white, color: index === 2 ? palette.cream : palette.ink, translate: interpolate(frame, [index * .25 * fps, (index * .25 + .7) * fps], ['0px 70px', '0px 0px'], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), opacity: interpolate(frame, [index * .25 * fps, (index * .25 + .5) * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}><span style={{ fontSize: 25, color: index === 2 ? '#B7DDD6' : palette.teal }}>0{index + 1}</span><h3 style={{ fontSize: 50, margin: '44px 0 18px' }}>{title}</h3><p style={{ fontSize: 30, lineHeight: 1.5, margin: 0 }}>{body}</p></div>)}</div></SceneShell>;
}

