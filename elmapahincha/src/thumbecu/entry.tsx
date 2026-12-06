import React from 'react';
import {registerRoot, Still} from 'remotion';
import {U7, LOST1, LOST2, LOST3} from '../v22/Thumbs22b';
const R: React.FC = () => (<>
	{[U7, LOST1, LOST2, LOST3].map((C, i) => <Still key={i} id={`L-${i}`} component={C} width={1920} height={1080} />)}
</>);
registerRoot(R);
