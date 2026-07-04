import React from 'react';
import styles from './WarrantyPicker.module.css';

export default function WarrantyPicker({ options, selected, onChange }) {
  return (
    <div className={styles.group}>
      <p className={styles.label}>Garantie</p>
      <div className={styles.row}>
        {options.map(opt => (
          <button
            key={opt.id}
            className={`${styles.card} ${selected === opt.id ? styles.active : ''}`}
            onClick={() => onChange(opt.id)}
            aria-pressed={selected === opt.id}
          >
            <span className={styles.name}>{opt.label}</span>
            <span className={styles.desc}>{opt.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
