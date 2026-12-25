import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, type Variants } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
import { SneakerCard, type ShelfPoint } from '../SneakerCard/SneakerCard';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from './ShoeShelf.module.scss';

interface ShoeShelfProps {
  sneakers: Sneaker[];
  openId: string | null;
  onOpen: (id: string) => void;
  /** Move a pair into the spot another pair holds. */
  onMove: (id: string, toId: string) => void;
  /** Move a pair one spot earlier (-1) or later (1) with the keyboard. */
  onStep: (id: string, dir: 1 | -1) => void;
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** The spot (by the pair resting in it) closest to the pointer, or null if the pointer isn't near one. */
function spotAt(point: ShelfPoint, draggedId: string): string | null {
  let best: string | null = null;
  let bestDistance = Infinity;
  document.querySelectorAll<HTMLElement>('[data-shoe]').forEach((el) => {
    const id = el.dataset.shoe;
    if (!id || id === draggedId) return;
    const r = el.getBoundingClientRect();
    const distance = Math.hypot(point.x - (r.left + r.width / 2), point.y - (r.top + r.height / 2));
    // within roughly one pair's width of its centre, so a drag that wanders off the shelf changes nothing
    if (distance < r.width * 0.95 && distance < bestDistance) {
      best = id;
      bestDistance = distance;
    }
  });
  return best;
}

// a shelf slides into place, then its pairs are set down one by one
const shelfRow = (first: boolean): Variants => ({
  hidden: {},
  show: { transition: { delayChildren: first ? 0.55 : 0.05 } },
});
const plankIn: Variants = {
  hidden: { opacity: 0, x: -36, scaleX: 0.94 },
  show: { opacity: 1, x: 0, scaleX: 1, transition: { duration: 0.9, ease: EASE } },
};
const pairsIn: Variants = {
  hidden: {},
  show: { transition: { delayChildren: 0.25, staggerChildren: 0.08 } },
};

export function ShoeShelf({ sneakers, openId, onOpen, onMove, onStep }: ShoeShelfProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropId, setDropId] = useState<string | null>(null);
  // once the visitor has rearranged the shelf, pairs that land on another shelf are new elements
  // and must appear in place; the "set down" entrance only belongs to the first load
  const orderKey = sneakers.map((s) => s.id).join();
  const [seenKey, setSeenKey] = useState(orderKey);
  const [rearranged, setRearranged] = useState(false);
  if (orderKey !== seenKey) {
    setSeenKey(orderKey);
    setRearranged(true);
  }
  // after a keyboard move the pair may land on another shelf (a new element), so focus is put back on its grip
  const refocus = useRef<string | null>(null);
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const isNarrow = useMediaQuery('(max-width: 560px)');
  const isMedium = useMediaQuery('(max-width: 900px)');

  // one long shelf on desktop; a wall of shorter shelves on smaller screens
  const perRow = isNarrow ? 2 : isMedium ? 3 : 5;
  const rows = useMemo(() => chunk(sneakers, perRow), [sneakers, perRow]);

  // wall light and cursor chip follow the pointer through motion values (no re-renders)
  const lx = useMotionValue(0);
  const ly = useMotionValue(0);
  const slx = useSpring(lx, { stiffness: 70, damping: 20 });
  const sly = useSpring(ly, { stiffness: 70, damping: 20 });
  const lightOn = useSpring(0, { stiffness: 80, damping: 22 });
  const light = useMotionTemplate`radial-gradient(560px circle at ${slx}px ${sly}px, rgba(var(--glow), var(--glow-a)), rgba(var(--glow), 0) 62%)`;

  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const scx = useSpring(cx, { stiffness: 500, damping: 40, mass: 0.4 });
  const scy = useSpring(cy, { stiffness: 500, damping: 40, mass: 0.4 });

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    // the light is fixed to the viewport; the chip is placed within the wall
    lx.set(e.clientX);
    ly.set(e.clientY);
    const r = e.currentTarget.getBoundingClientRect();
    cx.set(e.clientX - r.left);
    cy.set(e.clientY - r.top);
    lightOn.set(1);
  };

  const showChip = canHover && hoveredId !== null && openId === null && dragId === null;

  // while a pair is being carried, the pairs it passes over don't lift or dim
  const hover = useCallback((id: string | null) => setHoveredId(dragId ? null : id), [dragId]);

  const handleDragStart = useCallback((id: string) => {
    setHoveredId(null);
    setDragId(id);
  }, []);

  const handleDragMove = useCallback((id: string, point: ShelfPoint) => {
    const next = spotAt(point, id);
    setDropId((prev) => (prev === next ? prev : next));
  }, []);

  const handleDragEnd = useCallback(
    (id: string, point: ShelfPoint) => {
      const target = spotAt(point, id);
      setDragId(null);
      setDropId(null);
      if (target) onMove(id, target);
    },
    [onMove],
  );

  const handleStep = useCallback(
    (id: string, dir: 1 | -1) => {
      refocus.current = id;
      onStep(id, dir);
    },
    [onStep],
  );

  useEffect(() => {
    const id = refocus.current;
    if (!id) return;
    refocus.current = null;
    document.querySelector<HTMLElement>(`[data-grip="${id}"]`)?.focus({ preventScroll: true });
  }, [sneakers]);

  return (
    <div
      className={styles.wall}
      data-touch={!canHover || undefined}
      style={{ '--cols': perRow } as CSSProperties}
      onPointerMove={canHover ? handleMove : undefined}
      onPointerLeave={() => lightOn.set(0)}
    >
      {canHover && <motion.div className={styles.light} style={{ background: light, opacity: lightOn }} aria-hidden="true" />}

      {rows.map((row, r) => (
        <motion.div
          key={`${perRow}-${r}`}
          className={styles.row}
          data-lifted={dragId !== null && row.some((s) => s.id === dragId) ? true : undefined}
          variants={shelfRow(r === 0)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.35 }}
        >
          <motion.ul className={styles.shoes} aria-label={`Shelf ${r + 1}`} variants={pairsIn}>
            {row.map((sneaker) => (
              <SneakerCard
                key={sneaker.id}
                sneaker={sneaker}
                isHovered={hoveredId === sneaker.id}
                isDimmed={hoveredId !== null && hoveredId !== sneaker.id}
                isOpen={openId === sneaker.id}
                isDragging={dragId === sneaker.id}
                isDropTarget={dropId === sneaker.id}
                skipEntrance={rearranged}
                canHover={canHover}
                onHover={hover}
                onOpen={onOpen}
                onDragStart={handleDragStart}
                onDragMove={handleDragMove}
                onDragEnd={handleDragEnd}
                onStep={handleStep}
              />
            ))}
          </motion.ul>
          <Plank grainOffset={r * 37} />
        </motion.div>
      ))}

      {canHover && (
        <motion.div
          className={styles.chip}
          style={{ x: scx, y: scy }}
          initial={false}
          animate={{ opacity: showChip ? 1 : 0, scale: showChip ? 1 : 0.6 }}
          transition={{ duration: 0.2, ease: EASE }}
          aria-hidden="true"
        >
          View
        </motion.div>
      )}
    </div>
  );
}

function Plank({ grainOffset }: { grainOffset: number }) {
  return (
    <motion.div
      className={styles.plank}
      aria-hidden="true"
      variants={plankIn}
      style={{ '--grain-x': `${grainOffset}%` } as CSSProperties}
    >
      <span className={styles.top} />
      <span className={styles.face} />
      <span className={styles.bracket} />
      <span className={styles.bracket} />
    </motion.div>
  );
}
