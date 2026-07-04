// backend/models/Cart.js
const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  productId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Product', 
    required: true 
  },
  quantity: { 
    type: Number, 
    required: true, 
    min: 1,
    default: 1 
  },
  price: { 
    type: Number, 
    required: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  color: { 
    type: String, 
    default: '#2563eb' 
  },
  connector: { type: String, default: '' },   
  warranty: { type: String, default: '' }     
}, { _id: false });

const cartSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true,
      unique: true
    },
    items: [cartItemSchema],
    total: { 
      type: Number, 
      default: 0 
    }
  },
  { timestamps: true }
);

// CORRECTION: Middleware pour calculer le total avant sauvegarde
// ✅ Syntaxe compatible Mongoose 9
cartSchema.pre('save', function() {
  this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
});

// CORRECTION: Méthode pour ajouter un produit au panier
cartSchema.methods.addItem = async function(productId, quantity = 1, options = {}) {
  try {
    const Product = mongoose.model('Product');
    const product = await Product.findById(productId);

    if (!product) throw new Error('Produit non trouvé');
    if (!product.isAvailable(quantity)) throw new Error('Stock insuffisant');

    // Couleur choisie
    let colorHex = product.color || '#2563eb';
    let colorLabel = '';
    if (options.colorId && product.colors?.length) {
      const c = product.colors.find(c => c.id === options.colorId);
      if (c) { colorHex = c.hex; colorLabel = c.name; }
    }

    // Connecteur choisi
    let connectorLabel = '';
    if (options.connectorId && product.connectors?.length) {
      const c = product.connectors.find(c => c.id === options.connectorId);
      if (c) connectorLabel = c.label;
    }

    // Garantie choisie (impacte le prix)
    let warrantyLabel = '';
    let warrantyPrice = 0;
    if (options.warrantyId && product.warranties?.length) {
      const w = product.warranties.find(w => w.id === options.warrantyId);
      if (w) { warrantyLabel = w.label; warrantyPrice = w.price || 0; }
    }

    const unitPrice = product.price + warrantyPrice;

    // Une même variante (couleur + connecteur + garantie) = une seule ligne
    const existingItemIndex = this.items.findIndex(item =>
      item.productId.toString() === productId.toString() &&
      item.color === colorHex &&
      item.connector === connectorLabel &&
      item.warranty === warrantyLabel
    );

    if (existingItemIndex !== -1) {
      const existingItem = this.items[existingItemIndex];
      if (!product.isAvailable(existingItem.quantity + quantity)) {
        throw new Error('Stock insuffisant pour la quantité demandée');
      }
      this.items[existingItemIndex].quantity += quantity;
    } else {
      this.items.push({
        productId: product._id,
        quantity,
        price: unitPrice,
        name: product.name + (colorLabel ? ` — ${colorLabel}` : ''),
        color: colorHex,
        connector: connectorLabel,
        warranty: warrantyLabel
      });
    }

    this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    await this.constructor.findOneAndUpdate(
      { _id: this._id },
      { $set: { items: this.items, total: this.total } },
      { new: true }
    );

    return this;
  } catch (error) {
    throw error;
  }
};

// Méthode pour supprimer un produit du panier
cartSchema.methods.removeItem = async function(productId) {
  this.items = this.items.filter(
    item => item.productId.toString() !== productId.toString()
  );
  this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  await this.save();
  return this;
};

// Méthode pour vider le panier
cartSchema.methods.clear = async function() {
  this.items = [];
  this.total = 0;
  await this.save();
  return this;
};

// Méthode pour mettre à jour la quantité
cartSchema.methods.updateQuantity = async function(productId, quantity) {
  if (quantity <= 0) {
    return this.removeItem(productId);
  }
  
  const Product = mongoose.model('Product');
  const product = await Product.findById(productId);
  
  if (!product) {
    throw new Error('Produit non trouvé');
  }
  
  if (!product.isAvailable(quantity)) {
    throw new Error('Stock insuffisant');
  }
  
  const item = this.items.find(
    item => item.productId.toString() === productId.toString()
  );
  
  if (!item) {
    throw new Error('Produit non trouvé dans le panier');
  }
  
  item.quantity = quantity;
  this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  await this.save();
  return this;
};

// Méthode pour obtenir le nombre d'articles
cartSchema.methods.getItemCount = function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
};

module.exports = mongoose.model('Cart', cartSchema);