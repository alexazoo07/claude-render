import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import './Fonts';
import {STORIES} from './Story';
const K = Object.keys(STORIES);
export const TestS: React.FC = () => {
  const f = useCurrentFrame();
  const S = STORIES[K[f % K.length]];
  return <AbsoluteFill><S p={0.97} f={200} talk={0} /></AbsoluteFill>;
};
