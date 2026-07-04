import { useState } from 'react';
import { css, T } from '../styles/theme.js';
import { useAuth } from '../hooks/useAuth.jsx';

export default function AuthPage({ setPage }) {
  const { login, register, forgotPassword } = useAuth();

  const [mode, setMode]       = useState('login');   // 'login' | 'register' | 'forgot'
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: '',
    lastName:  '',
    email:     '',
    password:  '',
  });

  const [forgotEmail, setForgotEmail] = useState('');

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  }

  function switchMode(m) {
    setMode(m);
    setError('');
    setSuccess('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      setPage('Mon Espace');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await forgotPassword(forgotEmail);
      setSuccess(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      ...css.section(T.cream),
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{
        ...css.card,
        width: '100%',
        maxWidth: 420,
        padding: '2.5rem',
      }}>

        {/* Logo / titre */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <p style={css.eyebrow}>Aura</p>
          <h1 style={{ ...css.h2, marginTop: 4 }}>
            {mode === 'login' && 'Connexion'}
            {mode === 'register' && 'Créer un compte'}
            {mode === 'forgot' && 'Mot de passe oublié'}
          </h1>
        </div>

        {/* Tabs login / register — masqués en mode "forgot" */}
        {mode !== 'forgot' && (
          <div style={{
            display: 'flex',
            background: '#f3f4f6',
            borderRadius: 8,
            padding: 4,
            marginBottom: '1.75rem',
            gap: 4,
          }}>
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                style={{
                  flex: 1,
                  padding: '8px 0',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 13,
                  transition: 'all 0.15s',
                  background: mode === m ? '#ffffff' : 'transparent',
                  color:      mode === m ? '#1a1a1a' : '#6b6b6b',
                  boxShadow:  mode === m ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {m === 'login' ? 'Se connecter' : 'S\'inscrire'}
              </button>
            ))}
          </div>
        )}

        {/* Formulaire mot de passe oublié */}
        {mode === 'forgot' ? (
          success ? (
            <div>
              <p style={{ ...css.body, textAlign: 'center', marginBottom: '1.5rem' }}>{success}</p>
              <button
                onClick={() => switchMode('login')}
                style={{ ...css.btn('primary'), width: '100%', justifyContent: 'center' }}
              >
                Retour à la connexion
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p style={{ ...css.body, fontSize: 13, marginTop: 0 }}>
                Entrez votre email, vous recevrez un lien pour réinitialiser votre mot de passe.
              </p>
              <div>
                <label style={labelStyle}>Email</label>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="marie@exemple.fr"
                  required
                  style={inputStyle}
                />
              </div>

              {error && (
                <div style={{ background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{ ...css.btn('primary'), width: '100%', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
              >
                {loading ? 'Envoi…' : 'Envoyer le lien'}
              </button>

              <p style={{ textAlign: 'center', fontSize: 13, color: '#6b6b6b', margin: 0 }}>
                <span onClick={() => switchMode('login')} style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}>
                  ← Retour à la connexion
                </span>
              </p>
            </form>
          )
        ) : (
          /* Formulaire login / register */
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {mode === 'register' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={labelStyle}>Prénom</label>
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="Marie"
                    required
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Nom</label>
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Dupont"
                    required
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={labelStyle}>Email</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="marie@exemple.fr"
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Mot de passe</label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder={mode === 'register' ? '8 caractères minimum' : '••••••••'}
                required
                style={inputStyle}
              />
            </div>

            {mode === 'login' && (
              <p style={{ textAlign: 'right', margin: 0 }}>
                <span
                  onClick={() => switchMode('forgot')}
                  style={{ color: '#2563eb', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                >
                  Mot de passe oublié ?
                </span>
              </p>
            )}

            {error && (
              <div style={{
                background: '#fee2e2',
                color: '#991b1b',
                border: '1px solid #fca5a5',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 13,
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                ...css.btn('primary'),
                width: '100%',
                justifyContent: 'center',
                marginTop: 4,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading
                ? 'Chargement…'
                : mode === 'login' ? 'Se connecter' : 'Créer mon compte'
              }
            </button>
          </form>
        )}

        {/* Lien alternatif */}
        {mode !== 'forgot' && (
          <p style={{ textAlign: 'center', fontSize: 13, color: '#6b6b6b', marginTop: '1.25rem' }}>
            {mode === 'login' ? 'Pas encore de compte ? ' : 'Déjà un compte ? '}
            <span
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}
            >
              {mode === 'login' ? 'S\'inscrire' : 'Se connecter'}
            </span>
          </p>
        )}

      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  color: '#6b6b6b',
  marginBottom: 5,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #e4e2de',
  borderRadius: 8,
  fontSize: 14,
  outline: 'none',
  fontFamily: 'inherit',
  background: '#fafafa',
  color: '#1a1a1a',
  transition: 'border-color 0.15s',
};