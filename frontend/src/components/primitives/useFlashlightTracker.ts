import { useEffect } from 'react';

const FLASHLIGHT_RADIUS_PX = 280;

/**
 * Single document-level pointermove / scroll / resize flashlight tracker.
 * Observes visible `[data-flashlight-card="true"]` elements via IntersectionObserver,
 * batches getBoundingClientRect() reads before writing unclamped --spot-x / --spot-y
 * so adjacent borders across gutters catch the same pointer light simultaneously.
 */
export function useFlashlightTracker(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const visibleCards = new Set<HTMLElement>();
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let rafId: number | null = null;

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => {
            for (const entry of entries) {
              const el = entry.target as HTMLElement;
              if (entry.isIntersecting) {
                visibleCards.add(el);
              } else {
                visibleCards.delete(el);
                el.dataset.spotActive = '0';
              }
            }
          })
        : null;

    const observeAll = () => {
      const nodes = document.querySelectorAll<HTMLElement>('[data-flashlight-card="true"]');
      nodes.forEach((node) => {
        if (io) {
          io.observe(node);
        } else {
          visibleCards.add(node);
        }
      });
    };

    observeAll();

    const mo =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            observeAll();
          })
        : null;
    mo?.observe(document.body, { childList: true, subtree: true });

    const flush = () => {
      rafId = null;
      const targets = Array.from(visibleCards);
      if (targets.length === 0) return;

      if (!pointerActive) {
        for (const el of targets) {
          el.dataset.spotActive = '0';
        }
        return;
      }

      // Batch DOM reads first to prevent layout thrashing
      const rects = targets.map((el) => el.getBoundingClientRect());

      // Batch style writes
      for (let i = 0; i < targets.length; i++) {
        const el = targets[i];
        const rect = rects[i];
        const x = pointerX - rect.left;
        const y = pointerY - rect.top;
        const dx = Math.max(0, -x, x - rect.width);
        const dy = Math.max(0, -y, y - rect.height);
        const lit = Math.hypot(dx, dy) < FLASHLIGHT_RADIUS_PX;

        if (lit) {
          el.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
          el.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
          el.dataset.spotActive = '1';
        } else {
          el.dataset.spotActive = '0';
        }
      }
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
      schedule();
    };

    const onClear = () => {
      pointerActive = false;
      schedule();
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('blur', onClear);
    document.addEventListener('pointercancel', onClear);
    document.addEventListener('mouseleave', onClear);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      io?.disconnect();
      mo?.disconnect();
      document.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('blur', onClear);
      document.removeEventListener('pointercancel', onClear);
      document.removeEventListener('mouseleave', onClear);
    };
  }, []);
}
