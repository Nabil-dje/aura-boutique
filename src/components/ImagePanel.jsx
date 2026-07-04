import React, { useState } from 'react';
import styles from './ImagePanel.module.css';
import HeadphoneSVG from './HeadphoneSVG.jsx';

/**
 * Props :
 *   color       → { hex: string, name: string }
 *   productName → string
 */
export default function ImagePanel({ color, productName }) {
  const [activeThumb, setActiveThumb] = useState(0);

  return (
    <div className={styles.panel}>
      {/* Scène principale */}
      <div className={styles.stage}>
        <div
          className={styles.overlay}
          style={{ background: color.hex }}
        />
        <HeadphoneSVG color={color.hex} className={styles.svg} />
        <span className={styles.badge}>Édition Limitée</span>
      </div>

      {/* Miniatures */}
      <div className={styles.thumbs}>
        {[0, 1, 2].map(i => (
          <button
            key={i}
            className={`${styles.thumb} ${activeThumb === i ? styles.active : ''}`}
            onClick={() => setActiveThumb(i)}
            aria-label={`Vue ${i + 1}`}
          >
            <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
              <path
                d="M30 110 C30 55 170 55 170 110"
                stroke={color.hex}
                strokeWidth="10"
                strokeLinecap="round"
              />
              <rect x="12"  y="108" width="40" height="60" rx="18" fill={color.hex} opacity="0.7" />
              <rect x="148" y="108" width="40" height="60" rx="18" fill={color.hex} opacity="0.7" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
