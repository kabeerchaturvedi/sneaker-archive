import { Fragment } from 'react';
import { motion, type Variants } from 'framer-motion';
import styles from './SplitText.module.scss';

interface SplitTextProps {
  text: string;
  /** Reveal character by character (names, titles) or word by word (longer lines). */
  by?: 'char' | 'word';
  /** Seconds before the first unit starts. */
  delay?: number;
  /** Seconds between units. */
  stagger?: number;
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Kinetic type: each unit rises out of its own clipping mask.
 * Screen readers get the plain text once; the split copy is hidden from them.
 * Use it inside <AnimatePresence> with a `key` to get the matching exit.
 */
export function SplitText({ text, by = 'char', delay = 0, stagger, className }: SplitTextProps) {
  const step = stagger ?? (by === 'char' ? 0.026 : 0.06);
  const words = text.split(' ');

  const container: Variants = {
    hidden: {},
    show: { transition: { delayChildren: delay, staggerChildren: step } },
    exit: { transition: { staggerChildren: step * 0.35 } },
  };

  const unit: Variants = {
    hidden: { y: '115%', opacity: 0 },
    show: { y: '0%', opacity: 1, transition: { duration: 0.85, ease: EASE } },
    exit: { y: '-115%', opacity: 0, transition: { duration: 0.28, ease: [0.5, 0, 0.75, 0] } },
  };

  return (
    <span className={className}>
      <span className="visually-hidden">{text}</span>
      <motion.span
        className={styles.split}
        aria-hidden="true"
        variants={container}
        initial="hidden"
        animate="show"
        exit="exit"
      >
        {words.map((word, w) => (
          <Fragment key={w}>
            <span className={styles.word}>
              {by === 'word' ? (
                <span className={styles.mask}>
                  <motion.span className={styles.unit} variants={unit}>
                    {word}
                  </motion.span>
                </span>
              ) : (
                Array.from(word).map((ch, c) => (
                  <span key={c} className={styles.mask}>
                    <motion.span className={styles.unit} variants={unit}>
                      {ch}
                    </motion.span>
                  </span>
                ))
              )}
            </span>
            {w < words.length - 1 && ' '}
          </Fragment>
        ))}
      </motion.span>
    </span>
  );
}
