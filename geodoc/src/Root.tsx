import React from 'react';
import {Composition, staticFile} from 'remotion';
import {Documentary} from './Documentary';
import type {Storyboard} from './types';

// El storyboard se pasa con --props=public/work/<proyecto>/storyboard.json (o se carga desde public si se indica storyboardPath)
type Props = {storyboard?: Storyboard; storyboardPath?: string};

const empty: Storyboard = {
  meta: {title: 'vacío', fps: 60, width: 1920, height: 1080, duration: 5, narration: ''},
  scenes: [{id: 's0', start: 0, end: 5, text: '', concept: 'globo', type: 'map', camera: {move: 'slowDrift', to: {lon: 10, lat: 10, alt: 22000}}}],
};

const Doc: React.FC<Props> = ({storyboard}) => <Documentary storyboard={storyboard ?? empty} />;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="GeoDoc"
    component={Doc}
    durationInFrames={300}
    fps={60}
    width={1920}
    height={1080}
    defaultProps={{storyboardPath: 'work/demo/storyboard.json'} as Props}
    calculateMetadata={async ({props}) => {
      const P = props as Props;
      let sb: Storyboard | undefined = P.storyboard;
      if (!sb && P.storyboardPath) sb = (await fetch(staticFile(P.storyboardPath)).then((r) => r.json())) as Storyboard;
      sb = sb ?? empty;
      const fps = sb.meta.fps ?? 60;
      return {
        props: {...P, storyboard: sb},
        fps,
        width: sb.meta.width ?? 1920,
        height: sb.meta.height ?? 1080,
        durationInFrames: Math.max(1, Math.round(sb.meta.duration * fps)),
      };
    }}
  />
);
