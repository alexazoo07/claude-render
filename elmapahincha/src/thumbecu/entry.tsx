import React from 'react';
import {registerRoot, Still} from 'remotion';
import {T29f, TECUa} from '../v24/ThumbsX';
const R: React.FC = () => (<>
	<Still id="REF" component={T29f} width={1920} height={1080} />
	<Still id="ECU" component={TECUa} width={1920} height={1080} />
</>);
registerRoot(R);
