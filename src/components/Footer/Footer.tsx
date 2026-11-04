import { ArrowUpRight } from 'lucide-react';
import type { SocialLink } from '../../types/sneaker';
import styles from './Footer.module.scss';

interface FooterProps {
  total: number;
  established: number;
  socialLinks: SocialLink[];
}

export function Footer({ total, established, socialLinks }: FooterProps) {
  const pairs = `${total} ${total === 1 ? 'pair' : 'pairs'}`;
  const ticker = ['Personal sneaker archive', pairs, `Est. ${established}`, 'Not for sale'];

  return (
    <footer className={styles.footer} id="contact">
      <div className={styles.marquee} aria-hidden="true">
        <div className={styles.marqueeTrack}>
          {[0, 1].map((copy) => (
            <span key={copy} className={styles.marqueeGroup}>
              {Array.from({ length: 4 }, (_, r) =>
                ticker.map((t) => (
                  <span key={`${r}-${t}`}>
                    {t}
                    <i>✦</i>
                  </span>
                )),
              )}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.inner} id="about">
        <div>
          <p className={styles.brand}>
            Personal <em>Sneaker Archive</em>
          </p>
          <p className={styles.meta}>
            {pairs} in the collection · Established {established}
          </p>
        </div>

        <ul className={styles.social} aria-label="Social links">
          {socialLinks.map((link) => (
            <li key={link.label}>
              <a href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                {link.label}
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
