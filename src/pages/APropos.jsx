import { css, T } from '../styles/theme.js';
import HeadphoneSVG from '../components/HeadphoneSVG.jsx';
import { TEAM, STATS, VALUES, ADVANTAGES } from '../data/team.js';
import './APropos.css';

export default function APropos() {
  return (
    <div style={{ minHeight: "80vh" }}>
      {/* Hero */}
      <div className="apropos-hero">
        <div style={css.container}>
          <div className="apropos-hero-logo">
            AUR<span className="apropos-hero-logo-accent">A</span>
          </div>
          <h1 style={css.h1} className="apropos-hero-title">
            L'art du son, au bout des doigts
          </h1>
          <p className="apropos-hero-desc">
            Depuis 2019, Aura réinvente l'expérience audio avec une obsession : vous offrir le meilleur son possible.
          </p>
        </div>
      </div>

      {/* Notre histoire */}
      <div style={css.section(T.white)}>
        <div style={css.container} className="apropos-story-grid">
          <div>
            <p style={css.eyebrow}>Notre histoire</p>
            <h2 style={css.h2}>Né d'une passion, bâti sur l'expertise</h2>
            <p style={css.body}>
              En 2019, Sofia et Lucas — deux ingénieurs du son frustrés par la médiocrité des casques grand public — ont décidé de prendre les choses en main. Dans un petit atelier à Lyon, ils ont commencé à assembler des prototypes en combinant des drivers haute fidélité avec un design épuré.
            </p>
            <p style={{ ...css.body, marginTop: 12 }}>
              Deux ans plus tard, le Aura Zenith naissait — et s'écoulait à 10 000 unités en 48 heures. Aujourd'hui, Aura compte 80 collaborateurs et distribue ses produits dans 28 pays, sans jamais compromettre la qualité qui a fait sa réputation.
            </p>
          </div>
          <div className="apropos-story-visual">
            <div className="apropos-story-visual-box">
              <HeadphoneSVG color={T.accent} size={180} />
              <p className="apropos-story-caption">Aura Zenith · 2021</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mission */}
      <div style={css.section(T.cream)}>
        <div style={css.container} className="apropos-mission">
          <p style={css.eyebrow}>Notre mission</p>
          <h2 style={css.h2}>Démocratiser l'audio haute fidélité</h2>
          <p style={{ ...css.body, fontSize: 17 }}>
            Nous croyons que tout le monde mérite d'entendre la musique telle qu'elle a été créée — avec toute la profondeur, la chaleur et la précision que l'artiste a voulu transmettre. Notre mission est de rendre cela accessible, sans compromis sur la qualité ni sur le design.
          </p>
        </div>
      </div>

      {/* Valeurs */}
      <div style={css.section(T.white)}>
        <div style={css.container}>
          <p style={css.eyebrow} className="apropos-eyebrow-center">Ce qui nous guide</p>
          <h2 style={css.h2} className="apropos-section-title">Nos valeurs</h2>
          <div style={css.grid3}>
            {VALUES.map((v) => (
              <div key={v.title} style={css.card} className="apropos-value-card">
                <div className="apropos-value-icon">{v.icon}</div>
                <h3 style={css.h3}>{v.title}</h3>
                <p style={{ ...css.body, fontSize: 13, marginTop: 4 }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pourquoi Aura */}
      <div style={css.section(T.cream)}>
        <div style={css.container}>
          <p style={css.eyebrow} className="apropos-eyebrow-center">Nos avantages</p>
          <h2 style={css.h2} className="apropos-section-title">Pourquoi choisir Aura ?</h2>
          <div style={css.grid2}>
            {ADVANTAGES.map((a) => (
              <div key={a.title} className="apropos-advantage-row">
                <div className="apropos-advantage-icon">{a.icon}</div>
                <div>
                  <h3 style={{ ...css.h3, marginBottom: 4 }}>{a.title}</h3>
                  <p style={{ ...css.body, fontSize: 14 }}>{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="apropos-stats-section">
        <div style={css.container}>
          <div style={css.grid4}>
            {STATS.map((s) => (
              <div key={s.label} className="apropos-stat">
                <p className="apropos-stat-value">{s.value}</p>
                <p className="apropos-stat-label">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Équipe */}
      <div style={css.section(T.white)}>
        <div style={css.container}>
          <p style={css.eyebrow} className="apropos-eyebrow-center">Les visages derrière Aura</p>
          <h2 style={css.h2} className="apropos-section-title">Notre équipe</h2>
          <div className="apropos-team-grid">
            {TEAM.map((m) => (
              <div key={m.name} className="apropos-team-member">
                <div className="apropos-team-avatar" style={{ background: `${m.color}20`, color: m.color, border: `2px solid ${m.color}30` }}>
                  {m.initials}
                </div>
                <p className="apropos-team-name">{m.name}</p>
                <p className="apropos-team-role">{m.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
