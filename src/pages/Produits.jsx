// pages/Produits.jsx
import { useState, useEffect } from 'react';
import { css, T } from '../styles/theme.js';
import HeadphoneSVG from '../components/HeadphoneSVG.jsx';
import Stars from '../components/Stars.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import './Produits.css';

const CATS = ["Tous", "Pro", "Lite", "Studio", "Sport"];

export default function Produits({ setPage, goToProduct }) { // Ajout de setPage en prop
  const { token, user, setUser } = useAuth(); // Ajout de setUser
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("Tous");
  const [maxPrice, setMaxP] = useState(500);
  const [stockOnly, setStock] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState("");
  const [addingToCart, setAddingToCart] = useState({});

  // Charger les produits
  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Erreur chargement produits:', err);
        setLoading(false);
      });
  }, []);

  // Charger le panier si connecté
  useEffect(() => {
    if (token) {
      fetch('/api/cart', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(r => r.json())
        .then(data => {
          if (data.count !== undefined) setCartCount(data.count);
        })
        .catch(err => console.error('Erreur panier:', err));
    }
  }, [token]);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                       p.desc.toLowerCase().includes(search.toLowerCase());
    const matchCat = cat === "Tous" || p.cat === cat;
    const matchPrice = p.price <= maxPrice;
    const matchStock = !stockOnly || p.inStock;
    return matchSearch && matchCat && matchPrice && matchStock;
  });

  async function addToCart(product) {
    if (!token) {
      setToast("🔒 Connectez-vous pour ajouter au panier");
      setTimeout(() => setToast(""), 2500);
      return;
    }

    setAddingToCart(prev => ({ ...prev, [product._id]: true }));
    
    try {
      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          productId: product._id, 
          quantity: 1 
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setCartCount(data.cart.count);
        setToast(`✓ ${product.name} ajouté au panier`);
      } else {
        setToast(`❌ ${data.message || 'Erreur'}`);
      }
    } catch (err) {
      setToast('❌ Erreur lors de l\'ajout au panier');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product._id]: false }));
      setTimeout(() => setToast(""), 2500);
    }
  }


  if (loading) {
    return (
      <div style={{ ...css.section(T.cream), minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={css.body}>Chargement des produits...</p>
      </div>
    );
  }

  return (
    <div style={{ ...css.section(T.cream), minHeight: "80vh" }}>
      {/* Toast */}
      {toast && <div className="produits-toast">{toast}</div>}

      <div style={css.container}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={css.eyebrow}>Catalogue</p>
            <h1 style={{ ...css.h1, marginBottom: "2rem" }}>Nos produits</h1>
          </div>
          {token && (
            <div style={{ 
              background: '#2563eb', 
              color: 'white', 
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
            onClick={() => setPage && setPage('Mon Espace')}>
              🛒 {cartCount} article{cartCount > 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Search + Filters */}
        <div style={{ ...css.card, marginBottom: "2rem" }}>
          <div className="produits-filters">
            <div style={{ flex: "1 1 220px" }}>
              <label className="produits-filter-label">Recherche</label>
              <input
                className="produits-search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nom ou description..."
              />
            </div>
            <div>
              <label className="produits-filter-label">Catégorie</label>
              <div className="produits-cat-group">
                {CATS.map((c) => (
                  <button
                    key={c}
                    className={`produits-cat-btn${cat === c ? " active" : ""}`}
                    onClick={() => setCat(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="produits-filter-label">
                Prix max : <strong style={{ color: T.ink }}>{maxPrice} €</strong>
              </label>
              <input 
                type="range" 
                min={50} 
                max={500} 
                step={10} 
                value={maxPrice}
                onChange={(e) => setMaxP(+e.target.value)}
                style={{ width: 160, accentColor: T.accent }} 
              />
            </div>
            <label className="produits-stock-label">
              <input 
                type="checkbox" 
                checked={stockOnly} 
                onChange={(e) => setStock(e.target.checked)}
                style={{ accentColor: T.accent, width: 16, height: 16 }} 
              />
              En stock seulement
            </label>
          </div>
        </div>

        {/* Grid */}
        <div style={css.grid3}>
          {filtered.map((p) => (
            <div key={p._id} style={css.card} className="produits-card">
              <div className="produits-card-image" style={{ background: `${p.color}15` }}>
                <HeadphoneSVG color={p.color} size={110} />
                {p.badge && (
                  <span className={`produits-badge ${p.badge === "Nouveau" ? "nouveau" : "promo"}`}>
                    {p.badge}
                  </span>
                )}
                {!p.inStock && <span className="produits-out-of-stock">Rupture</span>}
              </div>
              <div className="produits-card-body">
                <h3 style={{ ...css.h3, marginBottom: 4 }}>{p.name}</h3>
                <p style={css.body} className="produits-card-desc">{p.desc}</p>
                <div className="produits-rating-row">
                  <Stars n={p.rating || 4.5} />
                  <span className="produits-rating-count">
                    {p.rating || 4.5} ({p.reviews?.toLocaleString("fr-FR") || 0} avis)
                  </span>
                </div>
                <div className="produits-price-row">
                  <strong className="produits-price">{p.price} €</strong>
                  {p.old && <span className="produits-price-old">{p.old} €</span>}
                  {p.old && (
                    <span className="produits-discount">
                      -{Math.round((1 - p.price / p.old) * 100)}%
                    </span>
                  )}
                </div>
                <div className="produits-card-actions">
                  <button
                    disabled={!p.inStock || addingToCart[p._id]}
                    onClick={() => addToCart(p)}
                    style={{
                      ...css.btn("primary"),
                      flex: 1, 
                      justifyContent: "center", 
                      fontSize: 13,
                      padding: "9px 12px",
                      opacity: p.inStock ? 1 : 0.5,
                      cursor: p.inStock ? "pointer" : "not-allowed",
                    }}
                  >
                    {addingToCart[p._id] ? "⏳ Ajout..." : "🛒 Ajouter"}
                  </button>
                  <button 
                    onClick={() => goToProduct(p._id)}
                    style={{ 
                      ...css.btn("secondary"), 
                      fontSize: 13, 
                      padding: "9px 12px",
                      cursor: 'pointer'
                    }}
                  >
                    Voir
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="produits-empty">
              <p style={{ fontSize: 48, marginBottom: 12 }}>🔍</p>
              <p style={{ fontSize: 16 }}>Aucun produit ne correspond à votre recherche.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}