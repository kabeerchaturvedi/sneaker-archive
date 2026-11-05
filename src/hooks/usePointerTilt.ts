import { useMemo, type PointerEvent as ReactPointerEvent } from 'react';
import { useMotionValue, useReducedMotion, useSpring, type MotionValue } from 'framer-motion';
import { useMediaQuery } from './useMediaQuery';

interface TiltOptions {
  /** Maximum rotation in degrees at the element's edge. */
  max?: number;
}

export interface PointerTilt {
  /** False on touch screens and with reduced motion: the element stays still. */
  enabled: boolean;
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
  /** Smoothed pointer position inside the element, 0–1 on each axis (0.5 = centre). */
  px: MotionValue<number>;
  py: MotionValue<number>;
  handlers: {
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerLeave: () => void;
  };
}

const TILT_SPRING = { stiffness: 140, damping: 18, mass: 0.6 };
const LIGHT_SPRING = { stiffness: 60, damping: 20 };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Pointer-driven 3D tilt. Everything lives in motion values, so moving the
 * mouse never re-renders React.
 */
export function usePointerTilt({ max = 8 }: TiltOptions = {}): PointerTilt {
  const reduce = useReducedMotion() ?? false;
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const enabled = finePointer && !reduce;

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(rx, TILT_SPRING);
  const rotateY = useSpring(ry, TILT_SPRING);
  const px = useSpring(x, LIGHT_SPRING);
  const py = useSpring(y, LIGHT_SPRING);

  const handlers = useMemo(
    () => ({
      onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
        if (!enabled || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        const nx = clamp01((e.clientX - r.left) / r.width);
        const ny = clamp01((e.clientY - r.top) / r.height);
        ry.set((nx - 0.5) * 2 * max);
        rx.set(-(ny - 0.5) * 2 * max * 0.6);
        x.set(nx);
        y.set(ny);
      },
      onPointerLeave: () => {
        rx.set(0);
        ry.set(0);
        x.set(0.5);
        y.set(0.5);
      },
    }),
    [enabled, max, rx, ry, x, y],
  );

  return { enabled, rotateX, rotateY, px, py, handlers };
}
