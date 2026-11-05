import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LOOKS, type LookKey, type Sneaker } from '../../types/sneaker';
import styles from './SneakerDetail.module.scss';

interface SneakerDetailProps {
  sneakers: Sneaker[];
  openId: string;
  onClose: () => void;
  onNavigate: (id: string) => void;
}

const LOOK_LABEL: Record<LookKey, string> = { jeans: 'Jeans', trousers: 'Trousers', shorts: 'Shorts' };
const EASE = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, '0');

export function SneakerDetail({ sneakers, openId, onClose, onNavigate }: SneakerDetailProps) {
  const [look, setLook] = useState<LookKey>('jeans');
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const index = sneakers.findIndex((s) => s.id === openId);
  const sneaker = sneakers[index];
  const count = sneakers.length;
  const go = (dir: 1 | -1) => onNavigate(sneakers[(index + dir + count) % count].id);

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
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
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
  });

  if (!sneaker) return null;
  const alt = sneaker.imageAlt ?? `${sneaker.brand} ${sneaker.model} — ${sneaker.colourway}`;
  const lookSrc = sneaker.looks?.[look];

  return (
    <>
      <motion.div
        className={styles.backdrop}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.05 } }}
        transition={{ duration: 0.35 }}
      />

      <div
        ref={dialogRef}
        className={styles.layer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.button
          ref={closeRef}
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close and return to the shelf"
          initial={{ opacity: 0, rotate: -45 }}
          animate={{ opacity: 1, rotate: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <X size={20} strokeWidth={1.5} />
        </motion.button>

        <div className={styles.grid} onClick={(e) => e.target === e.currentTarget && onClose()}>
          {/* left: the pair itself, flown in from the shelf */}
          <section className={styles.stage}>
            <motion.img
              key={sneaker.id}
              layoutId={`shoe-${sneaker.id}`}
              className={styles.shoe}
              src={sneaker.image}
              alt={alt}
              width={600}
              height={304}
              draggable={false}
              transition={{ type: 'spring', stiffness: 190, damping: 26 }}
            />
            <motion.span
              className={styles.spot}
              aria-hidden="true"
              initial={{ opacity: 0, scaleX: 0.6 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={sneaker.id}
                className={styles.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: 0.15, ease: EASE } }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
              >
                <p className="eyebrow">
                  {pad(index + 1)} / {pad(count)} · {sneaker.brand}
                </p>
                <h2 id="detail-title">
                  <em>{sneaker.nickname}</em>
                  <span>{sneaker.model}</span>
                </h2>
              </motion.div>
            </AnimatePresence>

            <motion.div
              className={styles.pager}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
            >
              <button type="button" onClick={() => go(-1)} aria-label="Previous pair">
                <ChevronLeft size={18} strokeWidth={1.5} />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next pair">
                <ChevronRight size={18} strokeWidth={1.5} />
              </button>
            </motion.div>
          </section>

          {/* right: how the pair styles */}
          <motion.section
            className={styles.looks}
            aria-label="How it styles"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.55, delay: 0.12, ease: EASE } }}
            exit={{ opacity: 0, x: 16, transition: { duration: 0.18 } }}
          >
            <div className={styles.tabs} role="tablist" aria-label="Style with">
              {LOOKS.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  id={`look-tab-${key}`}
                  aria-selected={look === key}
                  aria-controls="look-panel"
                  className={styles.tab}
                  onClick={() => setLook(key)}
                >
                  {look === key && (
                    <motion.span layoutId="look-pill" className={styles.pill} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                  )}
                  <span className={styles.tabLabel}>{LOOK_LABEL[key]}</span>
                </button>
              ))}
            </div>

            <div className={styles.frame} id="look-panel" role="tabpanel" aria-labelledby={`look-tab-${look}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={`${sneaker.id}-${look}`}
                  className={styles.frameInner}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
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
