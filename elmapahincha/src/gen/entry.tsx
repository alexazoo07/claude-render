import React from 'react';
import {registerRoot} from 'remotion';
import {GenComps} from './Gen';
import {ThumbComps} from './ThumbsGen';
registerRoot(() => <><GenComps /><ThumbComps /></>);
