import React from 'react';

/**
 * Lightweight static ambient background accent.
 * Uses pure static radial gradient with zero continuous CSS blur animations
 * to keep scrolling and rendering fast across Chrome and mobile browsers.
 */
export const LuxuryBackgroundEffects: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 90% 8%, rgba(197, 155, 65, 0.08) 0%, transparent 42%), radial-gradient(circle at 10% 85%, rgba(197, 155, 65, 0.07) 0%, transparent 45%)'
      }}
    />
  );
};
