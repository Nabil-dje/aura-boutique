// backend/models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    // Champs existants
    name: { type: String, required: true },
    subtitle: { type: String, default: '' },
    price: { type: Number, required: true },
    originalPrice: { type: Number, default: null },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    inStock: { type: Boolean, default: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'Tous' },
    
    // Champs pour la compatibilité avec votre frontend
    cat: { type: String, default: 'Tous' },
    desc: { type: String, default: '' },
    old: { type: Number, default: null },
    reviews: { type: Number, default: 0 },
    color: { type: String, default: '#2563eb' },
    badge: { type: String, enum: ['Nouveau', 'Promo', null], default: null },
    
    // Tableaux de caractéristiques
    colors: [
      {
        id: String,
        name: String,
        hex: String,
      }
    ],
    connectors: [
      {
        id: String,
        label: String,
      }
    ],
    warranties: [
      {
        id: String,
        label: String,
        desc: String,
        price: Number,
      }
    ],
    features: [
      {
        icon: String,
        title: String,
        desc: String,
      }
    ],
    
    // Autres champs
    imageUrl: { type: String, default: '' },
    stock: { type: Number, default: 10 },
  },
  { timestamps: true }
);

// Index pour la recherche
productSchema.index({ name: 'text', description: 'text', desc: 'text' });

// Méthode pour vérifier la disponibilité
productSchema.methods.isAvailable = function(quantity = 1) {
  return this.inStock && this.stock >= quantity;
};

// Méthode pour réduire le stock
productSchema.methods.reduceStock = async function(quantity = 1) {
  if (!this.isAvailable(quantity)) {
    throw new Error('Stock insuffisant');
  }
  this.stock -= quantity;
  if (this.stock === 0) {
    this.inStock = false;
  }
  await this.save();
  return this;
};

// Méthode pour augmenter le stock
productSchema.methods.increaseStock = async function(quantity = 1) {
  this.stock += quantity;
  if (this.stock > 0) {
    this.inStock = true;
  }
  await this.save();
  return this;
};

// Méthode pour formater le produit pour le frontend
productSchema.methods.toFrontend = function() {
  return {
    _id: this._id,
    id: this._id,
    name: this.name,
    subtitle: this.subtitle || '',
    desc: this.desc || this.description,
    price: this.price,
    old: this.old || this.originalPrice,
    rating: this.rating || 4.5,
    reviews: this.reviews || this.reviewCount || 0,
    inStock: this.inStock,
    color: this.color || '#2563eb',
    cat: this.cat || this.category || 'Tous',
    badge: this.badge || null,
    features: this.features || [],
    colors: this.colors || [],
    connectors: this.connectors || [],
    warranties: this.warranties || [],
    stock: this.stock
  };
};

module.exports = mongoose.model('Product', productSchema);