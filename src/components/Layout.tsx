import React from 'react';
import { NoiseBackground } from './NoiseBackground';

type LayoutProps = {
  children: React.ReactNode;
  topSlot?: React.ReactNode;
};

export const Layout = ({ children, topSlot }: LayoutProps) => {
  return (
    <div className="app-root">
      <NoiseBackground />
      {topSlot ? <div className="screen-top-slot">{topSlot}</div> : null}
      <div
        className="screen-stage"
        style={{ transform: 'translate(-50%, -50%)' }}
      >
        <div className="screen-frame">
          {children}
        </div>
      </div>
    </div>
  );
};
