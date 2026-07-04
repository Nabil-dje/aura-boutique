// backend/models/User.js
const mongoose = require('mongoose');

const userSettingsSchema = new mongoose.Schema({
  notificationsEmail: { type: Boolean, default: true },
  notificationsSms: { type: Boolean, default: false },
  newsletterAura: { type: Boolean, default: true },
  offrePartenaires: { type: Boolean, default: false },
}, { _id: false });

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName:  { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true },
    phone:     { type: String, default: '' },
    address:   { type: String, default: '' },
    settings:  { type: userSettingsSchema, default: () => ({}) },
    resetPasswordToken:   { type: String, default: null },  
    resetPasswordExpires: { type: Date, default: null },     
  },
  { timestamps: true }
);

// Méthode pour récupérer les paramètres de l'utilisateur
userSchema.methods.getSettings = function() {
  return this.settings || {};
};

// Méthode pour mettre à jour les paramètres
userSchema.methods.updateSettings = async function(settings) {
  Object.assign(this.settings, settings);
  await this.save();
  return this.settings;
};

// Méthode virtuelle pour récupérer le panier
userSchema.virtual('cart', {
  ref: 'Cart',
  localField: '_id',
  foreignField: 'userId',
  justOne: true
});

// Méthode virtuelle pour récupérer les commandes
userSchema.virtual('orders', {
  ref: 'Order',
  localField: '_id',
  foreignField: 'userId'
});

userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('User', userSchema);