import React from 'react';
import {registerRoot, Still} from 'remotion';
import {SA1, SA2, SA3, SA4, SA5} from '../sal/ThumbsSal2';
const R: React.FC = () => (<>
	{[SA1, SA2, SA3, SA4, SA5].map((C, i) => <Still key={i} id={`SA-${i + 1}`} component={C} width={1920} height={1080} />)}
</>);
registerRoot(R);
