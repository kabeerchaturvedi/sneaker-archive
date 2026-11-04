import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
import { SneakerCarousel } from '../SneakerCarousel/SneakerCarousel';
import { SneakerInfo } from '../SneakerInfo/SneakerInfo';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import styles from './Hero.module.scss';

interface HeroProps {
  sneakers: Sneaker[];
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ sneakers }: HeroProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const reduce = useReducedMotion();

  const activeIndex = hoveredIndex ?? selectedIndex;
  // the detail panel waits for the cursor to settle, so skimming the shelf doesn't thrash it
  const detailIndex = useDebouncedValue(activeIndex, 180);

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
      </div>

      <motion.div {...rise(0.3)}>
        <SneakerCarousel
          sneakers={sneakers}
          activeIndex={activeIndex}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
          onHover={setHoveredIndex}
        />
      </motion.div>

      <SneakerInfo sneaker={sneakers[detailIndex] ?? sneakers[0]} />
    </section>
  );
}
