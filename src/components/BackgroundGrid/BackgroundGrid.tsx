import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import styles from './BackgroundGrid.module.scss';

/** The gallery-wall dot grid, drifting slower than the page for a little depth. */
export function BackgroundGrid() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (v) => (reduce ? 0 : v * -0.12));

  return <motion.div className={styles.grid} style={{ y }} aria-hidden="true" />;
}
