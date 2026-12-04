'use client';

import { useEffect, useRef } from 'react';

/**
 * Faint 100px hairline grid across the viewport. The grid lines brighten inside
 * a soft radial window that follows the cursor, with a small glow underneath.
 * Static (base grid only) on touch devices and for reduced-motion users.
 */
export default function GridReveal() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finePointer = window.matchMedia('(pointer: fine)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reduceMotion.matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      frame = 0;
      el.style.setProperty('--gx', `${x}px`);
      el.style.setProperty('--gy', `${y}px`);
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (el.dataset.active !== 'true') el.dataset.active = 'true';
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const onLeave = () => {
      delete el.dataset.active;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="grid-reveal">
      <div className="grid-reveal__base" />
      <div className="grid-reveal__glow" />
      <div className="grid-reveal__spot" />
    </div>
  );
}
