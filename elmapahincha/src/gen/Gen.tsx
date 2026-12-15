import React from 'react';
import {Composition} from 'remotion';
import {VideoGen, TL} from './VideoGen';
import chef_es from './tl/chef_es.json';
import cruz_en from './tl/cruz_en.json';
import cruz_es from './tl/cruz_es.json';
import elim_es from './tl/elim_es.json';
import lang_en from './tl/lang_en.json';
import lang_es from './tl/lang_es.json';
// timelines generados por tools/gen/build.py
export const TLS: Record<string, TL> = {chef_es: chef_es as any, cruz_en: cruz_en as any, cruz_es: cruz_es as any, elim_es: elim_es as any, lang_en: lang_en as any, lang_es: lang_es as any};
export const GenComps: React.FC = () => (
	<>
		{Object.entries(TLS).map(([k, tl]) => (
			<Composition key={k} id={`G-${k.replace(/_/g, "-")}`} component={VideoGen as any} defaultProps={{tl}} durationInFrames={tl.total} fps={60} width={1920} height={1080} />
		))}
	</>
);
