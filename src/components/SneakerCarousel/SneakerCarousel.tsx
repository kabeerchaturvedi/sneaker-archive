import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Sneaker } from '../../types/sneaker';
import { SneakerCard } from '../SneakerCard/SneakerCard';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from './SneakerCarousel.module.scss';

interface SneakerCarouselProps {
  sneakers: Sneaker[];
  activeIndex: number;
  onChange: (index: number) => void;
}

const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 450;
const pad = (n: number) => String(n).padStart(2, '0');

/** Signed shortest distance from `active` to `i` on a loop of `n` items. */
function circularOffset(i: number, active: number, n: number) {
  let d = i - active;
  if (d > n / 2) d -= n;
  if (d < -n / 2) d += n;
  return d;
}

export function SneakerCarousel({ sneakers, activeIndex, onChange }: SneakerCarouselProps) {
  const count = sneakers.length;
  const reduceMotion = useReducedMotion() ?? false;
  const isCompact = useMediaQuery('(max-width: 640px)');
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const spacing = isCompact ? 96 : 80;

  const dragging = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);

  // subtle pointer tilt on the featured pair (desktop only)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const tiltX = useSpring(rawX, { stiffness: 120, damping: 18 });
  const tiltY = useSpring(rawY, { stiffness: 120, damping: 18 });

  const go = useCallback(
    (dir: 1 | -1) => onChange((activeIndex + dir + count) % count),
    [activeIndex, count, onChange],
  );

  const select = useCallback(
    (index: number) => {
      if (dragging.current) return;
      onChange(index);
    },
    [onChange],
  );

  // keyboard: ← / → anywhere on the page (unless typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) go(1);
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) go(-1);
    // let the click that ends a drag be ignored
    requestAnimationFrame(() => {
      dragging.current = false;
    });
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion || !finePointer || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rawY.set(px * 10);
    rawX.set(py * -6);
  };

  const resetTilt = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (count === 0) return null;
  const current = sneakers[activeIndex];

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-roledescription="carousel"
      aria-label="Sneaker collection"
    >
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
      >
        <motion.div
          className={styles.track}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.16}
          dragMomentum={false}
          onDragStart={() => {
            dragging.current = true;
          }}
          onDragEnd={handleDragEnd}
        >
          {sneakers.map((sneaker, i) => (
            <SneakerCard
              key={sneaker.id}
              sneaker={sneaker}
              index={i}
              offset={circularOffset(i, activeIndex, count)}
              spacing={spacing}
              reduceMotion={reduceMotion}
              tiltX={tiltX}
              tiltY={tiltY}
              onSelect={select}
            />
          ))}
        </motion.div>

        {/* the display shelf — the sneaker equivalent of the garment rail */}
        <div className={styles.shelf} aria-hidden="true">
          <span className={styles.bracket} />
          <span className={styles.bracket} />
        </div>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => go(-1)}
          aria-label="Previous sneaker"
        >
          <ChevronLeft size={18} strokeWidth={1.5} />
        </button>

        <p className={styles.counter} aria-live="polite">
          <span className="visually-hidden">
            Showing {current.brand} {current.model}, {activeIndex + 1} of {count}
          </span>
          <span aria-hidden="true">
            <strong>{pad(activeIndex + 1)}</strong>
            <span className={styles.divider} />
            {pad(count)}
          </span>
        </p>

        <button
          type="button"
          className={styles.navButton}
          onClick={() => go(1)}
          aria-label="Next sneaker"
        >
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
