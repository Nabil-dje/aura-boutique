// backend/models/Review.js
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// Un seul avis par produit et par utilisateur
reviewSchema.index({ userId: 1, productId: 1 }, { unique: true });

// Récupère les avis d'un produit, du plus récent au plus ancien
reviewSchema.statics.getForProduct = async function(productId) {
  const reviews = await this.find({ productId }).sort({ createdAt: -1 });
  return reviews.map(r => ({
    id: r._id,
    userName: r.userName,
    rating: r.rating,
    comment: r.comment,
    date: new Date(r.createdAt).toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    })
  }));
};

// Vérifie si un utilisateur a le droit de laisser un avis :
// il doit avoir une commande LIVRÉE contenant ce produit, et ne pas avoir déjà avisé
reviewSchema.statics.canReview = async function(userId, productId) {
  const existing = await this.findOne({ userId, productId });
  if (existing) return { canReview: false, reason: 'already_reviewed' };

  const Order = mongoose.model('Order');
  const order = await Order.findOne({
    userId,
    status: 'Livré',
    'items.productId': productId
  });

  if (!order) return { canReview: false, reason: 'not_purchased' };

  return { canReview: true, orderId: order._id };
};

// Crée l'avis et recalcule la note moyenne du produit
reviewSchema.statics.addReview = async function(userId, userName, productId, orderId, rating, comment) {
  const review = await this.create({ userId, productId, orderId, userName, rating, comment });

  const Product = mongoose.model('Product');
  const stats = await this.aggregate([
    { $match: { productId: review.productId } },
    { $group: { _id: '$productId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].count,
      reviews: stats[0].count
    });
  }

  return review;
};

module.exports = mongoose.model('Review', reviewSchema);