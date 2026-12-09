import type { RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

export const MOTION_DUR = {
  quick: 0.16,
  base: 0.28,
  scene: 0.9,
} as const;

/**
 * GSAP entrance helper (docs/25-MOTION-SPEC.md, ADR-012).
 * - Automatically uses useGSAP scope for guaranteed cleanup on unmount (QA-W16).
 * - Respects both in-app reducedMotion setting and OS prefers-reduced-motion.
 */
export function useGsapEntrance(
  scopeRef: RefObject<HTMLElement | null>,
  reducedMotion: boolean,
  deps: readonly unknown[] = [],
  selector = '[data-motion="enter"]',
) {
  useGSAP(
    () => {
      const el = scopeRef.current;
      if (!el) return;
      const targets = el.querySelectorAll(selector);
      if (targets.length === 0) return;

      if (reducedMotion) {
        gsap.set(targets, { opacity: 1, y: 0, clearProps: 'transform' });
        return;
      }

      gsap.fromTo(
        targets,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION_DUR.base,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
    },
    { scope: scopeRef, dependencies: [reducedMotion, ...deps] },
  );
}
