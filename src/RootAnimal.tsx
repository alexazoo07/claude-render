import React from 'react';
import {Composition} from 'remotion';
import {Animal, animalFrames} from './Animal';
export const RootAnimal: React.FC = () => (<Composition id="Animal" component={Animal} durationInFrames={animalFrames()} fps={60} width={1920} height={1080} />);
