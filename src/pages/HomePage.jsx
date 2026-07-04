import { css } from '../styles/theme.js';
import './HomePage.css';

const FEATURES = [
  { icon: "🎧", title: "Son Hi-Res", desc: "Certifié Audio Haute Résolution" },
  { icon: "🔇", title: "ANC Active", desc: "Réduction de bruit adaptative" },
  { icon: "⚡", title: "40h autonomie", desc: "Charge rapide 15 min = 3h" },
  { icon: "🌐", title: "Multipoint", desc: "Connectez 2 appareils simultanément" },
];

// Photos produit / lifestyle (libres de droits, Unsplash License)
const HERO_PHOTO = "https://images.unsplash.com/photo-1567928513899-997d98489fbd?auto=format&fit=crop&w=1200&q=80";
const BANNER_PHOTO = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1800&q=80";

export default function HomePage({ setPage }) {
  return (
    <div>
      {/* Hero */}
      <div className="home-hero">
        <div style={css.container} className="home-hero-inner">
          <div className="home-hero-text">
            <p style={{ ...css.eyebrow, color: "#60a5fa", display: "flex", alignItems: "center" }}>
              <span className="home-hero-signal" aria-hidden="true">
                <span></span><span></span><span></span><span></span>
              </span>
              Édition Limitée 2026
            </p>
            <h1 className="home-hero-title">
              Son immersif,<br /><em className="home-hero-title-accent">liberté totale</em>
            </h1>
            <p className="home-hero-desc">
              Le casque Aura Zenith redéfinit l'expérience audio avec 40h d'autonomie, réduction de bruit active et son Hi-Res certifié.
            </p>
            <div className="home-hero-actions">
              <button style={css.btn("primary")} className="home-hero-btn" onClick={() => setPage("Produits")}>
                Voir nos produits
              </button>
              <button style={css.btn("secondary")} className="home-hero-btn home-hero-btn-secondary" onClick={() => setPage("À propos")}>
                Notre histoire
              </button>
            </div>
          </div>
          <div className="home-hero-visual">
            <div className="home-hero-photo-frame">
              <img
                src={HERO_PHOTO}
                alt="Casque Aura Zenith"
                className="home-hero-photo"
              />
              <span className="home-hero-chip home-hero-chip--top">
                <span className="home-hero-chip-dot" aria-hidden="true"></span>
                Hi-Res 24-bit
              </span>
              <span className="home-hero-chip home-hero-chip--bottom">
                <span className="home-hero-chip-dot" aria-hidden="true"></span>
                40h d'autonomie
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bannière lifestyle avec photo */}
      <div className="home-banner">
        <img src={BANNER_PHOTO} alt="" className="home-banner-img" aria-hidden="true" />
        <div className="home-banner-overlay"></div>
        <div className="home-banner-content">
          <p className="home-banner-quote">
            « Conçu pour disparaître — il ne reste que le son. »
          </p>
          <p className="home-banner-cite">L'équipe d'ingénierie Aura</p>
        </div>
      </div>

      {/* Features strip */}
      <div style={css.section("#ffffff")}>
        <div style={css.container}>
          <div style={css.grid4}>
            {FEATURES.map((f) => (
              <div key={f.title} style={css.card} className="home-feature-card">
                <div className="home-feature-icon">{f.icon}</div>
                <strong className="home-feature-title">{f.title}</strong>
                <span style={css.body}>{f.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
