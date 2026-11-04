import styles from './Navbar.module.scss';

export function Navbar() {
  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label="Primary">
        <a href="#top" className={styles.logo} aria-label="Sneaker Archive — home">
          Sneaker <em>Archive</em>
        </a>
        <ul className={styles.links}>
          <li>
            <a href="#collection">Collection</a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
