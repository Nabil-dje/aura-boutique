import React from 'react';
import styles from './Footer.module.css';

const LINKS = ['Mon Espace', 'Produits', 'À propos', 'Contact'];

/**
 * Props :
 *   setPage → (page: string) => void
 */
export default function Footer({ setPage }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.logo}>
        AUR<span>A</span>
      </div>

      <nav className={styles.links} aria-label="Navigation pied de page">
        {LINKS.map(l => (
          <button key={l} className={styles.link} onClick={() => setPage(l)}>
            {l}
          </button>
        ))}
      </nav>

      <p className={styles.copy}>
        © 2025 Aura Audio · Tous droits réservés · Lyon, France
      </p>
    </footer>
  );
}