import { Audio } from '@remotion/media';
import { AbsoluteFill, Series, staticFile } from 'remotion';
import { CaptionTrack } from './shared';
import { UncertaintyScene } from './scenes/UncertaintyScene';
import { RulesScene } from './scenes/RulesScene';
import { MatchScene } from './scenes/MatchScene';
import { TimelineScene } from './scenes/TimelineScene';
import { SensoryScene } from './scenes/SensoryScene';
import { DocumentsScene } from './scenes/DocumentsScene';
import { GovernanceScene } from './scenes/GovernanceScene';

export function PetwayFilm() {
  return (
    <AbsoluteFill>
      <Series>
        <Series.Sequence durationInFrames={8 * 24} name="01 Uncertainty"><UncertaintyScene /></Series.Sequence>
        <Series.Sequence durationInFrames={9 * 24} name="02 Rules"><RulesScene /></Series.Sequence>
        <Series.Sequence durationInFrames={10 * 24} name="03 Match"><MatchScene /></Series.Sequence>
        <Series.Sequence durationInFrames={9 * 24} name="04 Timeline"><TimelineScene /></Series.Sequence>
        <Series.Sequence durationInFrames={18 * 24} name="05 Sensory preview"><SensoryScene /></Series.Sequence>
        <Series.Sequence durationInFrames={12 * 24} name="06 Documents"><DocumentsScene /></Series.Sequence>
        <Series.Sequence durationInFrames={12 * 24} name="07 Governance"><GovernanceScene /></Series.Sequence>
      </Series>
      <Audio src={staticFile('media/film/petway-ambience.wav')} volume={0.9} />
      <CaptionTrack />
    </AbsoluteFill>
  );
}
