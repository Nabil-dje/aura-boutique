// pages/ProductPage.jsx
import { useState, useEffect } from 'react';
import { css, T } from '../styles/theme.js';
import HeadphoneSVG from '../components/HeadphoneSVG.jsx';
import Stars from '../components/Stars.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

export default function ProductPage({ productId, setPage }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedConnector, setSelectedConnector] = useState(null);
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState('');
  const [reviews, setReviews] = useState([]);
  const [canReview, setCanReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (productId) {
      setLoading(true);
      fetch(`/api/product/${productId}`)
        .then(r => r.json())
        .then(data => {
          setProduct(data);
          setSelectedColor(data.colors?.[0]?.id || null);
          setSelectedConnector(data.connectors?.[0]?.id || null);
          setSelectedWarranty(null);
          setQuantity(1);
          setLoading(false);
        })
        .catch(err => {
          console.error('Erreur produit:', err);
          setLoading(false);
        });
    }
  }, [productId]);

  useEffect(() => {
  if (!productId) return;

  fetch(`/api/products/${productId}/reviews`)
    .then(r => r.json())
    .then(setReviews)
    .catch(err => console.error('Erreur avis:', err));

  if (token) {
    fetch(`/api/products/${productId}/can-review`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => setCanReview(data.canReview))
      .catch(err => console.error('Erreur can-review:', err));
  }
  }, [productId, token]);

  if (loading) {
    return (
      <div style={{ ...css.section(T.cream), minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={css.body}>Chargement du produit...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ ...css.section(T.cream), minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={css.body}>Produit non trouvé.</p>
      </div>
    );
  }

  const warrantyObj = product.warranties?.find(w => w.id === selectedWarranty);
  const unitPrice = product.price + (warrantyObj?.price || 0);
  const displayColor = product.colors?.find(c => c.id === selectedColor)?.hex || product.color;

  async function addToCart() {
    if (!token) {
      setToast("🔒 Connectez-vous pour ajouter au panier");
      setTimeout(() => setToast(""), 2500);
      return;
    }
    setAdding(true);
    try {
      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          productId: product._id,
          quantity,
          colorId: selectedColor,
          connectorId: selectedConnector,
          warrantyId: selectedWarranty
        })
      });
      const data = await response.json();
      setToast(response.ok ? `✓ ${product.name} ajouté au panier` : `❌ ${data.message || 'Erreur'}`);
    } catch (err) {
      setToast("❌ Erreur lors de l'ajout au panier");
    } finally {
      setAdding(false);
      setTimeout(() => setToast(""), 2500);
    }
  }

  async function submitReview() {
  if (!reviewComment.trim()) {
    setReviewError('Merci d\'écrire un commentaire.');
    return;
  }
  setSubmittingReview(true);
  setReviewError('');
  try {
    const response = await fetch(`/api/products/${productId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ rating: reviewRating, comment: reviewComment.trim() })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Erreur lors de l\'envoi.');
    setReviewComment('');
    setReviewRating(5);
    setCanReview(false);
    const reviewsRes = await fetch(`/api/products/${productId}/reviews`);
    setReviews(await reviewsRes.json());
  } catch (err) {
    setReviewError(err.message);
  } finally {
    setSubmittingReview(false);
  }
  }

  return (
    <div style={{ ...css.section(T.cream), minHeight: "80vh" }}>
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: '#1a1a1a', color: '#fff', padding: '12px 20px', borderRadius: 10,
          fontSize: 14, fontWeight: 500, zIndex: 999, boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
        }}>
          {toast}
        </div>
      )}

      <div style={css.container}>
        <button onClick={() => setPage('Produits')} style={{ ...css.btn("secondary"), marginBottom: '2rem' }}>
          ← Retour aux produits
        </button>
        <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 300px' }}>
            <div style={{ background: `${displayColor}15`, padding: '3rem', borderRadius: '12px', textAlign: 'center' }}>
              <HeadphoneSVG color={displayColor} size={180} />
            </div>
          </div>
          <div style={{ flex: '1 1 400px' }}>
            <h1 style={css.h1}>{product.name}</h1>
            {product.subtitle && <p style={{ ...css.body, fontSize: '1.1rem' }}>{product.subtitle}</p>}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '8px 0' }}>
              <Stars n={product.rating || 4.5} />
              <span style={{ fontSize: 13, color: '#9e9e9e' }}>
                {product.rating || 4.5} ({(product.reviews || 0).toLocaleString('fr-FR')} avis)
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', margin: '1rem 0' }}>
              <span style={{ fontSize: '2rem', color: T.accent, fontWeight: 'bold' }}>{unitPrice} €</span>
              {product.old && (
                <span style={{ fontSize: '1.2rem', color: '#9e9e9e', textDecoration: 'line-through' }}>{product.old} €</span>
              )}
            </div>

            <p style={css.body}>{product.desc}</p>

            {product.colors?.length > 0 && (
              <div style={{ margin: '1.25rem 0' }}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Couleur</p>
                <div style={{ display: 'flex', gap: 10 }}>
                  {product.colors.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedColor(c.id)}
                      title={c.name}
                      style={{
                        width: 32, height: 32, borderRadius: '50%', background: c.hex,
                        border: selectedColor === c.id ? `3px solid ${T.ink}` : '2px solid #e4e2de',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {product.connectors?.length > 0 && (
              <div style={{ margin: '1.25rem 0' }}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Connecteur</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {product.connectors.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedConnector(c.id)}
                      style={{
                        padding: '7px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
                        background: selectedConnector === c.id ? T.accent : '#fff',
                        color: selectedConnector === c.id ? '#fff' : T.ink,
                        border: `1.5px solid ${selectedConnector === c.id ? T.accent : '#e4e2de'}`
                      }}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.warranties?.length > 0 && (
              <div style={{ margin: '1.25rem 0' }}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Garantie</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                    <input type="radio" name="warranty" checked={!selectedWarranty} onChange={() => setSelectedWarranty(null)} style={{ accentColor: T.accent }} />
                    Garantie standard (incluse)
                  </label>
                  {product.warranties.map(w => (
                    <label key={w.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                      <input type="radio" name="warranty" checked={selectedWarranty === w.id} onChange={() => setSelectedWarranty(w.id)} style={{ accentColor: T.accent }} />
                      {w.label} {w.desc && `— ${w.desc}`} (+{w.price} €)
                    </label>
                  ))}
                </div>
              </div>
            )}

            {product.features?.length > 0 && (
              <div style={{ margin: '1.25rem 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {product.features.map((f, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span>{f.icon}</span>
                    <div>
                      <strong style={{ fontSize: 13 }}>{f.title}</strong>
                      <p style={{ ...css.body, fontSize: 12, margin: 0 }}>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '1.25rem 0' }}>
              <p style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>Quantité</p>
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} style={{ ...css.btn("secondary"), padding: "4px 12px" }}>−</button>
              <span style={{ fontSize: 15, minWidth: 20, textAlign: 'center' }}>{quantity}</span>
              <button onClick={() => setQuantity(q => q + 1)} style={{ ...css.btn("secondary"), padding: "4px 12px" }}>+</button>
            </div>

            <button
              disabled={!product.inStock || adding}
              style={{
                ...css.btn("primary"), marginTop: '1rem', padding: '12px 30px',
                opacity: product.inStock ? 1 : 0.5,
                cursor: product.inStock ? 'pointer' : 'not-allowed'
              }}
              onClick={addToCart}
            >
              {!product.inStock ? 'Rupture de stock' : adding ? '⏳ Ajout...' : `🛒 Ajouter au panier — ${(unitPrice * quantity).toFixed(2)} €`}
            </button>
          </div>
        </div>
        <div style={{ marginTop: '3rem', maxWidth: 700 }}>
          <h2 style={{ ...css.h2, fontSize: 20, marginBottom: '1.25rem' }}>Avis clients</h2>

          {canReview && (
            <div style={{ ...css.card, marginBottom: '1.5rem' }}>
              <h3 style={{ ...css.h3, marginBottom: 10 }}>Laisser un avis</h3>
              {reviewError && (
                <div style={{ background: '#fee2e2', color: '#991b1b', padding: '8px 12px', borderRadius: 6, fontSize: 12, marginBottom: 12 }}>
                  {reviewError}
                </div>
              )}
              <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <span
                    key={n}
                    onClick={() => setReviewRating(n)}
                    style={{ cursor: 'pointer', fontSize: 22, color: n <= reviewRating ? '#f59e0b' : '#e4e2de' }}
                  >★</span>
                ))}
              </div>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Votre expérience avec ce produit..."
                rows={3}
                style={{ width: '100%', padding: 10, borderRadius: 8, border: '1.5px solid #e4e2de', fontSize: 14, boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' }}
              />
              <button
                onClick={submitReview}
                disabled={submittingReview}
                style={{ ...css.btn("primary"), marginTop: 10 }}
              >
                {submittingReview ? '⏳ Envoi...' : "Publier l'avis"}
              </button>
            </div>
          )}

          {reviews.length === 0 ? (
            <p style={{ ...css.body, color: '#9e9e9e', fontSize: 14 }}>Aucun avis pour le moment.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.map(r => (
                <div key={r.id} style={{ borderBottom: '1px solid #e4e2de', paddingBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ fontSize: 14 }}>{r.userName}</strong>
                    <span style={{ fontSize: 12, color: '#9e9e9e' }}>{r.date}</span>
                  </div>
                  <Stars n={r.rating} />
                  <p style={{ ...css.body, fontSize: 14, margin: '6px 0 0' }}>{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}