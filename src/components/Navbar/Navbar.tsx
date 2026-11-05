import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Magnetic } from '../Magnetic/Magnetic';
import { RollingNumber } from '../RollingNumber/RollingNumber';
import styles from './Navbar.module.scss';

interface NavbarProps {
  /** Number of pairs in the collection. */
  count: number;
}

export function Navbar({ count }: NavbarProps) {
  const reduce = useReducedMotion();
  // count up from zero once the page has settled
  const [shown, setShown] = useState(reduce ? count : 0);

  useEffect(() => {
    if (reduce) {
      setShown(count);
      return;
    }
    let n = 0;
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        n += 1;
        setShown(Math.min(n, count));
        if (n >= count) window.clearInterval(interval);
      }, 110);
    }, 1100);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [count, reduce]);

  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label="Primary">
        <Magnetic strength={0.2}>
          <a href="#top" className={styles.logo} aria-label="Sneaker Archive — home">
            Sneaker <em>Archive</em>
          </a>
        </Magnetic>
        <ul className={styles.links}>
          <li>
            <Magnetic>
              <a href="#collection">Collection</a>
            </Magnetic>
          </li>
          <li className={styles.count}>
            <RollingNumber value={shown} />
            <span>Pairs</span>
            <span className="visually-hidden">{count} pairs in the collection</span>
          </li>
        </ul>
      </nav>
    </header>
  );
}
