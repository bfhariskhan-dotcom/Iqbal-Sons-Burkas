import React, { useEffect, useRef } from 'react';

/**
 * Lightweight ambient lighting effect that softly illuminates near the mouse cursor
 * without hiding or replacing the native pointer cursor, and without running any
 * idle animation loops that slow down Chrome.
 */
export const CustomCursor: React.FC = () => {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!hasFinePointer || prefersReducedMotion) return;

    let rafId: number | null = null;
    let fadeTimer: number | null = null;
    let latestX = 0;
    let latestY = 0;

    const updateGlow = () => {
      rafId = null;
      const el = glowRef.current;
      if (!el) return;
      el.style.transform = `translate3d(${latestX - 130}px, ${latestY - 130}px, 0)`;
      el.style.opacity = '1';
    };

    const onMouseMove = (e: MouseEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;

      if (rafId === null) {
        rafId = requestAnimationFrame(updateGlow);
      }

      if (fadeTimer !== null) {
        window.clearTimeout(fadeTimer);
      }
      fadeTimer = window.setTimeout(() => {
        if (glowRef.current) {
          glowRef.current.style.opacity = '0';
        }
      }, 1400);
    };

    const onMouseLeave = () => {
      if (glowRef.current) {
        glowRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (fadeTimer !== null) window.clearTimeout(fadeTimer);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="hidden md:block fixed top-0 left-0 w-[260px] h-[260px] rounded-full pointer-events-none z-50 select-none transition-opacity duration-300"
      style={{
        opacity: 0,
        background:
          'radial-gradient(circle, rgba(191, 178, 126, 0.16) 0%, rgba(191, 178, 126, 0.06) 40%, transparent 70%)',
        willChange: 'transform, opacity'
      }}
    />
  );
};
