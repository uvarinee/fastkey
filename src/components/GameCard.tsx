import React from 'react';

const Pin = ({ className }: { className?: string }) => (
  <div className={`card-pin ${className}`}>
    <span className="card-pin__slot" />
  </div>
);

export const GameCard = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="game-card">
      <Pin className="card-pin--tl" />
      <Pin className="card-pin--tr" />
      <Pin className="card-pin--bl" />
      <Pin className="card-pin--br" />
      <div className="game-card__content">
        {children}
      </div>
    </div>
  );
};
