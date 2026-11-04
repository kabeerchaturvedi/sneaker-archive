import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import type { Sneaker } from '../../types/sneaker';
import styles from './SneakerInfo.module.scss';

interface SneakerInfoProps {
  sneaker: Sneaker;
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.055, delayChildren: 0.08 } },
  exit: { transition: { staggerChildren: 0.02, staggerDirection: -1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -8, filter: 'blur(4px)', transition: { duration: 0.22, ease: 'easeIn' } },
};

const reducedItem: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export function SneakerInfo({ sneaker }: SneakerInfoProps) {
  const reduce = useReducedMotion();
  const v = reduce ? reducedItem : item;

  const specs = [
    { label: 'Brand', value: sneaker.brand },
    { label: 'Colourway', value: sneaker.colourway },
    { label: 'Release year', value: sneaker.year ?? '—' },
    { label: 'Category', value: sneaker.category },
  ];

  return (
    <section className={styles.info} aria-label="Selected sneaker details">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={sneaker.id}
          className={styles.grid}
          variants={container}
          initial="hidden"
          animate="show"
          exit="exit"
        >
          <div className={styles.titleBlock}>
            <motion.p className="eyebrow" variants={v}>
              {sneaker.nickname}
            </motion.p>
            <motion.h2 className={styles.model} variants={v}>
              {sneaker.model}
            </motion.h2>
            <motion.p className={styles.description} variants={v}>
              {sneaker.description}
            </motion.p>
          </div>

          <dl className={styles.specs}>
            {specs.map((spec) => (
              <motion.div key={spec.label} className={styles.spec} variants={v}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </motion.div>
            ))}
          </dl>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
