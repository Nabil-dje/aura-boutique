// backend/models/ProductView.js
const mongoose = require('mongoose');

const productViewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    productPrice: { type: Number, required: true },
    color: { type: String, default: '#2563eb' },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Index pour accélérer les requêtes par utilisateur
productViewSchema.index({ userId: 1, viewedAt: -1 });
productViewSchema.index({ userId: 1, productId: 1 });

// Méthode pour ajouter une vue
productViewSchema.statics.addView = async function(userId, product) {
  // Supprimer les anciennes entrées du même produit
  await this.deleteMany({ userId, productId: product._id });
  
  // Créer la nouvelle vue
  const view = await this.create({
    userId,
    productId: product._id,
    productName: product.name,
    productPrice: product.price,
    color: product.color || '#2563eb'
  });
  
  // Garder seulement les 20 dernières pour chaque utilisateur
  const count = await this.countDocuments({ userId });
  if (count > 20) {
    const oldest = await this.find({ userId })
      .sort({ viewedAt: 1 })
      .limit(count - 20);
    
    await this.deleteMany({ 
      _id: { $in: oldest.map(o => o._id) } 
    });
  }
  
  return view;
};

// Méthode pour récupérer les vues récentes d'un utilisateur
productViewSchema.statics.getRecentViews = async function(userId, limit = 10) {
  const views = await this.find({ userId })
    .sort({ viewedAt: -1 })
    .limit(limit);
  
  return views.map(v => ({
    name: v.productName,
    price: `${v.productPrice} €`,
    color: v.color,
  }));
};

module.exports = mongoose.model('ProductView', productViewSchema);