import { memo } from 'react';
import { motion, type MotionValue } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
import styles from './SneakerCard.module.scss';

interface SneakerCardProps {
  sneaker: Sneaker;
  index: number;
  /** Signed circular distance from the active item: 0 = featured, ±1 = neighbours. */
  offset: number;
  /** Horizontal spacing between items, as % of the card width. */
  spacing: number;
  reduceMotion: boolean;
  tiltX: MotionValue<number>;
  tiltY: MotionValue<number>;
  onSelect: (index: number) => void;
}

const SPRING = { type: 'spring', stiffness: 170, damping: 26, mass: 0.9 } as const;

function getPose(offset: number, spacing: number) {
  const abs = Math.abs(offset);
  const dir = Math.sign(offset);
  if (abs === 0) return { x: '0%', scale: 1, opacity: 1, rotateY: 0, zIndex: 3 };
  if (abs === 1)
    return { x: `${dir * spacing}%`, scale: 0.5, opacity: 0.4, rotateY: dir * -22, zIndex: 2 };
  return { x: `${dir * spacing * 1.7}%`, scale: 0.38, opacity: 0, rotateY: dir * -30, zIndex: 1 };
}

function SneakerCardBase({
  sneaker,
  index,
  offset,
  spacing,
  reduceMotion,
  tiltX,
  tiltY,
  onSelect,
}: SneakerCardProps) {
  const isActive = offset === 0;
  const isVisible = Math.abs(offset) <= 1;
  const pose = getPose(offset, spacing);
  const alt = sneaker.imageAlt ?? `${sneaker.brand} ${sneaker.model} — ${sneaker.colourway}`;

  return (
    <motion.button
      type="button"
      className={styles.card}
      data-active={isActive || undefined}
      initial={false}
      animate={{ x: pose.x, scale: pose.scale, opacity: pose.opacity, rotateY: pose.rotateY }}
      whileHover={isVisible && !reduceMotion ? (isActive ? { y: -6 } : { opacity: 0.7 }) : undefined}
      transition={reduceMotion ? { duration: 0.2 } : SPRING}
      style={{ zIndex: pose.zIndex, pointerEvents: isVisible ? 'auto' : 'none' }}
      onClick={() => onSelect(index)}
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible || undefined}
      aria-current={isActive ? 'true' : undefined}
      aria-label={isActive ? `${sneaker.brand} ${sneaker.model}, currently featured` : `Show ${sneaker.brand} ${sneaker.model}`}
    >
      <motion.div
        className={styles.tilt}
        style={isActive && !reduceMotion ? { rotateX: tiltX, rotateY: tiltY } : undefined}
      >
        <motion.div
          className={styles.float}
          animate={isActive && !reduceMotion ? { y: [0, -14, 0] } : { y: 0 }}
          transition={
            isActive && !reduceMotion
              ? { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.4 }
          }
        >
          <img
            src={`${import.meta.env.BASE_URL}${sneaker.image}`}
            alt={alt}
            width={600}
            height={304}
            draggable={false}
            loading={Math.abs(offset) <= 1 ? 'eager' : 'lazy'}
            decoding="async"
          />
        </motion.div>
      </motion.div>

      <motion.span
        className={styles.shadow}
        aria-hidden="true"
        animate={
          isActive && !reduceMotion
            ? { scaleX: [1, 0.84, 1], opacity: [0.55, 0.32, 0.55] }
            : { scaleX: 1, opacity: isActive ? 0.55 : 0.3 }
        }
        transition={
          isActive && !reduceMotion
            ? { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.4 }
        }
      />
    </motion.button>
  );
}

export const SneakerCard = memo(SneakerCardBase);
