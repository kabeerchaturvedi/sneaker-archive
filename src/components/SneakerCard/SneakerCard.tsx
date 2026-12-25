import { memo, type KeyboardEvent, type MouseEvent } from 'react';
import { AnimatePresence, animate, motion, useDragControls, useMotionValue, type PanInfo, type Variants } from 'framer-motion';
import { GripVertical } from 'lucide-react';
import type { Sneaker } from '../../types/sneaker';
import { SplitText } from '../SplitText/SplitText';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import styles from './SneakerCard.module.scss';

export interface ShelfPoint {
  x: number;
  y: number;
}

interface SneakerCardProps {
  sneaker: Sneaker;
  /** Pointer or keyboard focus is on this pair. */
  isHovered: boolean;
  /** Another pair is hovered, so this one steps back. */
  isDimmed: boolean;
  /** This pair is currently enlarged; leave its spot empty on the shelf. */
  isOpen: boolean;
  /** This pair is being dragged to a new spot. */
  isDragging: boolean;
  /** A dragged pair is over this spot and would take it on release. */
  isDropTarget: boolean;
  /** The shelf has been rearranged since it loaded, so this pair appears in place instead of being set down. */
  skipEntrance: boolean;
  /** Touch screens have no hover, so the name sits on the shelf edge instead. */
  canHover: boolean;
  onHover: (id: string | null) => void;
  onOpen: (id: string) => void;
  onDragStart: (id: string) => void;
  /** Viewport coordinates of the pointer while dragging. */
  onDragMove: (id: string, point: ShelfPoint) => void;
  onDragEnd: (id: string, point: ShelfPoint) => void;
  /** Keyboard rearranging: one spot earlier (-1) or later (1). */
  onStep: (id: string, dir: 1 | -1) => void;
}

const SPRING = { type: 'spring', stiffness: 230, damping: 26 } as const;
const SETTLE = { type: 'spring', stiffness: 260, damping: 28 } as const;

/** Each pair is set down on the shelf when the shelf scrolls into view. */
const placeOnShelf: Variants = {
  hidden: { opacity: 0, y: -46, rotate: -2 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 230, damping: 21 } },
};

/** The pointer's position in the viewport; framer reports it in page coordinates. */
const viewportPoint = (info: PanInfo): ShelfPoint => ({ x: info.point.x - window.scrollX, y: info.point.y - window.scrollY });

function SneakerCardBase({
  sneaker,
  isHovered,
  isDimmed,
  isOpen,
  isDragging,
  isDropTarget,
  skipEntrance,
  canHover,
  onHover,
  onOpen,
  onDragStart,
  onDragMove,
  onDragEnd,
  onStep,
}: SneakerCardProps) {
  const tilt = usePointerTilt({ max: 12 });
  const dragControls = useDragControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const alt = sneaker.imageAlt ?? `${sneaker.brand} ${sneaker.model} — ${sneaker.colourway}`;
  const lifted = isHovered && !isOpen && !isDragging;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    tilt.handlers.onPointerLeave();
    e.currentTarget.blur();
    onOpen(sneaker.id);
  };

  const handleGripKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const dir = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0;
    if (dir === 0) return;
    e.preventDefault();
    onStep(sneaker.id, dir);
  };

  // whether or not the shelf re-ordered, the pair glides from where it was dropped into its spot
  const settle = () => {
    animate(x, 0, SETTLE);
    animate(y, 0, SETTLE);
  };

  return (
    <motion.li
      className={styles.item}
      variants={placeOnShelf}
      initial={skipEntrance ? false : undefined}
      layout="position"
      data-touch={!canHover || undefined}
      data-dragging={isDragging || undefined}
      data-drop={isDropTarget || undefined}
    >
      <motion.div
        className={styles.lift}
        style={{ x, y }}
        drag
        dragControls={dragControls}
        dragListener={false}
        dragMomentum={false}
        dragElastic={0}
        whileDrag={{ scale: 1.05 }}
        onDragStart={() => onDragStart(sneaker.id)}
        onDrag={(_, info) => onDragMove(sneaker.id, viewportPoint(info))}
        onDragEnd={(_, info) => {
          onDragEnd(sneaker.id, viewportPoint(info));
          settle();
        }}
      >
        <span className={styles.dropMark} aria-hidden="true" />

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
              <span className={styles.tagBrand}>{sneaker.brand}</span>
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

        <button
          type="button"
          className={styles.grip}
          data-grip={sneaker.id}
          aria-label={`Move ${sneaker.nickname}. Drag it, or use the arrow keys to change its spot`}
          onPointerDown={(e) => {
            // the grip is the only drag handle, so tapping a pair still opens it
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            dragControls.start(e);
          }}
          onKeyDown={handleGripKey}
        >
          <GripVertical size={14} strokeWidth={2} aria-hidden="true" />
        </button>

        {!canHover && (
          <p className={styles.edgeLabel} aria-hidden="true">
            {sneaker.nickname}
          </p>
        )}
      </motion.div>
    </motion.li>
  );
}

export const SneakerCard = memo(SneakerCardBase);
