import { Composition, Folder } from 'remotion';
import { PetwayFilm } from './PetwayFilm';

export function RemotionRoot() {
  return (
    <Folder name="PETWAY-concept-film">
      <Composition
        id="PetwayConcept"
        component={PetwayFilm}
        durationInFrames={78 * 24}
        fps={24}
        width={1920}
        height={1080}
      />
    </Folder>
  );
}
