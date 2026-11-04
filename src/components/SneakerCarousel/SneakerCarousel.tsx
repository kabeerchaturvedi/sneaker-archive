import { useCallback, useEffect, useMemo, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Sneaker } from '../../types/sneaker';
import { SneakerCard, type ShelfGeometry } from '../SneakerCard/SneakerCard';
import { useElementWidth } from '../../hooks/useElementWidth';
import styles from './SneakerCarousel.module.scss';

interface SneakerCarouselProps {
  sneakers: Sneaker[];
  /** The pair that is turned to face the viewer (hovered, or else selected). */
  activeIndex: number;
  /** The pair the visitor last chose with a click, tap, key or swipe. */
  selectedIndex: number;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
}

const SWIPE_DISTANCE = 50;
const SWIPE_VELOCITY = 400;
/** Minimum time a hover must rest before the next pair may turn — stops flicker while the shelf reflows. */
const HOVER_DWELL_MS = 90;
const IMAGE_RATIO = 304 / 600;
const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Fits every pair on one shelf: the featured pair at full width, the rest as edge-on slivers. */
function shelfGeometry(containerW: number, count: number): ShelfGeometry {
  const compact = containerW < 640;
  const activeW = Math.round(compact ? clamp(containerW * 0.62, 200, 280) : clamp(containerW * 0.34, 300, 460));
  const gap = compact ? 2 : 6;
  const free = containerW - activeW - gap * (count - 1);
  const restW = Math.round(clamp(free / Math.max(1, count - 1), 14, activeW * 0.2));
  // turn each resting pair until its projected width roughly matches its slot
  const restAngle = clamp((Math.acos(clamp(restW / activeW, 0, 1)) * 180) / Math.PI, 70, 84);
  const height = Math.round(activeW * IMAGE_RATIO + 76);
  return { activeW, restW, restAngle, height };
}

export function SneakerCarousel({ sneakers, activeIndex, selectedIndex, onSelect, onHover }: SneakerCarouselProps) {
  const count = sneakers.length;
  const reduceMotion = useReducedMotion() ?? false;
  const stageRef = useRef<HTMLDivElement>(null);
  const stageW = useElementWidth(stageRef);
  const geometry = useMemo(() => shelfGeometry(stageW || 1200, count), [stageW, count]);

  const dragging = useRef(false);
  const lastSwitch = useRef(0);
  const hovered = useRef<number | null>(null);

  const step = useCallback(
    (dir: 1 | -1) => {
      hovered.current = null;
      onHover(null);
      onSelect((selectedIndex + dir + count) % count);
    },
    [selectedIndex, count, onSelect, onHover],
  );

  const select = useCallback(
    (index: number) => {
      if (dragging.current) return;
      onSelect(index);
    },
    [onSelect],
  );

  // ← / → anywhere on the page (unless typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  // Hover only reacts to real pointer movement, never to the shelf reflowing under a still cursor.
  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || dragging.current) return;
    const slot = (e.target as HTMLElement).closest<HTMLElement>('[data-index]');
    if (!slot) return;
    const index = Number(slot.dataset.index);
    if (index === hovered.current) return;
    const now = performance.now();
    if (now - lastSwitch.current < HOVER_DWELL_MS) return;
    lastSwitch.current = now;
    hovered.current = index;
    onHover(index);
  };

  const handlePointerLeave = () => {
    hovered.current = null;
    onHover(null);
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) step(1);
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) step(-1);
    requestAnimationFrame(() => {
      dragging.current = false;
    });
  };

  if (count === 0) return null;
  const current = sneakers[activeIndex];

  return (
    <div className={styles.carousel} role="region" aria-roledescription="carousel" aria-label="Sneaker collection">
      <div ref={stageRef} className={styles.stage}>
        <motion.div
          className={styles.shelf}
          style={{ height: geometry.height }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          dragMomentum={false}
          onDragStart={() => {
            dragging.current = true;
          }}
          onDragEnd={handleDragEnd}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {sneakers.map((sneaker, i) => (
            <SneakerCard
              key={sneaker.id}
              sneaker={sneaker}
              index={i}
              isActive={i === activeIndex}
              geometry={geometry}
              reduceMotion={reduceMotion}
              onSelect={select}
            />
          ))}
        </motion.div>

        {/* the display shelf: the sneaker equivalent of the garment rail */}
        <div className={styles.ledge} aria-hidden="true">
          <span className={styles.bracket} />
          <span className={styles.bracket} />
        </div>
      </div>

      <div className={styles.caption} aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={current.id}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <em>{current.nickname}</em> <span>{current.model}</span>
          </motion.p>
        </AnimatePresence>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.navButton} onClick={() => step(-1)} aria-label="Previous sneaker">
          <ChevronLeft size={18} strokeWidth={1.5} />
        </button>
        <p className={styles.counter}>
          <span className="visually-hidden">
            Pair {selectedIndex + 1} of {count}
          </span>
          <span aria-hidden="true">
            <strong>{pad(activeIndex + 1)}</strong>
            <span className={styles.divider} />
            {pad(count)}
          </span>
        </p>
        <button type="button" className={styles.navButton} onClick={() => step(1)} aria-label="Next sneaker">
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
