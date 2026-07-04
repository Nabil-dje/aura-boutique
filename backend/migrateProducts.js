// backend/migrateProducts.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Product = require('./models/Product');

const PRODUCTS_DATA = [
  {
    name: "Aura Pro S7",
    subtitle: "Casque professionnel avec réduction de bruit active",
    desc: "Casque professionnel avec réduction de bruit active et son spatial.",
    price: 349,
    originalPrice: 449,
    old: 449,
    rating: 4.9,
    reviewCount: 1284,
    reviews: 1284,
    inStock: true,
    color: "#1A1A2E",
    category: "Pro",
    cat: "Pro",
    badge: "Nouveau",
    stock: 15,
    features: [
      { icon: "🎧", title: "Son Hi-Res", desc: "Certifié audiophile" },
      { icon: "🔇", title: "ANC Active", desc: "Réduction de bruit adaptative" },
    ],
    colors: [
      { id: "midnight", name: "Noir Minuit", hex: "#1A1A2E" },
      { id: "champagne", name: "Or Champagne", hex: "#C8A96E" }
    ],
    connectors: [
      { id: "bluetooth", label: "Bluetooth 5.3" },
      { id: "usbc", label: "USB-C" }
    ],
    warranties: [
      { id: "std", label: "Standard", desc: "1 an inclus", price: 0 },
      { id: "ext2", label: "Étendue 2 ans", desc: "+29 €", price: 29 }
    ]
  },
  {
    name: "Aura Lite",
    subtitle: "Légèreté et confort au quotidien",
    desc: "Légèreté et confort pour une écoute quotidienne sans compromis.",
    price: 199,
    originalPrice: 249,
    old: 249,
    rating: 4.7,
    reviewCount: 856,
    reviews: 856,
    inStock: true,
    color: "#E8E4D8",
    category: "Lite",
    cat: "Lite",
    badge: null,
    stock: 20,
    features: [
      { icon: "⚡", title: "30h autonomie", desc: "Charge rapide" },
      { icon: "🌐", title: "Bluetooth 5.2", desc: "Connexion stable" }
    ]
  },
  {
    name: "Studio MX",
    subtitle: "Monitorage précis pour professionnels",
    desc: "Monitorage précis pour les professionnels de l'audio.",
    price: 429,
    originalPrice: 499,
    old: 499,
    rating: 4.8,
    reviewCount: 623,
    reviews: 623,
    inStock: true,
    color: "#2C3E6B",
    category: "Studio",
    cat: "Studio",
    badge: "Promo",
    stock: 8,
    features: [
      { icon: "🎚️", title: "Studio Grade", desc: "Réponse fréquentielle étendue" },
      { icon: "🔊", title: "DAC intégré", desc: "Conversion haute définition" }
    ]
  },
  {
    name: "Sport Pro",
    subtitle: "Résistant à l'eau pour vos entraînements",
    desc: "Résistant à l'eau, léger et parfait pour vos entraînements.",
    price: 159,
    originalPrice: 199,
    old: 199,
    rating: 4.6,
    reviewCount: 945,
    reviews: 945,
    inStock: true,
    color: "#C8A96E",
    category: "Sport",
    cat: "Sport",
    badge: null,
    stock: 25,
    features: [
      { icon: "💪", title: "IPX7", desc: "Résistant à l'eau" },
      { icon: "🏃", title: "Fit & Secure", desc: "Maintien optimal" }
    ]
  }
];

async function migrateProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté à MongoDB');
    
    await Product.deleteMany({});
    console.log('🗑️  Anciens produits supprimés');
    
    const products = await Product.insertMany(PRODUCTS_DATA);
    console.log(`✅ ${products.length} produits importés avec succès !`);
    
    products.forEach(p => {
      console.log(`  - ${p.name} (${p.price}€) - ${p.category} - Stock: ${p.stock}`);
    });
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur:', err);
    process.exit(1);
  }
}

migrateProducts();