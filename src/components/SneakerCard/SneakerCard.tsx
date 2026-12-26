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
  /** This pair is currently enlarged; leave its box empty on the wall. */
  isOpen: boolean;
  /** This pair is being dragged to a new spot. */
  isDragging: boolean;
  /** A dragged pair is over this box and would take its place on release. */
  isDropTarget: boolean;
  /** Touch screens have no hover, so the name sits under the box instead. */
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

/** Each box is set onto the wall as the shelf scrolls into view. */
const placeOnWall: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.92 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 200, damping: 22 } },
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
  canHover,
  onHover,
  onOpen,
  onDragStart,
  onDragMove,
  onDragEnd,
  onStep,
}: SneakerCardProps) {
  const tilt = usePointerTilt({ max: 10 });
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

  // whether or not the wall re-ordered, the box glides from where it was dropped into its spot
  const settle = () => {
    animate(x, 0, SETTLE);
    animate(y, 0, SETTLE);
  };

  return (
    <motion.li
      className={styles.item}
      variants={placeOnWall}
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
        whileDrag={{ scale: 1.06, zIndex: 10 }}
        onDragStart={() => onDragStart(sneaker.id)}
        onDrag={(_, info) => onDragMove(sneaker.id, viewportPoint(info))}
        onDragEnd={(_, info) => {
          onDragEnd(sneaker.id, viewportPoint(info));
          settle();
        }}
      >
        <AnimatePresence>
          {canHover && lifted && (
            <motion.div
              className={styles.tag}
              aria-hidden="true"
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97, transition: { duration: 0.14 } }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={styles.tagBrand}>{sneaker.brand}</span>
              <SplitText className={styles.tagName} text={sneaker.nickname} delay={0.05} stagger={0.022} />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          className={styles.box}
          data-shoe={sneaker.id}
          data-hovered={lifted || undefined}
          initial={false}
          animate={{ y: lifted ? -6 : 0, opacity: isDimmed ? 0.5 : 1 }}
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
          <span className={styles.pane} aria-hidden="true" />
          <span className={styles.handle} aria-hidden="true" />
          <span className={styles.floor} aria-hidden="true" />
          <motion.span
            className={styles.tilt}
            style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY, transformPerspective: 800 }}
            animate={{ scale: lifted ? 1.05 : 1 }}
            transition={SPRING}
          >
            {isOpen ? (
              <span className={styles.ghost} aria-hidden="true" />
            ) : (
              <motion.img
                layoutId={`shoe-${sneaker.id}`}
                src={sneaker.image}
                alt={alt}
                width={600}
                height={320}
                draggable={false}
                decoding="async"
                transition={{ type: 'spring', stiffness: 190, damping: 26 }}
              />
            )}
          </motion.span>
        </motion.button>

        <button
          type="button"
          className={styles.grip}
          data-grip={sneaker.id}
          aria-label={`Move ${sneaker.nickname}. Drag it, or use the arrow keys to change its spot`}
          onPointerDown={(e) => {
            // the grip is the only drag handle, so tapping a box still opens it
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
