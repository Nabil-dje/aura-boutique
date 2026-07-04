# Aura — Boutique en ligne

Boutique e-commerce full-stack (casques audio) développée avec React et Node.js/Express, connectée à MongoDB.

## ✨ Fonctionnalités

- **Authentification** : inscription, connexion (JWT), mot de passe oublié par email
- **Catalogue produits** : recherche, filtres (catégorie, prix, stock), variantes (couleur, connecteur, garantie)
- **Panier** : ajout/modification/suppression, calcul automatique du total, propre à chaque utilisateur
- **Commandes** : validation du panier en commande, historique, annulation (avec remise en stock automatique)
- **Favoris** : ajout/retrait de produits favoris
- **Historique de consultation** : produits récemment vus
- **Avis clients** : notation et commentaires (réservé aux clients ayant reçu le produit)
- **Espace personnel** : gestion du profil, paramètres de notifications

## 🛠️ Stack technique

**Frontend**
- React
- CSS (styles maison, pas de framework CSS)

**Backend**
- Node.js / Express
- MongoDB / Mongoose
- JWT pour l'authentification
- bcrypt pour le hachage des mots de passe
- Nodemailer pour l'envoi d'emails (reset mot de passe)

## 📁 Structure du projet

```
├── backend/
│   ├── models/          # Schémas Mongoose (User, Product, Cart, Order, Favorite, Review, ProductView)
│   └── utils/           # Utilitaires (mailer, etc.)
├── src/                  (ou dossier frontend équivalent)
│   ├── components/       # Composants réutilisables (Navbar, Footer, HeadphoneSVG, Stars...)
│   ├── pages/            # Pages de l'application (Produits, MonEspace, AuthPage, ProductPage...)
│   ├── hooks/             # Hooks custom (useAuth)
│   └── styles/           # Thème et styles partagés
├── server.js             # Point d'entrée du serveur Express
└── .env                  # Variables d'environnement (non versionné)
```

## 🚀 Installation

### Prérequis
- Node.js (v18+)
- Une base MongoDB (locale ou Atlas)
- Un compte Gmail avec un mot de passe d'application (pour l'envoi d'emails)

### Étapes

1. **Cloner le repo**
   ```bash
   git clone https://github.com/TON_USERNAME/aura-boutique.git
   cd aura-boutique
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**

   Crée un fichier `.env` à la racine (voir `.env.example` si présent) avec :
   ```
   MONGO_URI=mongodb://localhost:27017/aura
   JWT_SECRET=une_chaine_secrete_longue_et_aleatoire
   PORT=3000
   CLIENT_URL=http://localhost:5173
   FRONTEND_URL=http://localhost:3000

   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=ton.email@gmail.com
   SMTP_PASS=ton_mot_de_passe_application_16_caracteres
   ```

   > 💡 Pour `SMTP_PASS`, Gmail exige un **mot de passe d'application** (pas ton mot de passe habituel). Active la validation en 2 étapes sur ton compte Google, puis génère-en un sur [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).

4. **Build du frontend**
   ```bash
   npm run build
   ```

5. **Lancer le serveur**
   ```bash
   node server.js
   ```

   L'application est accessible sur `http://localhost:3000`.

## 🔒 Sécurité

- Les mots de passe sont hachés avec bcrypt, jamais stockés en clair.
- Les tokens de réinitialisation de mot de passe sont hachés en base et expirent après 1 heure.
- Le fichier `.env` ne doit **jamais** être commité (voir `.gitignore`).

## 📄 Licence

Projet personnel — tous droits réservés.
