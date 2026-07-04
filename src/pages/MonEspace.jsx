// pages/MonEspace.jsx
import { css, T } from '../styles/theme.js';
import HeadphoneSVG from '../components/HeadphoneSVG.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useState, useEffect, useCallback } from 'react';
import EditProfileModal from '../components/EditProfileModal.jsx';
import './MonEspace.css';

const STATUS_COLOR = {
  "Livré":      { bg: "#dcfce7", text: "#166534" },
  "Confirmée":  { bg: "#fef9c3", text: "#854d0e" },
  "Expédié":    { bg: "#dbeafe", text: "#1e40af" },
  "Annulé":     { bg: "#fee2e2", text: "#991b1b" },
  "En cours":   { bg: "#fef9c3", text: "#854d0e" },
};

const SETTINGS_CONFIG = [
  { key: 'notificationsEmail', label: "Notifications email" },
  { key: 'notificationsSms',   label: "Notifications SMS" },
  { key: 'newsletterAura',     label: "Newsletter Aura" },
  { key: 'offrePartenaires',   label: "Offres partenaires" },
];

export default function MonEspace({ setPage }) {
  const { user, logout, token, loading, setUser } = useAuth();

  // Données dynamiques
  const [orders, setOrders]           = useState([]);
  const [recentViews, setRecentViews] = useState([]);
  const [favorites, setFavorites]     = useState([]);
  const [settings, setSettings] = useState({});
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [validatingOrder, setValidatingOrder] = useState(false);
  const [cartError, setCartError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelingOrderId, setCancelingOrderId] = useState(null);


  // Fonction pour rafraîchir toutes les données
  const refreshData = useCallback(async () => {
    if (!token || !user) return;
    
    setRefreshing(true);
    const headers = { Authorization: `Bearer ${token}` };
    
    try {
      // Récupérer les commandes
      const ordersRes = await fetch('/api/orders', { headers });
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data || []);
      }
      
      // Récupérer les vues récentes
      const viewsRes = await fetch('/api/recent-views', { headers });
      if (viewsRes.ok) {
        const data = await viewsRes.json();
        setRecentViews(data || []);
      }
      
      // Récupérer les favoris
      const favRes = await fetch('/api/favorites', { headers });
      if (favRes.ok) {
        const data = await favRes.json();
        setFavorites(data || []);
      }

      // Récupérer le panier
      const cartRes = await fetch('/api/cart', { headers });
      if (cartRes.ok) {
        const data = await cartRes.json();
        setCart(data || { items: [], total: 0 });
      }
      
      // Récupérer les paramètres
      const settingsRes = await fetch('/api/settings', { headers });
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        if (data && typeof data === 'object') {
          setSettings(data);
        }
      }
    } catch (err) {
      console.error('Erreur refresh data:', err);
    } finally {
      setRefreshing(false);
    }
  }, [token, user]);

  // Charger les données au montage et quand l'utilisateur change
  useEffect(() => {
    if (user && token) {
      refreshData();
    }
  }, [user, token, refreshData]);

  const handleSettingToggle = async (key, currentValue) => {
    setLoadingSettings(true);
    setSettingsError('');
    
    try {
      const newValue = !currentValue;
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ [key]: newValue }),
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Erreur lors de la mise à jour.');
      }
      
      const data = await response.json();
      setSettings(data.settings);
      
    } catch (err) {
      setSettingsError(err.message);
      setTimeout(() => setSettingsError(''), 3000);
    } finally {
      setLoadingSettings(false);
    }
  };

  // Mise à jour du profil après modification
  const handleProfileUpdate = async (updatedUser) => {
    if (setUser) {
      setUser(updatedUser);
      // Rafraîchir les données après modification du profil
      await refreshData();
    }
  };

  // Fonction pour retirer un favori
  const removeFavorite = async (productId) => {
    if (!token) return;
    
    try {
      const response = await fetch(`/api/favorites/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        // Rafraîchir les favoris
        const favRes = await fetch('/api/favorites', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (favRes.ok) {
          const data = await favRes.json();
          setFavorites(data || []);
        }
      }
    } catch (err) {
      console.error('Erreur suppression favori:', err);
    }
  };

  const cancelOrder = async (orderId) => {
    if (!token) return;
    setCancelingOrderId(orderId);
    setCancelError('');
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Erreur lors de l\'annulation.');
      setSelectedOrder(null);
      await refreshData();
    } catch (err) {
      setCancelError(err.message);
      setTimeout(() => setCancelError(''), 3000);
    } finally {
      setCancelingOrderId(null);
    }
  };

  const updateCartQuantity = async (productId, quantity) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/cart/update/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ quantity })
      });
      if (response.ok) {
        const data = await response.json();
        setCart(data.cart);
      }
    } catch (err) {
      console.error('Erreur mise à jour panier:', err);
    }
  };

  const removeFromCart = async (productId) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/cart/remove/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCart(data.cart);
      }
    } catch (err) {
      console.error('Erreur suppression panier:', err);
    }
  };

  const validateOrder = async () => {
    if (!token || cart.items.length === 0) return;
    setValidatingOrder(true);
    setCartError('');
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          shippingAddress: {
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone || '',
            street: user.address || '',
            city: '',
            postalCode: '',
            country: 'France'
          },
          paymentMethod: 'Carte bancaire'
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Erreur lors de la commande.');
      await refreshData(); // panier vidé côté serveur + commande apparaît dans "Mes commandes"
    } catch (err) {
      setCartError(err.message);
      setTimeout(() => setCartError(''), 3000);
    } finally {
      setValidatingOrder(false);
    }
  };

  // Champs dérivés du profil
  const initials  = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : '';
  const fullName  = user ? `${user.firstName} ${user.lastName}` : '';
  const since     = user
    ? new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : '';

  const PROFILE_ROWS = user ? [
    { icon: "✉️", label: "Email",     val: user.email   },
    { icon: "📞", label: "Téléphone", val: user.phone   || '—' },
    { icon: "📍", label: "Adresse",   val: user.address || '—' },
  ] : [];

  if (loading || refreshing) {
    return (
      <div style={{ ...css.section(T.cream), minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={css.body}>Chargement…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ ...css.section(T.cream), minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={css.body}>Vous devez être connecté pour accéder à votre espace.</p>
      </div>
    );
  }

  return (
    <div style={{ ...css.section(T.cream), minHeight: "80vh" }}>
      <div style={css.container}>
        {/* Welcome */}
        <div style={{ marginBottom: "2rem" }}>
          <p style={css.eyebrow}>Tableau de bord</p>
          <h1 style={css.h1}>Bonjour, {user.firstName} 👋</h1>
          <p style={{ ...css.body, marginTop: 0 }}>Bienvenue dans votre espace personnel Aura.</p>
        </div>

        <div className="espace-layout">
          {/* Left — Profil */}
          <div className="espace-col">
            <div style={css.card}>
              <div className="espace-avatar-wrap">
                <div className="espace-avatar">{initials}</div>
                <strong style={{ fontSize: 17 }}>{fullName}</strong>
                <p style={{ ...css.body, margin: "2px 0 0", fontSize: 13 }}>Membre depuis {since}</p>
              </div>
              <hr style={css.divider} />
              {PROFILE_ROWS.map((r) => (
                <div key={r.label} className="espace-info-row">
                  <span className="espace-info-icon">{r.icon}</span>
                  <div>
                    <p className="espace-info-label">{r.label}</p>
                    <p className="espace-info-value">{r.val}</p>
                  </div>
                </div>
              ))}
              <button 
                onClick={() => setIsEditModalOpen(true)}
                style={{ 
                  ...css.btn("secondary"), 
                  width: "100%", 
                  justifyContent: "center", 
                  marginTop: 8 
                }}
              >
                ✏️ Modifier le profil
              </button>
            </div>

            {/* Paramètres du compte */}
            <div style={css.card}>
              <h3 style={css.h3}>Paramètres du compte</h3>
              {settingsError && (
                <div style={{
                  background: '#fee2e2',
                  color: '#991b1b',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  marginBottom: '12px',
                }}>
                  {settingsError}
                </div>
              )}
              {SETTINGS_CONFIG.map((s) => {
                const value = settings[s.key] ?? true;
                return (
                  <div 
                    key={s.key} 
                    className="espace-setting-row"
                    onClick={() => handleSettingToggle(s.key, value)}
                    style={{
                      cursor: loadingSettings ? 'not-allowed' : 'pointer',
                      opacity: loadingSettings ? 0.6 : 1,
                    }}
                  >
                    <span className="espace-setting-label">{s.label}</span>
                    <span className={`espace-toggle${value ? " checked" : ""}`}>
                      <span className="espace-toggle-dot" />
                    </span>
                  </div>
                );
              })}
              <button 
                onClick={logout} 
                style={{ 
                  ...css.btn("primary"), 
                  width: "100%", 
                  justifyContent: "center",
                  marginTop: '12px',
                }}
                className="espace-logout-btn"
              >
                🚪 Déconnexion
              </button>
            </div>
          </div>

          {/* Right — Commandes + historique */}
          <div className="espace-col">
             {/* Mon Panier */}
            <div style={css.card}>
              <h2 style={{ ...css.h2, fontSize: 18, marginBottom: "1.25rem" }}>Mon panier 🛒</h2>
              {cartError && (
                <div style={{ background: '#fee2e2', color: '#991b1b', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginBottom: '12px' }}>
                  {cartError}
                </div>
              )}
              {cart.items.length === 0 ? (
                <p style={{ ...css.body, color: "#9e9e9e", fontSize: 14 }}>Votre panier est vide.</p>
              ) : (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                    {cart.items.map((item) => (
                      <div key={item.productId} style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        border: "1px solid #e4e2de", borderRadius: 10, padding: "10px 14px", flexWrap: "wrap", gap: 10
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <HeadphoneSVG color={item.color || '#2563eb'} size={36} />
                          <div>
                            <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>{item.name}</p>
                            <p style={{ margin: 0, fontSize: 13, color: "#6b6b6b" }}>{item.price} € / unité</p>
                            {(item.connector || item.warranty) && (
                                <p style={{ margin: 0, fontSize: 12, color: "#9e9e9e" }}>
                                  {[item.connector, item.warranty].filter(Boolean).join(' · ')}
                               </p>
                                 )}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <button onClick={() => updateCartQuantity(item.productId, item.quantity - 1)} style={{ ...css.btn("secondary"), padding: "2px 10px", fontSize: 14 }}>−</button>
                          <span style={{ fontSize: 14, minWidth: 20, textAlign: "center" }}>{item.quantity}</span>
                          <button onClick={() => updateCartQuantity(item.productId, item.quantity + 1)} style={{ ...css.btn("secondary"), padding: "2px 10px", fontSize: 14 }}>+</button>
                          <strong style={{ fontSize: 14, minWidth: 60, textAlign: "right" }}>{(item.price * item.quantity).toFixed(2)} €</strong>
                          <button onClick={() => removeFromCart(item.productId)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16 }} title="Retirer du panier">🗑️</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ fontSize: 16 }}>Total : {cart.total} €</strong>
                    <button onClick={validateOrder} disabled={validatingOrder} style={{ ...css.btn("primary"), padding: "10px 20px" }}>
                      {validatingOrder ? "⏳ Validation..." : "✅ Valider la commande"}
                    </button>
                  </div>
                </>
              )}
            </div>
            {/* Commandes */}
            <div style={css.card}>
              <h2 style={{ ...css.h2, fontSize: 18, marginBottom: "1.25rem" }}>
                Mes commandes
                <button 
                  onClick={refreshData}
                  style={{
                    marginLeft: '12px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '16px',
                    opacity: refreshing ? 0.5 : 1
                  }}
                  disabled={refreshing}
                >
                  🔄
                </button>
              </h2>
              {orders.length === 0 ? (
                <p style={{ ...css.body, color: "#9e9e9e", fontSize: 14 }}>Aucune commande pour l'instant.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {orders.map((o) => {
                    const sc = STATUS_COLOR[o.status] ?? { bg: "#f3f4f6", text: "#374151" };
                    return (
                      <div key={o._id || o.id} className="espace-order-card">
                        <div className="espace-order-head">
                          <div>
                            <strong style={{ fontSize: 14 }}>{o.orderNumber || o.id}</strong>
                            <span className="espace-order-date">{o.date || new Date(o.createdAt).toLocaleDateString('fr-FR')}</span>
                          </div>
                          <span className="espace-order-status" style={{ background: sc.bg, color: sc.text }}>
                            {o.status}
                          </span>
                        </div>
                        <p className="espace-order-items">
                          {o.items ? o.items.map(item => item.productName || item).join(" · ") : 'Commande'}
                        </p>
                        <div className="espace-order-footer">
                          <strong style={{ fontSize: 15 }}>{o.total} €</strong>
                          <button
                            onClick={() => setSelectedOrder(o)}
                            style={{ ...css.btn("secondary"), padding: "6px 14px", fontSize: 13 }}
                          >
                            Voir les détails
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Récemment consultés */}
            <div style={css.card}>
              <h2 style={{ ...css.h2, fontSize: 18, marginBottom: "1.25rem" }}>Produits récemment consultés</h2>
              {recentViews.length === 0 ? (
                <p style={{ ...css.body, color: "#9e9e9e", fontSize: 14 }}>Aucun produit consulté récemment.</p>
              ) : (
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  {recentViews.map((p, idx) => (
                    <div key={`${p.name}-${idx}`} className="espace-product-card">
                      <HeadphoneSVG color={p.color || '#2563eb'} size={60} />
                      <p className="espace-product-name">{p.name}</p>
                      <p className="espace-product-price">{p.price}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Favoris */}
            <div style={css.card}>
              <h2 style={{ ...css.h2, fontSize: 18, marginBottom: "1.25rem" }}>Mes favoris ♡</h2>
              {favorites.length === 0 ? (
                <p style={{ ...css.body, color: "#9e9e9e", fontSize: 14 }}>Aucun favori enregistré.</p>
              ) : (
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  {favorites.map((p) => (
                    <div key={p.id || p.productId || p.name} className="espace-product-card">
                      <HeadphoneSVG color={p.color || '#2563eb'} size={60} />
                      <p className="espace-product-name">{p.name}</p>
                      <p className="espace-product-price">{p.price}</p>
                      <button 
                        onClick={() => removeFavorite(p.productId || p.id)}
                        style={{ 
                          ...css.btn("secondary"), 
                          padding: "5px 12px", 
                          fontSize: 12, 
                          marginTop: 8 
                        }}
                      >
                        Retirer ♡
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal détail commande */}
      {selectedOrder && (
        <div
          onClick={() => setSelectedOrder(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: 12, padding: '1.5rem',
              maxWidth: 480, width: '90%', maxHeight: '80vh', overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={css.h3}>Commande {selectedOrder.orderNumber}</h3>
              <button onClick={() => setSelectedOrder(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>✕</button>
            </div>

            {cancelError && (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '8px 12px', borderRadius: 6, fontSize: 12, marginBottom: 12 }}>
                {cancelError}
              </div>
            )}

            <p style={{ fontSize: 13, color: '#6b6b6b', margin: '4px 0' }}>
              Passée le {new Date(selectedOrder.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
            </p>
            <p style={{ fontSize: 13, margin: '4px 0' }}>
              Statut : <strong>{selectedOrder.status}</strong>
            </p>
            <p style={{ fontSize: 13, margin: '4px 0' }}>
              Paiement : {selectedOrder.paymentMethod} — {selectedOrder.paymentStatus}
            </p>

            <hr style={css.divider} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {selectedOrder.items?.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>{item.productName} × {item.quantity}</span>
                  <strong>{item.totalPrice} €</strong>
                </div>
              ))}
            </div>

            <hr style={css.divider} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, marginBottom: 16 }}>
              <strong>Total</strong>
              <strong>{selectedOrder.total} €</strong>
            </div>

              {(item.connector || item.warranty) && (
                 <p style={{ margin: '2px 0 0', fontSize: 11, color: "#9e9e9e" }}>
                          {[item.connector, item.warranty].filter(Boolean).join(' · ')}
                  </p>
                    )}

            {(selectedOrder.status === 'En cours' || selectedOrder.status === 'Confirmée') && (
              <button
                onClick={() => cancelOrder(selectedOrder._id)}
                disabled={cancelingOrderId === selectedOrder._id}
                style={{ ...css.btn("primary"), width: '100%', justifyContent: 'center' }}
                className="espace-logout-btn"
              >
                {cancelingOrderId === selectedOrder._id ? '⏳ Annulation...' : '❌ Annuler la commande'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal de modification du profil */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onUpdate={handleProfileUpdate}
      />
    </div>
  );
}