// backend/models/Favorite.js
const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    productPrice: { type: Number, required: true },
    color: { type: String, default: '#2563eb' },
  },
  { timestamps: true }
);

// Empêcher les doublons de favoris
favoriteSchema.index({ userId: 1, productId: 1 }, { unique: true });

// Méthode pour ajouter un favori
favoriteSchema.statics.addFavorite = async function(userId, product) {
  const existing = await this.findOne({ userId, productId: product._id });
  if (existing) {
    throw new Error('Déjà en favori');
  }
  
  return this.create({
    userId,
    productId: product._id,
    productName: product.name,
    productPrice: product.price,
    color: product.color || '#2563eb'
  });
};

// Méthode pour supprimer un favori
favoriteSchema.statics.removeFavorite = async function(userId, productId) {
  const result = await this.findOneAndDelete({ userId, productId });
  if (!result) {
    throw new Error('Favori non trouvé');
  }
  return result;
};

// Méthode pour récupérer les favoris d'un utilisateur
favoriteSchema.statics.getFavorites = async function(userId) {
  const favorites = await this.find({ userId }).sort({ createdAt: -1 });
  return favorites.map(f => ({
    name: f.productName,
    price: `${f.productPrice} €`,
    color: f.color,
    id: f._id,
    productId: f.productId
  }));
};

module.exports = mongoose.model('Favorite', favoriteSchema);