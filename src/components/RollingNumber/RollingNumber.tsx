import { useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import styles from './RollingNumber.module.scss';

interface RollingNumberProps {
  value: number;
  /** Zero-pad to this many digits. */
  digits?: number;
  className?: string;
}

const roll: Variants = {
  enter: (dir: number) => ({ y: dir > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { y: '0%', opacity: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  exit: (dir: number) => ({
    y: dir > 0 ? '-100%' : '100%',
    opacity: 0,
    transition: { duration: 0.35, ease: [0.5, 0, 0.75, 0] },
  }),
};

/** An odometer: each digit rolls up when the value rises and down when it falls. Decorative — pair it with readable text. */
export function RollingNumber({ value, digits = 2, className }: RollingNumberProps) {
  const [last, setLast] = useState(value);
  const [dir, setDir] = useState(1);
  if (value !== last) {
    setDir(value > last ? 1 : -1);
    setLast(value);
  }

  const chars = Array.from(String(value).padStart(digits, '0'));

  return (
    <span className={[styles.roll, className].filter(Boolean).join(' ')} aria-hidden="true">
      {chars.map((d, i) => (
        <span key={i} className={styles.slot}>
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.span
              key={d}
              className={styles.digit}
              custom={dir}
              variants={roll}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {d}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
