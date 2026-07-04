import React from 'react';
import styles from './QuantitySelector.module.css';

const MIN = 1;
const MAX = 10;

export default function QuantitySelector({ value, onChange }) {
  return (
    <div className={styles.group}>
      <p className={styles.label}>Quantité</p>
      <div className={styles.control}>
        <button
          className={styles.btn}
          onClick={() => onChange(Math.max(MIN, value - 1))}
          aria-label="Diminuer"
          disabled={value <= MIN}
        >
          −
        </button>
        <span className={styles.val} aria-live="polite">{value}</span>
        <button
          className={styles.btn}
          onClick={() => onChange(Math.min(MAX, value + 1))}
          aria-label="Augmenter"
          disabled={value >= MAX}
        >
          +
        </button>
      </div>
    </div>
  );
}
