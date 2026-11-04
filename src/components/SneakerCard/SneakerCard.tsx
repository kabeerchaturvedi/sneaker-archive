import { memo } from 'react';
import { motion } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
import styles from './SneakerCard.module.scss';

export interface ShelfGeometry {
  /** Width of a pair when it is turned to face the viewer. */
  activeW: number;
  /** Width of a pair's slot when it is turned edge-on. */
  restW: number;
  /** How far a resting pair is turned away, in degrees. */
  restAngle: number;
  /** Height of the shelf area. */
  height: number;
}

interface SneakerCardProps {
  sneaker: Sneaker;
  index: number;
  isActive: boolean;
  geometry: ShelfGeometry;
  reduceMotion: boolean;
  onSelect: (index: number) => void;
}

const SPRING = { type: 'spring', stiffness: 210, damping: 27, mass: 0.85 } as const;
const QUICK = { duration: 0.2 } as const;

const LIT = 'brightness(1) drop-shadow(0px 18px 18px rgba(32,32,32,0.16))';
const SHADED = 'brightness(0.78) drop-shadow(0px 6px 6px rgba(32,32,32,0.08))';

function SneakerCardBase({ sneaker, index, isActive, geometry, reduceMotion, onSelect }: SneakerCardProps) {
  const { activeW, restW, restAngle, height } = geometry;
  const alt = sneaker.imageAlt ?? `${sneaker.brand} ${sneaker.model} — ${sneaker.colourway}`;
  const transition = reduceMotion ? QUICK : SPRING;

  return (
    <motion.button
      type="button"
      className={styles.slot}
      data-index={index}
      data-active={isActive || undefined}
      initial={false}
      animate={{ width: isActive ? activeW : restW }}
      transition={transition}
      style={{ height, zIndex: isActive ? 2 : 1 }}
      onClick={() => onSelect(index)}
      onFocus={() => onSelect(index)}
      aria-current={isActive ? 'true' : undefined}
      aria-label={`${sneaker.brand} ${sneaker.model}${isActive ? ', featured' : ''}`}
    >
      {/* the turn: edge-on at rest, facing the viewer when active */}
      <motion.div
        className={styles.turn}
        style={{ width: activeW, marginLeft: -activeW / 2 }}
        initial={false}
        animate={{
          rotateY: isActive ? 0 : -restAngle,
          scale: isActive ? 1 : 0.88,
          y: isActive ? -12 : 0,
        }}
        transition={transition}
      >
        <motion.div
          className={styles.float}
          animate={isActive && !reduceMotion ? { y: [0, -6, 0] } : { y: 0 }}
          transition={
            isActive && !reduceMotion ? { duration: 4.6, repeat: Infinity, ease: 'easeInOut' } : QUICK
          }
        >
          <motion.img
            src={sneaker.image}
            alt={alt}
            width={600}
            height={304}
            draggable={false}
            decoding="async"
            initial={false}
            animate={{ filter: isActive ? LIT : SHADED }}
            transition={reduceMotion ? QUICK : { duration: 0.45 }}
          />
        </motion.div>
      </motion.div>

      <motion.span
        className={styles.shadow}
        aria-hidden="true"
        initial={false}
        animate={{ width: isActive ? activeW * 0.78 : restW * 1.15, opacity: isActive ? 0.55 : 0.32 }}
        transition={transition}
      />
    </motion.button>
  );
}

export const SneakerCard = memo(SneakerCardBase);
