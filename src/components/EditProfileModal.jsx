// components/EditProfileModal.jsx
import { useState, useEffect } from 'react';
import { css } from '../styles/theme.js';
import { useAuth } from '../hooks/useAuth.jsx';
import './EditProfileModal.css';

export default function EditProfileModal({ isOpen, onClose, onUpdate }) {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });

  // Remplir le formulaire avec les données de l'utilisateur
  useEffect(() => {
    if (user && isOpen) {
      setForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        address: user.address || '',
        password: '',
        confirmPassword: '',
      });
    }
  }, [user, isOpen]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation du mot de passe si modifié
    if (form.password) {
      if (form.password.length < 8) {
        setError('Le mot de passe doit contenir au moins 8 caractères.');
        setLoading(false);
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError('Les mots de passe ne correspondent pas.');
        setLoading(false);
        return;
      }
    }

    try {
      // Préparer les données à envoyer
      const updates = {
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        address: form.address,
      };

      // Ajouter le mot de passe seulement s'il est rempli
      if (form.password) {
        updates.password = form.password;
      }

      // Si vous avez une route pour mettre à jour le profil (y compris mot de passe)
      // Ou séparez en deux appels
      const response = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Erreur lors de la mise à jour.');
      }

      const updatedUser = await response.json();
      setSuccess('Profil mis à jour avec succès !');
      
      // Mettre à jour le contexte user
      if (onUpdate) {
        onUpdate(updatedUser);
      }

      // Fermer le modal après 1.5 secondes
      setTimeout(() => {
        onClose();
        // Réinitialiser le formulaire
        setForm({
          firstName: '',
          lastName: '',
          phone: '',
          address: '',
          password: '',
          confirmPassword: '',
        });
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Gérer la fermeture du modal en cliquant sur l'overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Échapper avec la touche ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content" style={{
        maxWidth: '520px',
        maxHeight: '90vh',
        overflowY: 'auto',
      }}>
        <div className="modal-header">
          <h2 style={css.h2}>Modifier le profil</h2>
          <button 
            className="modal-close"
            onClick={onClose}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}>
          <div style={{
            background: '#f0f4ff',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#4b5563',
          }}>
            <p style={{ margin: 0 }}>
              📧 <strong>Email :</strong> {user?.email || ''}
              <br />
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                L'adresse email ne peut pas être modifiée.
              </span>
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Prénom *</label>
              <input
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="Votre prénom"
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Nom *</label>
              <input
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Votre nom"
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Téléphone</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="06 12 34 56 78"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Adresse</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Votre adresse complète"
              style={inputStyle}
            />
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #e4e2de', margin: '0.5rem 0' }} />

          <div>
            <label style={labelStyle}>Nouveau mot de passe</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Laissez vide pour ne pas modifier"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Confirmer le mot de passe</label>
            <input
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirmez votre mot de passe"
              style={inputStyle}
              disabled={!form.password}
            />
          </div>

          {error && (
            <div style={{
              background: '#fee2e2',
              color: '#991b1b',
              border: '1px solid #fca5a5',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '13px',
            }}>
              ❌ {error}
            </div>
          )}

          {success && (
            <div style={{
              background: '#dcfce7',
              color: '#166534',
              border: '1px solid #86efac',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '13px',
            }}>
              ✅ {success}
            </div>
          )}

          <div style={{
            display: 'flex',
            gap: '0.75rem',
            marginTop: '0.5rem',
          }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                ...css.btn('secondary'),
                flex: 1,
                justifyContent: 'center',
              }}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                ...css.btn('primary'),
                flex: 2,
                justifyContent: 'center',
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Mise à jour...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: '600',
  color: '#6b6b6b',
  marginBottom: '5px',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #e4e2de',
  borderRadius: '8px',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'inherit',
  background: '#fafafa',
  color: '#1a1a1a',
  transition: 'border-color 0.15s',
};