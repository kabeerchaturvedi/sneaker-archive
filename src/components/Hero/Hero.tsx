import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
import { ShoeShelf } from '../ShoeShelf/ShoeShelf';
import { SneakerDetail } from '../SneakerDetail/SneakerDetail';
import styles from './Hero.module.scss';

interface HeroProps {
  sneakers: Sneaker[];
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ sneakers }: HeroProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduce = useReducedMotion();
  // the pair that opened the dialog gets focus back when it closes
  const returnTo = useRef<string | null>(null);

  const open = useCallback((id: string) => {
    returnTo.current = id;
    setOpenId(id);
  }, []);

  const close = useCallback(() => setOpenId(null), []);

  const restoreFocus = () => {
    const id = returnTo.current;
    if (id) document.querySelector<HTMLElement>(`[data-shoe="${id}"]`)?.focus({ preventScroll: true });
  };

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  if (sneakers.length === 0) return null;

  return (
    <section className={styles.hero} id="collection" aria-labelledby="hero-title">
      <div className={styles.heading}>
        <motion.p className="eyebrow" {...rise(0.05)}>
          A personal collection of iconic footwear
        </motion.p>
        <motion.h1 id="hero-title" className={styles.title} {...rise(0.15)}>
          The Art <em>of</em> Sneakers
        </motion.h1>
        <motion.p className={styles.hint} {...rise(0.25)}>
          <span className={styles.pointerHint}>Hover to meet a pair. Click to see how it styles.</span>
          <span className={styles.touchHint}>Tap a pair to see how it styles.</span>
        </motion.p>
      </div>

      <motion.div {...rise(0.35)}>
        <ShoeShelf sneakers={sneakers} openId={openId} onOpen={open} />
      </motion.div>

      <AnimatePresence onExitComplete={restoreFocus}>
        {openId && (
          <SneakerDetail
            key="detail"
            sneakers={sneakers}
            openId={openId}
            onClose={close}
            onNavigate={(id) => {
              returnTo.current = id;
              setOpenId(id);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
