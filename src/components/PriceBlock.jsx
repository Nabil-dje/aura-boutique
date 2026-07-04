import React from 'react';
import styles from './PriceBlock.module.css';

export default function PriceBlock({ price, originalPrice, rating, reviewCount, inStock }) {
  const discount = Math.round((1 - price / originalPrice) * 100);

  return (
    <div>
      <div className={styles.priceRow}>
        <span className={styles.price}>{price} €</span>
        <span className={styles.original}>{originalPrice} €</span>
        <span className={styles.save}>−{discount} %</span>
      </div>

      <div className={styles.ratingRow}>
        <span className={styles.stars}>{'★'.repeat(Math.round(rating))}</span>
        <span>{rating} · {reviewCount.toLocaleString('fr-FR')} avis</span>
        <span>·</span>
        <span className={inStock ? styles.inStock : styles.outOfStock}>
          {inStock ? '✓ En stock' : '✗ Rupture de stock'}
        </span>
      </div>
    </div>
  );
}
