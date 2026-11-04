import styles from './Navbar.module.scss';

const links = [
  { label: 'Collection', href: '#collection' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label="Primary">
        <a href="#top" className={styles.logo} aria-label="Sneaker Archive — home">
          Sneaker <em>Archive</em>
        </a>
        <ul className={styles.links}>
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
