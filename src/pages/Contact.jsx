import { useState } from 'react';
import { css, T } from '../styles/theme.js';
import { FAQ_ITEMS } from '../data/faq.js';
import './Contact.css';

const SOCIALS = [
  { name: "Facebook",  icon: "f", color: "#1877f2" },
  { name: "Instagram", icon: "ig", color: "#e1306c" },
  { name: "LinkedIn",  icon: "in", color: "#0077b5" },
  { name: "X",         icon: "𝕏", color: "#000000" },
];

const COORDS = [
  { icon: "📍", title: "Adresse", val: "24 Rue de la Paix, 69001 Lyon, France" },
  { icon: "✉️", title: "Email",   val: "hello@aura-audio.com" },
  { icon: "📞", title: "Téléphone", val: "+33 4 72 00 00 00" },
  { icon: "🕐", title: "Horaires", val: "Lun–Ven 9h–18h30 · Sam 10h–16h" },
];

export default function Contact() {
  const [form, setForm]       = useState({ nom: "", prenom: "", email: "", tel: "", sujet: "", msg: "" });
  const [sent, setSent]       = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  function handleSubmit() {
    if (!form.email || !form.msg) return;
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ nom: "", prenom: "", email: "", tel: "", sujet: "", msg: "" });
  }

  const inp = (field, placeholder, type = "text") => (
    <input
      className="contact-input"
      type={type}
      placeholder={placeholder}
      value={form[field]}
      onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
    />
  );

  return (
    <div style={{ minHeight: "80vh" }}>
      {/* Hero */}
      <div className="contact-hero">
        <div style={css.container}>
          <p style={{ ...css.eyebrow, color: "#60a5fa" }}>Nous sommes là pour vous</p>
          <h1 style={css.h1} className="contact-hero-title">Contactez-nous</h1>
          <p className="contact-hero-desc">Notre équipe répond en moins de 2 heures en jours ouvrés.</p>
        </div>
      </div>

      <div style={css.section(T.cream)}>
        <div style={css.container}>
          <div className="contact-layout">

            {/* Formulaire */}
            <div style={css.card}>
              <h2 style={{ ...css.h2, marginBottom: "1.5rem" }}>Envoyer un message</h2>
              {sent && (
                <div className="contact-success">
                  ✓ Message envoyé ! Nous vous répondrons sous 2h.
                </div>
              )}
              <div className="contact-form-row">
                <div><label className="contact-field-label">Nom</label>{inp("nom", "Benali")}</div>
                <div><label className="contact-field-label">Prénom</label>{inp("prenom", "Karim")}</div>
              </div>
              <div className="contact-form-row">
                <div><label className="contact-field-label">Email *</label>{inp("email", "karim@email.com", "email")}</div>
                <div><label className="contact-field-label">Téléphone</label>{inp("tel", "+213 555 ...")}</div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label className="contact-field-label">Sujet</label>
                <select
                  className="contact-select"
                  value={form.sujet}
                  onChange={(e) => setForm((f) => ({ ...f, sujet: e.target.value }))}
                >
                  <option value="">Choisir un sujet...</option>
                  <option>Commande et livraison</option>
                  <option>Retour et remboursement</option>
                  <option>Garantie et SAV</option>
                  <option>Question produit</option>
                  <option>Autre</option>
                </select>
              </div>
              <div style={{ marginBottom: 20 }}>
                <label className="contact-field-label">Message *</label>
                <textarea
                  className="contact-textarea"
                  placeholder="Décrivez votre demande en détail..."
                  value={form.msg}
                  onChange={(e) => setForm((f) => ({ ...f, msg: e.target.value }))}
                  rows={5}
                />
              </div>
              <button style={css.btn("primary")} className="contact-submit-btn" onClick={handleSubmit}>
                Envoyer le message →
              </button>
            </div>

            {/* Coordonnées */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div style={css.card}>
                <h3 style={{ ...css.h3, marginBottom: 16 }}>Nos coordonnées</h3>
                {COORDS.map((c) => (
                  <div key={c.title} className="contact-coords-row">
                    <span className="contact-coords-icon">{c.icon}</span>
                    <div>
                      <p className="contact-coords-label">{c.title}</p>
                      <p className="contact-coords-value">{c.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Map placeholder */}
              <div style={css.card} className="contact-map-placeholder">
                <div className="contact-map-icon">🗺️</div>
                <p className="contact-map-text">Carte Google Maps — disponible prochainement</p>
              </div>

              {/* Réseaux sociaux */}
              <div style={css.card}>
                <h3 style={{ ...css.h3, marginBottom: 12 }}>Réseaux sociaux</h3>
                <div className="contact-socials">
                  {SOCIALS.map((s) => (
                    <a key={s.name} href="#" title={s.name} className="contact-social-link"
                      style={{ background: `${s.color}15`, color: s.color, border: `1px solid ${s.color}30` }}>
                      {s.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div style={{ marginTop: "2.5rem" }}>
            <h2 style={{ ...css.h2, marginBottom: "1.25rem" }}>Questions fréquentes</h2>
            <div className="contact-faq-list">
              {FAQ_ITEMS.map((item, i) => (
                <div key={i} style={css.card} className="contact-faq-item">
                  <button
                    className="contact-faq-question"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    {item.q}
                    <span className={`contact-faq-plus${openFaq === i ? " open" : ""}`}>+</span>
                  </button>
                  {openFaq === i && (
                    <div className="contact-faq-answer">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
