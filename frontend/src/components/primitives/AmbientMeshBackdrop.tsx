import { motion, useScroll, useSpring } from 'motion/react';

/**
 * Optical Layer 1 (Unsynced Warm Volumetric Mesh Drift) +
 * Scroll-Linked Hairline Reading Progress Beam +
 * Stepped Progressive Top Edge Blur.
 * Strictly GPU-composited (transform + opacity only).
 */
export function AmbientMeshBackdrop() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <>
      {/* Scroll-linked hairline reading progress beam */}
      <motion.div
        aria-hidden="true"
        style={{
          scaleX,
          transformOrigin: '0% 50%',
          background:
            'linear-gradient(90deg, var(--theme-primary), var(--theme-secondary))',
        }}
        className="fixed top-0 left-0 right-0 z-50 h-[2.5px] pointer-events-none"
      />

      {/* Stepped Progressive Top Blur Strip */}
      <div className="progressive-blur-top" aria-hidden="true">
        <div />
        <div />
        <div />
      </div>

      {/* Ambient Unsynced Warm Volumetric Light Pools (<= 20% ambient energy) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="cp-mesh-orb-a absolute -top-28 right-[8%] w-[520px] h-[520px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, var(--theme-glow) 0%, transparent 70%)',
          }}
        />
        <div
          className="cp-mesh-orb-b absolute top-[34%] -left-32 w-[460px] h-[460px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, var(--theme-champagne) 0%, transparent 72%)',
          }}
        />
        <div
          className="cp-mesh-orb-c absolute -bottom-32 right-[22%] w-[440px] h-[440px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, var(--theme-glow) 0%, transparent 74%)',
          }}
        />
        <div className="cp-paper-grain absolute inset-0 opacity-75" />
      </div>
    </>
  );
}
