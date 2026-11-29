import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SimMap} from './SimMap';
import {Fonts} from '../fonts';
export const MapTestA: React.FC = () => <AbsoluteFill><Fonts /><SimMap cam={{x: 1900, y: 560, z: 2.2}} ev={1500.5} /></AbsoluteFill>;
export const MapTestB: React.FC = () => <AbsoluteFill><Fonts /><SimMap cam={{x: 1915, y: 900, z: 0.52}} ev={3600} /></AbsoluteFill>;
export const MapTestC: React.FC = () => <AbsoluteFill><Fonts /><SimMap cam={{x: 1250, y: 1250, z: 1.6}} ev={5200.4} /></AbsoluteFill>;
