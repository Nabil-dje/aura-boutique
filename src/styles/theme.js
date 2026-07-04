// ─────────────────────────────────────────────
//  DESIGN TOKENS — couleurs partagées dans toute l'app
// ─────────────────────────────────────────────
export const T = {
  black:   "#0a0a0a",
  white:   "#ffffff",
  cream:   "#f8f6f2",
  ink:     "#1a1a1a",
  muted:   "#6b6b6b",
  subtle:  "#9e9e9e",
  border:  "#e4e2de",
  accent:  "#2563eb",
  accentL: "#eff4ff",
  success: "#16a34a",
  warn:    "#d97706",
  danger:  "#dc2626",
};

// ─────────────────────────────────────────────
//  HELPERS DE STYLE DYNAMIQUES
//  (ceux qui dépendent d'une variable -> restent en JS,
//   les styles statiques sont passés dans les fichiers .css)
// ─────────────────────────────────────────────
export const css = {
  page: {
    minHeight: "100vh",
    background: T.cream,
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
    color: T.ink,
  },
  container: {
    maxWidth: 1100,
    margin: "0 auto",
    padding: "0 1.5rem",
  },
  section: (bg = T.white) => ({
    background: bg,
    padding: "4rem 0",
  }),
  card: {
    background: T.white,
    border: `1px solid ${T.border}`,
    borderRadius: 14,
    padding: "1.5rem",
  },
  btn: (variant = "primary") => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "10px 20px",
    borderRadius: 10,
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
    border: variant === "primary" ? "none" : `1.5px solid ${T.border}`,
    background: variant === "primary" ? T.accent : T.white,
    color: variant === "primary" ? T.white : T.ink,
    transition: "all .15s",
  }),
  tag: (color = T.accent) => ({
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.04em",
    background: color === T.accent ? T.accentL : "#fef3c7",
    color: color === T.accent ? T.accent : "#92400e",
    textTransform: "uppercase",
  }),
  h1: {
    fontSize: "clamp(2rem, 4vw, 3rem)",
    fontWeight: 800,
    letterSpacing: "-1px",
    lineHeight: 1.15,
    margin: "0 0 1rem",
    color: T.ink,
  },
  h2: {
    fontSize: "clamp(1.4rem, 3vw, 2rem)",
    fontWeight: 700,
    letterSpacing: "-0.5px",
    margin: "0 0 0.5rem",
    color: T.ink,
  },
  h3: { fontSize: 17, fontWeight: 700, margin: "0 0 6px", color: T.ink },
  body: { fontSize: 15, lineHeight: 1.7, color: T.muted },
  grid2: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "1.5rem",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1.25rem",
  },
  grid4: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "1rem",
  },
  divider: {
    border: "none",
    borderTop: `1px solid ${T.border}`,
    margin: "2rem 0",
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    color: T.accent,
    marginBottom: 10,
  },
};
