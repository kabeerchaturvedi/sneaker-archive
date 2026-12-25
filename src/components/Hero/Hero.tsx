import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Moon, Shuffle, Sun } from 'lucide-react';
import type { Sneaker } from '../../types/sneaker';
import { ShoeShelf } from '../ShoeShelf/ShoeShelf';
import { SneakerDetail, type Point } from '../SneakerDetail/SneakerDetail';
import { SplitText } from '../SplitText/SplitText';
import { useShelfOrder } from '../../hooks/useShelfOrder';
import { useLightMode } from '../../hooks/useLightMode';
import styles from './Hero.module.scss';

interface HeroProps {
  sneakers: Sneaker[];
}

const TITLE_DELAY = 0.2;
const CHAR = 0.03;

/** Centre of a pair's spot on the shelf, in viewport coordinates. */
function shelfSpot(id: string): Point {
  const r = document.querySelector<HTMLElement>(`[data-shoe="${id}"]`)?.getBoundingClientRect();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
}

const nextFrame = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

export function Hero({ sneakers: collection }: HeroProps) {
  const reduce = useReducedMotion();
  // the shelf shows the visitor's arrangement; the enlarged view steps through pairs in the same order
  const { ordered: sneakers, move, step, shuffle } = useShelfOrder(collection);
  const { mode: light, toggle: toggleLight } = useLightMode();
  const [announcement, setAnnouncement] = useState('');
  const announce = useCallback(
    (id: string, index: number) => {
      const s = collection.find((c) => c.id === id);
      if (s && index >= 0) setAnnouncement(`${s.nickname} moved to spot ${index + 1} of ${collection.length}`);
    },
    [collection],
  );
  const handleMove = useCallback((id: string, toId: string) => announce(id, move(id, toId)), [announce, move]);
  const handleStep = useCallback((id: string, dir: 1 | -1) => announce(id, step(id, dir)), [announce, step]);
  const handleShuffle = useCallback(() => {
    shuffle();
    setAnnouncement('Shelf shuffled');
  }, [shuffle]);

  const [openId, setOpenId] = useState<string | null>(null);
  /**
   * Whether the enlarged pair is linked to its shelf spot (shared-element flight).
   * On for opening and closing; off while moving between pairs so they slide instead of flying.
   */
  const [linked, setLinked] = useState(false);
  const [direction, setDirection] = useState<1 | -1 | 0>(0);
  const [origin, setOrigin] = useState<Point>({ x: 0, y: 0 });

  const openRef = useRef(openId);
  useLayoutEffect(() => {
    openRef.current = openId;
  }, [openId]);
  const busy = useRef(false);
  const returnTo = useRef<string | null>(null);

  const open = useCallback((id: string) => {
    returnTo.current = id;
    setOrigin(shelfSpot(id));
    setDirection(0);
    setLinked(true);
    setOpenId(id);
  }, []);

  const navigate = useCallback(
    (dir: 1 | -1) => {
      const current = openRef.current;
      if (!current || busy.current) return;
      busy.current = true;
      // 1. unlink the current pair so it slides out instead of flying back to the shelf
      flushSync(() => setLinked(false));
      // 2. on the next frame, bring in the neighbour
      nextFrame(() => {
        const i = sneakers.findIndex((s) => s.id === current);
        const next = sneakers[(i + dir + sneakers.length) % sneakers.length].id;
        returnTo.current = next;
        setDirection(dir);
        setOpenId(next);
        busy.current = false;
      });
    },
    [sneakers],
  );

  const close = useCallback(() => {
    const current = openRef.current;
    if (!current || busy.current) return;
    busy.current = true;
    // 1. relink the pair on view to its shelf spot and aim the backdrop there
    setOrigin(shelfSpot(current));
    setDirection(0);
    flushSync(() => setLinked(true));
    // 2. on the next frame, close: the pair flies home and the backdrop folds into its spot
    nextFrame(() => {
      setOpenId(null);
      busy.current = false;
    });
  }, []);

  const restoreFocus = () => {
    const id = returnTo.current;
    if (id) document.querySelector<HTMLElement>(`[data-shoe="${id}"]`)?.focus({ preventScroll: true });
  };

  // the heading drifts up and softens as the shelf scrolls into place
  const { scrollY } = useScroll();
  const headY = useTransform(scrollY, [0, 500], [0, -70]);
  const headFade = useTransform(scrollY, [0, 420], [1, 0.35]);

  if (sneakers.length === 0) return null;

  return (
    <section className={styles.hero} id="collection" aria-labelledby="hero-title">
      <motion.div className={styles.heading} style={reduce ? undefined : { y: headY, opacity: headFade }}>
        <p className="eyebrow">
          <SplitText text="A personal collection of iconic footwear" by="word" delay={0.05} stagger={0.05} />
        </p>
        <h1 id="hero-title" className={styles.title}>
          <SplitText text="The Art" delay={TITLE_DELAY} stagger={CHAR} />{' '}
          <em>
            <SplitText text="of" delay={TITLE_DELAY + 7 * CHAR} stagger={CHAR} />
          </em>{' '}
          <SplitText text="Sneakers" delay={TITLE_DELAY + 9 * CHAR} stagger={CHAR} />
        </h1>
        <motion.p
          className={styles.hint}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className={styles.pointerHint}>Click a pair to see how it styles. Drag the grip to give it a new spot.</span>
          <span className={styles.touchHint}>Tap a pair to see how it styles. Use the grip to rearrange.</span>
        </motion.p>
      </motion.div>

      <div className={styles.toolbar}>
        <button type="button" className={styles.shuffle} onClick={handleShuffle} disabled={sneakers.length < 2}>
          <Shuffle size={14} strokeWidth={2} aria-hidden="true" />
          Mix it up
        </button>
        <button type="button" className={styles.shuffle} onClick={toggleLight} aria-pressed={light === 'lamp'}>
          {light === 'lamp' ? <Moon size={14} strokeWidth={2} aria-hidden="true" /> : <Sun size={14} strokeWidth={2} aria-hidden="true" />}
          {light === 'lamp' ? 'Lamp light' : 'Daylight'}
        </button>
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>

      <ShoeShelf sneakers={sneakers} openId={openId} onOpen={open} onMove={handleMove} onStep={handleStep} />

      <AnimatePresence onExitComplete={restoreFocus}>
        {openId && (
          <SneakerDetail
            key="detail"
            sneakers={sneakers}
            openId={openId}
            linked={linked}
            direction={direction}
            origin={origin}
            onClose={close}
            onNavigate={navigate}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
