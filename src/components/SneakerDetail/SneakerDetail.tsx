import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useReducedMotion,
  useTransform,
  type PanInfo,
  type Variants,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LOOKS, type LookKey, type Sneaker } from '../../types/sneaker';
import { SplitText } from '../SplitText/SplitText';
import { Magnetic } from '../Magnetic/Magnetic';
import { RollingNumber } from '../RollingNumber/RollingNumber';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import styles from './SneakerDetail.module.scss';

export interface Point {
  x: number;
  y: number;
}

interface SneakerDetailProps {
  sneakers: Sneaker[];
  openId: string;
  /** The pair on view is linked to its shelf spot, so it flies there on open and close. */
  linked: boolean;
  /** 1 = moved to the next pair, -1 = previous, 0 = opening or closing. */
  direction: 1 | -1 | 0;
  /** Where the background reveal grows from and folds back into. */
  origin: Point;
  onClose: () => void;
  onNavigate: (dir: 1 | -1) => void;
}

const LOOK_LABEL: Record<LookKey, string> = { jeans: 'Jeans', trousers: 'Trousers', shorts: 'Shorts' };
const EASE = [0.22, 1, 0.36, 1] as const;
const CURTAIN = [0.76, 0, 0.24, 1] as const;
const FLOAT_S = 5.2;
const SWIPE = 60;
const pad = (n: number) => String(n).padStart(2, '0');

// outgoing pair turns away and leaves sideways; incoming turns in from the other side
const slide: Variants = {
  enter: (d: number) => ({ x: d >= 0 ? '42%' : '-42%', opacity: 0, rotateY: d >= 0 ? -28 : 28, scale: 0.84 }),
  center: { x: '0%', opacity: 1, rotateY: 0, scale: 1, transition: { type: 'spring', stiffness: 120, damping: 20 } },
  exit: (d: number) =>
    d === 0
      ? // closing: the shelf copy carries the flight home, so this copy just steps aside
        { opacity: 0, transition: { duration: 0.12 } }
      : {
          x: d > 0 ? '-42%' : '42%',
          opacity: 0,
          rotateY: d > 0 ? 28 : -28,
          scale: 0.84,
          transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
        },
};

// the oversized name behind the pair drifts the same way, slower
const watermark: Variants = {
  enter: (d: number) => ({ x: d >= 0 ? '18%' : '-18%', opacity: 0 }),
  center: { x: '0%', opacity: 1, transition: { duration: 1.1, ease: EASE } },
  exit: (d: number) => ({ x: d >= 0 ? '-18%' : '18%', opacity: 0, transition: { duration: 0.6, ease: EASE } }),
};

// each look wipes in over the previous one like a print being laid down
const wipe: Variants = {
  enter: (d: number) => ({ clipPath: d >= 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)', scale: 1.08, zIndex: 2 }),
  center: {
    clipPath: 'inset(0% 0% 0% 0%)',
    scale: 1,
    zIndex: 2,
    transition: { clipPath: { duration: 0.8, ease: CURTAIN }, scale: { duration: 1.1, ease: EASE } },
  },
  exit: { zIndex: 1, opacity: 0, transition: { zIndex: { duration: 0 }, opacity: { delay: 0.75, duration: 0.2 } } },
};
const fade: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

export function SneakerDetail({ sneakers, openId, linked, direction, origin, onClose, onNavigate }: SneakerDetailProps) {
  const reduce = useReducedMotion() ?? false;
  const [look, setLook] = useState<LookKey>('jeans');
  /** Which side the next look wipes in from. */
  const [frameDir, setFrameDir] = useState<1 | -1>(1);
  /** Info arrives in sequence on open; after the first move, changes are quicker. */
  const [hasMoved, setHasMoved] = useState(false);
  const [shownId, setShownId] = useState(openId);
  if (openId !== shownId) {
    // React's pattern for responding to a prop change during render
    setShownId(openId);
    setHasMoved(true);
    setFrameDir(direction === -1 ? -1 : 1);
  }
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tilt = usePointerTilt({ max: 9 });

  const index = sneakers.findIndex((s) => s.id === openId);
  const sneaker = sneakers[index];
  const count = sneakers.length;

  const t0 = hasMoved ? 0.12 : 0.45;

  const chooseLook = (key: LookKey) => {
    if (key === look) return;
    setFrameDir(LOOKS.indexOf(key) > LOOKS.indexOf(look) ? 1 : -1);
    setLook(key);
  };

  // lock page scroll and move focus into the dialog while it is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Esc closes, ← / → move between pairs, Tab stays inside the dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onNavigate(1);
      else if (e.key === 'ArrowLeft') onNavigate(-1);
      else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])');
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onNavigate]);

  // spotlight follows the pointer; the floor shadow slides away from the light
  const lightX = useTransform(tilt.px, (v) => v * 100);
  const lightY = useTransform(tilt.py, (v) => v * 100);
  const spotlight = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255, 253, 248, 1) 0%, rgba(255, 253, 248, 0.55) 22%, rgba(255, 253, 248, 0) 56%)`;
  const shadowX = useTransform(tilt.px, [0, 1], [34, -34]);

  if (!sneaker) return null;
  const alt = sneaker.imageAlt ?? `${sneaker.brand} ${sneaker.model} — ${sneaker.colourway}`;
  const lookSrc = sneaker.looks?.[look];

  // background reveal: a circle that grows from the pair's shelf spot to cover the screen
  const radius = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y)) + 40;
  const circle = (r: number) => `circle(${r}px at ${origin.x}px ${origin.y}px)`;

  const handlePanEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) < SWIPE || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
    onNavigate(info.offset.x < 0 ? 1 : -1);
  };

  const floating = !reduce;

  return (
    <>
      <motion.div
        className={styles.backdrop}
        initial={reduce ? { opacity: 0 } : { clipPath: circle(0) }}
        animate={reduce ? { opacity: 1 } : { clipPath: circle(radius) }}
        exit={
          reduce
            ? { opacity: 0, transition: { duration: 0.25 } }
            : { clipPath: circle(0), transition: { duration: 0.65, ease: CURTAIN, delay: 0.05 } }
        }
        transition={{ duration: 0.85, ease: CURTAIN }}
      />

      <div
        ref={dialogRef}
        className={styles.layer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className={styles.closeWrap}
          initial={{ opacity: 0, scale: 0.6, rotate: -90 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, transition: { duration: 0.6, delay: 0.3, ease: EASE } }}
          exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
        >
          <Magnetic strength={0.4}>
            <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close and return to the shelf">
              <X size={20} strokeWidth={1.5} />
            </button>
          </Magnetic>
        </motion.div>

        <div className={styles.grid} onClick={(e) => e.target === e.currentTarget && onClose()}>
          {/* ---------- left: the pair, flown in from the shelf ---------- */}
          <motion.section
            className={styles.stage}
            onPointerMove={tilt.handlers.onPointerMove}
            onPointerLeave={tilt.handlers.onPointerLeave}
            onPanEnd={handlePanEnd}
            aria-label="Pair on view"
          >
            <motion.div
              className={styles.spotlight}
              style={{ background: spotlight }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 1.2, delay: 0.3 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              aria-hidden="true"
            />

            <motion.div
              className={styles.watermarkWrap}
              aria-hidden="true"
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <AnimatePresence initial={!reduce} custom={direction} mode="popLayout">
                <motion.span
                  key={sneaker.id}
                  className={styles.watermark}
                  custom={direction}
                  variants={reduce ? fade : watermark}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {sneaker.nickname}
                </motion.span>
              </AnimatePresence>
            </motion.div>

            <div className={styles.product}>
              <AnimatePresence initial={false} custom={direction} mode="popLayout" propagate>
                <motion.div
                  key={sneaker.id}
                  className={styles.slide}
                  custom={direction}
                  variants={reduce ? fade : slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {/* shared element: only linked while opening or closing */}
                  <motion.div
                    className={styles.flight}
                    layoutId={linked ? `shoe-${sneaker.id}` : undefined}
                    transition={{ type: 'spring', stiffness: 190, damping: 26 }}
                  >
                    <motion.div
                      className={styles.tilt}
                      style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY, transformPerspective: 1100 }}
                    >
                      <motion.img
                        className={styles.shoe}
                        src={sneaker.image}
                        alt={alt}
                        width={600}
                        height={304}
                        draggable={false}
                        animate={floating ? { y: [0, -16, 0], rotate: [-1.2, 0.8, -1.2] } : { y: 0, rotate: 0 }}
                        transition={floating ? { duration: FLOAT_S, repeat: Infinity, ease: 'easeInOut' } : { duration: 0 }}
                      />
                    </motion.div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* the shadow breathes on its own, shrinking as the pair rises */}
              <motion.span className={styles.floorShadow} style={{ x: shadowX }} aria-hidden="true">
                <motion.span
                  className={styles.floorShadowInner}
                  initial={{ opacity: 0, scaleX: 0.4 }}
                  animate={
                    floating
                      ? { opacity: [0.9, 0.5, 0.9], scaleX: [1, 0.8, 1] }
                      : { opacity: 0.8, scaleX: 1 }
                  }
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={floating ? { duration: FLOAT_S, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
                />
              </motion.span>
            </div>

            <motion.div className={styles.title} exit={{ opacity: 0, y: 8, transition: { duration: 0.18 } }}>
              <p className={`eyebrow ${styles.meta}`}>
                <motion.span
                  className={styles.counter}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: t0, duration: 0.4 } }}
                >
                  <RollingNumber value={index + 1} />
                  <span className={styles.of}>/ {pad(count)}</span>
                  <span className="visually-hidden">
                    Pair {index + 1} of {count}
                  </span>
                </motion.span>
                <span className={styles.metaRule} aria-hidden="true" />
                <AnimatePresence mode="wait" initial>
                  <SplitText key={`brand-${sneaker.id}`} text={sneaker.brand} by="word" delay={t0 + 0.05} />
                </AnimatePresence>
              </p>
              <h2 id="detail-title">
                <AnimatePresence mode="wait" initial>
                  <SplitText key={`nick-${sneaker.id}`} className={styles.nick} text={sneaker.nickname} delay={t0 + 0.1} stagger={0.035} />
                </AnimatePresence>
                <AnimatePresence mode="wait" initial>
                  <SplitText key={`model-${sneaker.id}`} className={styles.model} text={sneaker.model} by="word" delay={t0 + 0.3} />
                </AnimatePresence>
              </h2>
              {(sneaker.styleCode || sneaker.released || sneaker.year) && (
                <motion.dl
                  key={`specs-${sneaker.id}`}
                  className={styles.specs}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: t0 + 0.5, duration: 0.5, ease: EASE } }}
                >
                  {sneaker.styleCode && (
                    <div>
                      <dt>Style code</dt>
                      <dd>{sneaker.styleCode}</dd>
                    </div>
                  )}
                  {(sneaker.released || sneaker.year) && (
                    <div>
                      <dt>Released</dt>
                      <dd>{sneaker.released ?? sneaker.year}</dd>
                    </div>
                  )}
                </motion.dl>
              )}
            </motion.div>

            <motion.div
              className={styles.pager}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.75, duration: 0.5, ease: EASE } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
            >
              <Magnetic>
                <button type="button" onClick={() => onNavigate(-1)} aria-label="Previous pair">
                  <ChevronLeft size={18} strokeWidth={1.5} />
                </button>
              </Magnetic>
              <Magnetic>
                <button type="button" onClick={() => onNavigate(1)} aria-label="Next pair">
                  <ChevronRight size={18} strokeWidth={1.5} />
                </button>
              </Magnetic>
            </motion.div>
          </motion.section>

          {/* ---------- right: how the pair styles ---------- */}
          <motion.section
            className={styles.looks}
            aria-label="How it styles"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.8, delay: 0.35, ease: EASE } }}
            exit={{ opacity: 0, x: 24, transition: { duration: 0.2 } }}
          >
            <motion.div
              className={styles.tabs}
              role="tablist"
              aria-label="Style with"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { delayChildren: 0.55, staggerChildren: 0.07 } } }}
            >
              {LOOKS.map((key) => (
                <motion.button
                  key={key}
                  type="button"
                  role="tab"
                  id={`look-tab-${key}`}
                  aria-selected={look === key}
                  aria-controls="look-panel"
                  className={styles.tab}
                  onClick={() => chooseLook(key)}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
                  }}
                >
                  {look === key && (
                    <motion.span layoutId="look-pill" className={styles.pill} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                  )}
                  <span className={styles.tabLabel}>{LOOK_LABEL[key]}</span>
                </motion.button>
              ))}
            </motion.div>

            <div className={styles.frame} id="look-panel" role="tabpanel" aria-labelledby={`look-tab-${look}`}>
              <AnimatePresence initial={false} custom={frameDir}>
                <motion.div
                  key={`${sneaker.id}-${look}`}
                  className={styles.frameInner}
                  custom={frameDir}
                  variants={reduce ? fade : wipe}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {lookSrc ? (
                    <img src={lookSrc} alt={`${sneaker.nickname} styled with ${LOOK_LABEL[look].toLowerCase()}`} />
                  ) : (
                    <LookPlaceholder sneaker={sneaker} look={look} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.section>
        </div>
      </div>
    </>
  );
}

function LookPlaceholder({ sneaker, look }: { sneaker: Sneaker; look: LookKey }) {
  return (
    <div className={styles.placeholder}>
      <p className={styles.placeholderLabel}>
        <em>{sneaker.nickname}</em> with {LOOK_LABEL[look].toLowerCase()}
      </p>
      <p className={styles.placeholderHint}>Styled photo coming soon</p>
      <img className={styles.placeholderShoe} src={sneaker.image} alt="" aria-hidden="true" />
    </div>
  );
}
