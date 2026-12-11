import React from 'react';
import {Composition} from 'remotion';
import {HotelVideo, HOTEL_FRAMES} from './Hotel';
export const RootHotel: React.FC = () => (
  <Composition id="Hotel" component={HotelVideo} durationInFrames={HOTEL_FRAMES} fps={60} width={1920} height={1080} />
);
