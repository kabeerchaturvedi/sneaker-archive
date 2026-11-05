import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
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

function SneakerCardBase({ sneaker, isHovered, isDimmed, isOpen, canHover, onHover, onOpen }: SneakerCardProps) {
  const alt = sneaker.imageAlt ?? `${sneaker.brand} ${sneaker.model} — ${sneaker.colourway}`;

  return (
    <li className={styles.item}>
      <AnimatePresence>
        {canHover && isHovered && !isOpen && (
          <motion.div
            className={styles.tag}
            aria-hidden="true"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <em>{sneaker.nickname}</em>
            <span>{sneaker.model}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className={styles.shoe}
        data-shoe={sneaker.id}
        initial={false}
        animate={{ y: isHovered && !isOpen ? -10 : 0, opacity: isDimmed ? 0.45 : 1 }}
        transition={SPRING}
        onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(sneaker.id)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
        onFocus={() => onHover(sneaker.id)}
        onBlur={() => onHover(null)}
        onClick={() => onOpen(sneaker.id)}
        aria-label={`${sneaker.nickname}, ${sneaker.brand} ${sneaker.model}. See how it styles`}
        aria-haspopup="dialog"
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
          />
        )}
        <motion.span
          className={styles.shadow}
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: isHovered ? 0.82 : 1, opacity: isOpen ? 0 : isHovered ? 0.32 : 0.6 }}
          transition={SPRING}
        />
      </motion.button>

      {!canHover && (
        <p className={styles.edgeLabel} aria-hidden="true">
          {sneaker.nickname}
        </p>
      )}
    </li>
  );
}

export const SneakerCard = memo(SneakerCardBase);
