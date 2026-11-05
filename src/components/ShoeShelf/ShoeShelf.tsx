import { useMemo, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, type Variants } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
import { SneakerCard } from '../SneakerCard/SneakerCard';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from './ShoeShelf.module.scss';

interface ShoeShelfProps {
  sneakers: Sneaker[];
  openId: string | null;
  onOpen: (id: string) => void;
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

const EASE = [0.22, 1, 0.36, 1] as const;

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

export function ShoeShelf({ sneakers, openId, onOpen }: ShoeShelfProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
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
  const light = useMotionTemplate`radial-gradient(560px circle at ${slx}px ${sly}px, rgba(255, 252, 245, 0.95), rgba(255, 252, 245, 0) 62%)`;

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

  const showChip = canHover && hoveredId !== null && openId === null;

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
                canHover={canHover}
                onHover={setHoveredId}
                onOpen={onOpen}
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
