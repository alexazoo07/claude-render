import React from 'react';
import {registerRoot, Still} from 'remotion';
import {SB1, SB2, SB3, SB4, SB5, SB6} from '../sal/ThumbsSal2';
const R: React.FC = () => (<>
	{[SB1, SB2, SB3, SB4, SB5, SB6].map((C, i) => <Still key={i} id={`SB-${i + 1}`} component={C} width={1920} height={1080} />)}
</>);
registerRoot(R);
