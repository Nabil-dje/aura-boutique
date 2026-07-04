// backend/models/Order.js
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true },
  color: { type: String, default: '#2563eb' },
  connector: { type: String, default: '' },
  warranty: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    status: {
      type: String,
      enum: ['En cours', 'Confirmée', 'Expédié', 'Livré', 'Annulé'],
      default: 'En cours'
    },
    total: { type: Number, required: true },
    shippingAddress: {
      firstName: { type: String },
      lastName: { type: String },
      phone: { type: String },
      street: { type: String },
      city: { type: String },
      postalCode: { type: String },
      country: { type: String, default: 'France' },
    },
    paymentMethod: { 
      type: String,
      enum: ['Carte bancaire', 'PayPal', 'Apple Pay', 'Virement'],
      default: 'Carte bancaire'
    },
    paymentStatus: {
      type: String,
      enum: ['En attente', 'Payé', 'Échec', 'Remboursé'],
      default: 'En attente'
    },
    orderNumber: { type: String, unique: true },
    deliveryNotes: { type: String, default: '' }
  },
  { timestamps: true }
);

// Générer un numéro de commande unique avant la sauvegarde
orderSchema.pre('save', function() {
  if (!this.orderNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.orderNumber = `CMD-${year}${month}${day}-${random}`;
  }
});

// Méthode pour formater la commande pour le frontend
orderSchema.methods.toFrontend = function() {
  const obj = this.toObject();
  return {
    id: obj.orderNumber,
    date: new Date(obj.createdAt).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }),
    status: obj.status,
    items: obj.items.map(item => item.productName),
    total: `${obj.total} €`,
    _id: obj._id,
    orderNumber: obj.orderNumber,
    details: obj
  };
};

// Méthode pour annuler une commande
orderSchema.methods.cancel = async function() {
  if (this.status === 'Livré') {
    throw new Error('Cette commande ne peut pas être annulée');
  }
  
  if (this.status === 'Annulé') {
    throw new Error('Cette commande est déjà annulée');
  }
  
  this.status = 'Annulé';
  await this.save();
  
  // Remettre les produits en stock
  const Product = mongoose.model('Product');
  for (const item of this.items) {
    const product = await Product.findById(item.productId);
    if (product) {
      await product.increaseStock(item.quantity);
    }
  }
  
  return this;
};

module.exports = mongoose.model('Order', orderSchema);