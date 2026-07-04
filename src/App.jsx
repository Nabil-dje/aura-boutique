// App.jsx
import React, { useState } from 'react';
import Navbar        from './components/Navbar.jsx';
import Footer         from './components/Footer.jsx';
import HomePage       from './pages/HomePage.jsx';
import MonEspace      from './pages/MonEspace.jsx';
import AuthPage       from './pages/AuthPage.jsx';
import Produits       from './pages/Produits.jsx';
import APropos        from './pages/APropos.jsx';
import Contact        from './pages/Contact.jsx';
import ResetPassword  from './pages/ResetPassword.jsx';   // ← ajouté
import { useAuth } from './hooks/useAuth.jsx';
import ProductPage from './pages/ProductPage.jsx';
import './index.css';

export default function App() {
  const [page, setPage] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const { user } = useAuth();

  // Lien reçu par email : /reset-password/xxxxx → on court-circuite tout le reste
  const resetMatch = window.location.pathname.match(/^\/reset-password\/(.+)$/);
  if (resetMatch) {
    return (
      <ResetPassword
        token={resetMatch[1]}
        onDone={() => {
          window.history.replaceState({}, '', '/');
          window.location.reload();
        }}
      />
    );
  }

  function navigate(p) {
    if (p === 'Mon Espace' && !user) {
      setPage('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goToProduct(productId) {
    setSelectedProductId(productId);
    setPage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div>
      <Navbar page={page} setPage={navigate} />
      {page === 'home'       && <HomePage  setPage={navigate} />}
      {page === 'Mon Espace' && <MonEspace setPage={navigate} />}
      {page === 'auth'       && <AuthPage  setPage={navigate} />}
      {page === 'Produits'   && <Produits  setPage={navigate} goToProduct={goToProduct} />}
      {page === 'À propos'   && <APropos />}
      {page === 'Contact'    && <Contact />}
      {page === 'product'    && <ProductPage productId={selectedProductId} setPage={navigate} />}
      <Footer setPage={navigate} />
    </div>
  );
}