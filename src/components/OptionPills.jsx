import React from 'react';
import styles from './OptionPills.module.css';

/**
 * Composant générique : utilisé pour "Connexion", "Taille", etc.
 * Props :
 *   label    → texte du titre (string)
 *   options  → [{ id, label, disabled? }]
 *   selected → id de l'option active
 *   onChange → (id) => void
 */
export default function OptionPills({ label, options, selected, onChange }) {
  return (
    <div className={styles.group}>
      <p className={styles.label}>{label}</p>
      <div className={styles.pills}>
        {options.map(opt => (
          <button
            key={opt.id}
            className={[
              styles.pill,
              selected === opt.id ? styles.active   : '',
              opt.disabled        ? styles.disabled : '',
            ].join(' ')}
            onClick={() => !opt.disabled && onChange(opt.id)}
            aria-pressed={selected === opt.id}
            disabled={opt.disabled}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
