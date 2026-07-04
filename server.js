const dotenv = require('dotenv');
dotenv.config();
const express  = require('express');
const path     = require('path');
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const cors     = require('cors');
const User = require('./backend/models/User');
const app  = express();
const PORT = process.env.PORT || 3000;
const Order = require('./backend/models/Order');
const Product = require('./backend/models/Product');
const ProductView = require('./backend/models/ProductView');
const Favorite = require('./backend/models/Favorite');
const Cart = require('./backend/models/Cart');
const Review = require('./backend/models/Review');
const crypto = require('crypto');
const { sendResetPasswordEmail } = require('./backend/utils/mailer');



// ── Connexion MongoDB ───────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => { console.log('✅ MongoDB connecté'); })
  .catch((err) => { console.error('❌ MongoDB erreur :', err); process.exit(1); });



// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

// Middleware auth : vérifie le JWT dans Authorization: Bearer <token>
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer '))
    return res.status(401).json({ message: 'Token manquant.' });

  const token = header.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Token invalide ou expiré.' });
  }
}

// ── Routes AUTH ─────────────────────────────────────────────

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password)
      return res.status(400).json({ message: 'Tous les champs sont requis.' });

    if (password.length < 8)
      return res.status(400).json({ message: 'Mot de passe : 8 caractères minimum.' });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(409).json({ message: 'Un compte existe déjà avec cet email.' });

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ firstName, lastName, email, password: hash });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id:        user._id,
        firstName: user.firstName,
        lastName:  user.lastName,
        email:     user.email,
      },
    });
  } catch (err) {
    console.error('register error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email et mot de passe requis.' });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: 'Identifiants incorrects.' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(401).json({ message: 'Identifiants incorrects.' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id:        user._id,
        firstName: user.firstName,
        lastName:  user.lastName,
        email:     user.email,
      },
    });
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// GET /api/auth/me  (protégé) → profil complet de l'utilisateur connecté
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// PUT /api/auth/me  (protégé) → modifier le profil
app.put('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const { firstName, lastName, phone, address } = req.body;
    const updates = {};
    if (firstName) updates.firstName = firstName;
    if (lastName)  updates.lastName  = lastName;
    if (phone  !== undefined) updates.phone   = phone;
    if (address !== undefined) updates.address = address;

    const user = await User
      .findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true })
      .select('-password');

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// POST /api/auth/forgot-password — envoie l'email de reset
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email requis.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Réponse identique que l'utilisateur existe ou non (évite de révéler quels emails sont inscrits)
    const genericResponse = { message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.' };

    if (!user) {
      return res.json(genericResponse);
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 heure
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${rawToken}`;

    try {
      await sendResetPasswordEmail(user.email, resetUrl);
    } catch (mailErr) {
      console.error('Erreur envoi email:', mailErr);
      // On ne bloque pas la réponse : l'utilisateur ne doit pas savoir si l'envoi a échoué côté serveur
    }

    res.json(genericResponse);
  } catch (err) {
    console.error('forgot-password error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// POST /api/auth/reset-password/:token — définit le nouveau mot de passe
app.post('/api/auth/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères.' });
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Lien invalide ou expiré. Veuillez refaire une demande.' });
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: 'Mot de passe réinitialisé avec succès. Vous pouvez vous connecter.' });
  } catch (err) {
    console.error('reset-password error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// ── Routes existantes ───────────────────────────────────────

// POST /api/order  → reçoit une commande depuis React
app.post('/api/order', authMiddleware, async (req, res) => {
  const { productId, color, connector, warranty, quantity } = req.body;

  if (!productId || !quantity || quantity < 1)
    return res.status(400).json({ success: false, message: 'Données manquantes.' });

  // TODO : sauvegarder la commande en BDD et l'associer à req.user.id
  console.log(`📦 Commande de ${req.user.id} :`, req.body);

  res.status(200).json({
    success: true,
    message: 'Commande reçue avec succès !',
    orderId: `ORD-${Date.now()}`,
  });
});

// GET /api/product/:id  → données du produit
app.get('/api/product/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produit non trouvé.' });
    res.json(product.toFrontend());
  } catch (err) {
    console.error('product detail error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// ── Routes USER DATA ───────────────────────────────────────
// GET /api/products → Récupère tous les produits
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error('products error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});


// GET /api/recent-views → Récupère les produits récemment consultés
app.get('/api/recent-views', authMiddleware, async (req, res) => {
  try {
    const views = await ProductView.find({ userId: req.user.id })
      .sort({ viewedAt: -1 })
      .limit(10);
    
    const formattedViews = views.map(v => ({
      name: v.productName,
      price: `${v.productPrice} €`,
      color: v.color,
    }));
    
    res.json(formattedViews);
  } catch (err) {
    console.error('recent views error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// POST /api/recent-views → Ajoute un produit aux récents consultations
app.post('/api/recent-views', authMiddleware, async (req, res) => {
  try {
    const { productId, productName, productPrice, color } = req.body;
    
    if (!productId || !productName) {
      return res.status(400).json({ message: 'Données manquantes.' });
    }
    
    // Supprimer les anciennes entrées du même produit pour garder la plus récente
    await ProductView.deleteMany({ 
      userId: req.user.id, 
      productId: productId 
    });
    
    const view = await ProductView.create({
      userId: req.user.id,
      productId,
      productName,
      productPrice: productPrice || 349,
      color: color || '#2563eb',
    });
    
    // Garder seulement les 20 derniers pour chaque utilisateur
    const count = await ProductView.countDocuments({ userId: req.user.id });
    if (count > 20) {
      const oldest = await ProductView.find({ userId: req.user.id })
        .sort({ viewedAt: 1 })
        .limit(count - 20);
      
      await ProductView.deleteMany({ 
        _id: { $in: oldest.map(o => o._id) } 
      });
    }
    
    res.status(201).json(view);
  } catch (err) {
    console.error('add recent view error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// GET /api/favorites → Récupère les favoris de l'utilisateur
app.get('/api/favorites', authMiddleware, async (req, res) => {
  try {
    const favorites = await Favorite.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    
    const formattedFavorites = favorites.map(f => ({
      name: f.productName,
      price: `${f.productPrice} €`,
      color: f.color,
      id: f._id,
    }));
    
    res.json(formattedFavorites);
  } catch (err) {
    console.error('favorites error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// POST /api/favorites → Ajoute un favori
app.post('/api/favorites', authMiddleware, async (req, res) => {
  try {
    const { productId, productName, productPrice, color } = req.body;
    
    if (!productId || !productName) {
      return res.status(400).json({ message: 'Données manquantes.' });
    }
    
    // Vérifier si déjà en favori
    const existing = await Favorite.findOne({ 
      userId: req.user.id, 
      productId: productId 
    });
    
    if (existing) {
      return res.status(409).json({ message: 'Déjà en favori.' });
    }
    
    const favorite = await Favorite.create({
      userId: req.user.id,
      productId,
      productName,
      productPrice: productPrice || 349,
      color: color || '#2563eb',
    });
    
    res.status(201).json(favorite);
  } catch (err) {
    console.error('add favorite error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// DELETE /api/favorites/:productId → Supprime un favori
app.delete('/api/favorites/:productId', authMiddleware, async (req, res) => {
  try {
    const result = await Favorite.findOneAndDelete({ 
      userId: req.user.id, 
      productId: req.params.productId 
    });
    
    if (!result) {
      return res.status(404).json({ message: 'Favori non trouvé.' });
    }
    
    res.json({ message: 'Favori supprimé avec succès.' });
  } catch (err) {
    console.error('delete favorite error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// PUT /api/settings → Met à jour les paramètres de l'utilisateur
app.put('/api/settings', authMiddleware, async (req, res) => {
  try {
    const { notificationsEmail, notificationsSms, newsletterAura, offrePartenaires } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable.' });
    }
    
    // Mettre à jour les paramètres
    if (notificationsEmail !== undefined) user.settings.notificationsEmail = notificationsEmail;
    if (notificationsSms !== undefined) user.settings.notificationsSms = notificationsSms;
    if (newsletterAura !== undefined) user.settings.newsletterAura = newsletterAura;
    if (offrePartenaires !== undefined) user.settings.offrePartenaires = offrePartenaires;
    
    await user.save();
    
    res.json({ 
      message: 'Paramètres mis à jour avec succès.', 
      settings: user.settings 
    });
  } catch (err) {
    console.error('settings error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// GET /api/settings → Récupère les paramètres de l'utilisateur
app.get('/api/settings', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('settings');
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable.' });
    }
    
    res.json(user.settings || {});
  } catch (err) {
    console.error('get settings error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// PUT /api/auth/password → Mettre à jour le mot de passe
app.put('/api/auth/password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Mot de passe actuel et nouveau mot de passe requis.' });
    }
    
    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
    }
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable.' });
    }
    
    // Vérifier le mot de passe actuel
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Mot de passe actuel incorrect.' });
    }
    
    // Mettre à jour le mot de passe
    const hash = await bcrypt.hash(newPassword, 12);
    user.password = hash;
    await user.save();
    
    res.json({ message: 'Mot de passe mis à jour avec succès.' });
  } catch (err) {
    console.error('password update error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// GET /api/cart → Récupère le panier de l'utilisateur
app.get('/api/cart', authMiddleware, async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id });
    
    if (!cart) {
      // Créer un panier vide si inexistant
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }
    
    res.json({
      items: cart.items,
      total: cart.total,
      count: cart.items.reduce((sum, item) => sum + item.quantity, 0)
    });
  } catch (err) {
    console.error('cart error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});
// post /api/cart/add → ajoute un produit au panier 
app.post('/api/cart/add', authMiddleware, async (req, res) => {
  try {
    const { productId, quantity = 1, colorId, connectorId, warrantyId } = req.body;
    if (!productId) return res.status(400).json({ message: 'ID produit requis.' });

    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      try {
        cart = await Cart.create({ userId: req.user.id, items: [], total: 0 });
      } catch (createErr) {
        if (createErr.code === 11000) cart = await Cart.findOne({ userId: req.user.id });
        else throw createErr;
      }
    }

    await cart.addItem(productId, quantity, { colorId, connectorId, warrantyId });
    const finalCart = await Cart.findOne({ userId: req.user.id });

    res.json({
      success: true,
      message: 'Produit ajouté au panier',
      cart: {
        items: finalCart.items,
        total: finalCart.total,
        count: finalCart.getItemCount()
      }
    });
  } catch (err) {
    console.error('❌ Erreur cart/add:', err);
    if (err.message === 'Produit non trouvé' || err.message.includes('Stock insuffisant')) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
});

// DELETE /api/cart/remove/:productId → Supprime un produit du panier
app.delete('/api/cart/remove/:productId', authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: 'Panier non trouvé.' });
    }
    
    await cart.removeItem(req.params.productId);
    
    res.json({
      success: true,
      message: 'Produit retiré du panier',
      cart: {
        items: cart.items,
        total: cart.total,
        count: cart.items.reduce((sum, item) => sum + item.quantity, 0)
      }
    });
  } catch (err) {
    console.error('remove from cart error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// PUT /api/cart/update/:productId → Met à jour la quantité d'un produit
app.put('/api/cart/update/:productId', authMiddleware, async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ userId: req.user.id });
    
    if (!cart) {
      return res.status(404).json({ message: 'Panier non trouvé.' });
    }
    
    const item = cart.items.find(
      item => item.productId.toString() === req.params.productId
    );
    
    if (!item) {
      return res.status(404).json({ message: 'Produit non trouvé dans le panier.' });
    }
    
    if (quantity <= 0) {
      await cart.removeItem(req.params.productId);
    } else {
      item.quantity = quantity;
      await cart.save();
    }
    
    res.json({
      success: true,
      message: 'Quantité mise à jour',
      cart: {
        items: cart.items,
        total: cart.total,
        count: cart.items.reduce((sum, item) => sum + item.quantity, 0)
      }
    });
  } catch (err) {
    console.error('update cart error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// POST /api/cart/clear → Vide le panier
app.post('/api/cart/clear', authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (cart) {
      await cart.clear();
    }
    
    res.json({
      success: true,
      message: 'Panier vidé',
      cart: { items: [], total: 0, count: 0 }
    });
  } catch (err) {
    console.error('clear cart error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// ── Routes COMMANDES ──────────────────────────────────────

// POST /api/orders → Crée une commande à partir du panier
app.post('/api/orders', authMiddleware, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod, deliveryNotes } = req.body;
    
    // Récupérer le panier
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Panier vide.' });
    }
    
    // Vérifier les stocks
    for (const item of cart.items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ 
          message: `Produit ${item.name} non trouvé.` 
        });
      }
      if (!product.inStock || product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Stock insuffisant pour ${product.name}.` 
        });
      }
    }
    
    // Créer la commande
    const order = await Order.create({
      userId: req.user.id,
      items: cart.items.map(item => ({
        productId: item.productId,
        productName: item.name,
        quantity: item.quantity,
        price: item.price,
        color: item.color,
        connector: item.connector,   
        warranty: item.warranty,    
        totalPrice: item.price * item.quantity
      })),
      total: cart.total,
      shippingAddress: shippingAddress || {},
      paymentMethod: paymentMethod || 'Carte bancaire',
      deliveryNotes: deliveryNotes || '',
      status: 'Confirmée',
      paymentStatus: 'Payé'
    });
    
    // Réduire les stocks
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      });
    }
    
    // Vider le panier
    await cart.clear();
    
    res.status(201).json({
      success: true,
      message: 'Commande créée avec succès !',
      order: order.toJSON()
    });
  } catch (err) {
    console.error('create order error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// GET /api/orders → Récupère toutes les commandes de l'utilisateur
app.get('/api/orders', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    
    const formattedOrders = orders.map(order => order.toJSON());
    res.json(formattedOrders);
  } catch (err) {
    console.error('orders error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// GET /api/orders/:id → Récupère une commande spécifique
app.get('/api/orders/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée.' });
    }
    
    res.json(order);
  } catch (err) {
    console.error('order detail error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// PUT /api/orders/:id/cancel → Annule une commande
app.put('/api/orders/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });
    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée.' });
    }
    await order.cancel();
    res.json({
      success: true,
      message: 'Commande annulée avec succès.',
      order: order.toJSON()
    });
  } catch (err) {
    console.error('cancel order error:', err);
    if (err.message.includes('annulée') || err.message.includes('annulée')) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// GET /api/products/:id/reviews — avis publics d'un produit
app.get('/api/products/:id/reviews', async (req, res) => {
  try {
    const reviews = await Review.getForProduct(req.params.id);
    res.json(reviews);
  } catch (err) {
    console.error('reviews error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// GET /api/products/:id/can-review — l'utilisateur connecté peut-il laisser un avis ?
app.get('/api/products/:id/can-review', authMiddleware, async (req, res) => {
  try {
    const result = await Review.canReview(req.user.id, req.params.id);
    res.json(result);
  } catch (err) {
    console.error('can-review error:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// POST /api/products/:id/reviews — laisser un avis
app.post('/api/products/:id/reviews', authMiddleware, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Note invalide (1 à 5).' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Commentaire requis.' });
    }

    const check = await Review.canReview(req.user.id, req.params.id);
    if (!check.canReview) {
      const msg = check.reason === 'already_reviewed'
        ? 'Vous avez déjà laissé un avis pour ce produit.'
        : 'Vous devez avoir reçu ce produit pour laisser un avis.';
      return res.status(400).json({ message: msg });
    }

    const user = await User.findById(req.user.id);
    const review = await Review.addReview(
      req.user.id,
      `${user.firstName} ${user.lastName[0]}.`,
      req.params.id,
      check.orderId,
      rating,
      comment.trim()
    );

    res.json({ success: true, review });
  } catch (err) {
    console.error('add review error:', err);
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Vous avez déjà laissé un avis pour ce produit.' });
    }
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

// Fallback : renvoie index.html pour le routage React
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// ── Démarrage ───────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Serveur démarré → http://localhost:${PORT}`);
});