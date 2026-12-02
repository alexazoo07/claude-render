import React from 'react';
import { Composition, Still } from 'remotion';
import { MapVideo } from './engine/MapVideo';
import { Thumb } from './engine/Thumb';
import { VIDEOS } from './videos';
import { Kfc, KFC_DUR } from './kfc/Kfc';
import { KfcThumb } from './kfc/Thumb';

export const Root: React.FC = () => (
  <>
    <Composition id="KFC" component={Kfc} durationInFrames={Math.round(KFC_DUR * 30)} fps={30} width={1920} height={1080} defaultProps={{ audioOnly: false }} />
    {[1, 2, 3, 4, 5, 6].map((n) => <Still key={'kt' + n} id={`KFC-T${n}`} component={KfcThumb} width={1920} height={1080} defaultProps={{ n }} />)}
    {VIDEOS.map(({ spec, thumbs }) => (
      <React.Fragment key={spec.id}>
        <Composition id={`V-${spec.id}`} component={MapVideo} durationInFrames={Math.round(spec.dur * (spec.fps ?? 30))} fps={spec.fps ?? 30} width={spec.vw ?? 1920} height={spec.vh ?? 1080} defaultProps={{ spec }} />
        {thumbs.map((cfg, n) => (
          <Still key={n} id={`T-${spec.id}-${n + 1}`} component={Thumb} width={1280} height={720} defaultProps={{ cfg }} />
        ))}
      </React.Fragment>
    ))}
  </>
);
