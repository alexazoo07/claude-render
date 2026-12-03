import React from 'react';
import {registerRoot, Still} from 'remotion';
import {T29f, TECUa, TSX1, TSX2, TSX3, TSX4, TSX5} from '../v24/ThumbsX';
const R: React.FC = () => (<>
	<Still id="REF" component={T29f} width={1920} height={1080} />
	<Still id="ECU" component={TECUa} width={1920} height={1080} />
	{[TSX1, TSX2, TSX3, TSX4, TSX5].map((C, i) => <Still key={i} id={`TSX-${i + 1}`} component={C} width={1920} height={1080} />)}
</>);
registerRoot(R);
