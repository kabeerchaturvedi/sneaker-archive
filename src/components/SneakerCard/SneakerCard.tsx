import { memo, type MouseEvent } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
import { SplitText } from '../SplitText/SplitText';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import styles from './SneakerCard.module.scss';

interface SneakerCardProps {
  sneaker: Sneaker;
  /** Pointer or keyboard focus is on this pair. */
  isHovered: boolean;
  /** Another pair is hovered, so this one steps back. */
  isDimmed: boolean;
  /** This pair is currently enlarged; leave its spot empty on the shelf. */
  isOpen: boolean;
  /** Touch screens have no hover, so the name sits on the shelf edge instead. */
  canHover: boolean;
  onHover: (id: string | null) => void;
  onOpen: (id: string) => void;
}

const SPRING = { type: 'spring', stiffness: 260, damping: 24 } as const;

/** Each pair is set down on the shelf when the shelf scrolls into view. */
export const placeOnShelf: Variants = {
  hidden: { opacity: 0, y: -46, rotate: -2 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 230, damping: 21 } },
};

function SneakerCardBase({ sneaker, isHovered, isDimmed, isOpen, canHover, onHover, onOpen }: SneakerCardProps) {
  const tilt = usePointerTilt({ max: 12 });
  const alt = sneaker.imageAlt ?? `${sneaker.brand} ${sneaker.model} — ${sneaker.colourway}`;
  const lifted = isHovered && !isOpen;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    tilt.handlers.onPointerLeave();
    e.currentTarget.blur();
    onOpen(sneaker.id);
  };

  return (
    <motion.li className={styles.item} variants={placeOnShelf}>
      <AnimatePresence>
        {canHover && lifted && (
          <motion.div
            className={styles.tag}
            aria-hidden="true"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97, transition: { duration: 0.14 } }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <SplitText className={styles.tagName} text={sneaker.nickname} delay={0.06} stagger={0.022} />
            <SplitText className={styles.tagModel} text={sneaker.model} by="word" delay={0.14} stagger={0.04} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className={styles.shoe}
        data-shoe={sneaker.id}
        data-hovered={lifted || undefined}
        initial={false}
        animate={{ y: lifted ? -12 : 0, opacity: isDimmed ? 0.42 : 1, scale: isDimmed ? 0.97 : 1 }}
        transition={SPRING}
        onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(sneaker.id)}
        onPointerMove={tilt.handlers.onPointerMove}
        onPointerLeave={(e) => {
          tilt.handlers.onPointerLeave();
          if (e.pointerType === 'mouse') onHover(null);
        }}
        onFocus={() => onHover(sneaker.id)}
        onBlur={() => onHover(null)}
        onClick={handleClick}
        aria-label={`${sneaker.nickname}, ${sneaker.brand} ${sneaker.model}. See how it styles`}
        aria-haspopup="dialog"
      >
        <motion.span
          className={styles.tilt}
          style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY, transformPerspective: 700 }}
        >
          {isOpen ? (
            <span className={styles.ghost} aria-hidden="true" />
          ) : (
            <motion.img
              layoutId={`shoe-${sneaker.id}`}
              src={sneaker.image}
              alt={alt}
              width={600}
              height={304}
              draggable={false}
              decoding="async"
              transition={{ type: 'spring', stiffness: 190, damping: 26 }}
            />
          )}
        </motion.span>
        <motion.span
          className={styles.shadow}
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: lifted ? 0.8 : 1, opacity: isOpen ? 0 : lifted ? 0.3 : 0.6 }}
          transition={SPRING}
        />
      </motion.button>

      {!canHover && (
        <p className={styles.edgeLabel} aria-hidden="true">
          {sneaker.nickname}
        </p>
      )}
    </motion.li>
  );
}

export const SneakerCard = memo(SneakerCardBase);
