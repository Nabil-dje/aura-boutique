import React from 'react';
import styles from './ColorPicker.module.css';

export default function ColorPicker({ colors, selected, onChange }) {
  return (
    <div className={styles.group}>
      <div className={styles.label}>
        Couleur
        <span>{colors[selected].name}</span>
      </div>
      <div className={styles.swatches}>
        {colors.map((c, i) => (
          <button
            key={c.id}
            className={`${styles.swatch} ${selected === i ? styles.active : ''}`}
            style={{ background: c.hex }}
            title={c.name}
            onClick={() => onChange(i)}
            aria-label={c.name}
            aria-pressed={selected === i}
          />
        ))}
      </div>
    </div>
  );
}
