import React from 'react';
import styles from './Navbar.module.css';

const LINKS = ['Mon Espace', 'Produits', 'À propos', 'Contact'];

/**
 * Props :
 *   page    → page active (string)
 *   setPage → (page: string) => void
 */
export default function Navbar({ page, setPage }) {
  return (
    <nav className={styles.nav}>
      <button
        className={styles.logo}
        onClick={() => setPage('home')}
        aria-label="Accueil Aura"
      >
        AUR<span>A</span>
      </button>

      <ul className={styles.links}>
        {LINKS.map(l => (
          <li key={l}>
            <button
              className={`${styles.link} ${page === l ? styles.active : ''}`}
              onClick={() => setPage(l)}
              aria-current={page === l ? 'page' : undefined}
            >
              {l}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}