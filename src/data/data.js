/* ── Produits ───────────────────────────────────────── */
export const PRODUCTS = [
  {
    id: 1,
    name: 'Aura Zenith Pro',
    cat: 'Pro',
    brand: 'Aura',
    price: 249,
    old: 299,
    rating: 4.8,
    reviews: 1248,
    inStock: true,
    badge: 'Promo',
    color: '#2563eb',
    desc: 'Notre flagship ANC avec 40h d\'autonomie et son Hi-Res certifié.',
    subtitle: 'Casque audiophile sans fil',
    features: [
      { icon: '🎧', title: 'Son Hi-Res', desc: 'Certifié Audio Haute Résolution' },
      { icon: '🔇', title: 'ANC Active', desc: 'Réduction de bruit adaptative' },
      { icon: '⚡', title: '40h autonomie', desc: 'Charge rapide 15 min = 3h' },
      { icon: '🌐', title: 'Multipoint', desc: 'Connectez 2 appareils simultanément' },
    ],
    colors: [
      { id: 'blue',  name: 'Bleu Minuit', hex: '#2563eb' },
      { id: 'black', name: 'Noir Absolu', hex: '#0a0a0a' },
      { id: 'white', name: 'Blanc Arctique', hex: '#e5e7eb' },
    ],
    connectors: [
      { id: 'bluetooth', label: 'Bluetooth 5.3' },
      { id: 'jack',      label: 'Jack 3.5 mm' },
      { id: 'usbc',      label: 'USB-C' },
    ],
    warranties: [
      { id: 'std',  label: '2 ans',  desc: 'Garantie constructeur' },
      { id: 'plus', label: '5 ans',  desc: 'Protection Plus +29 €' },
    ],
    originalPrice: 299,
    reviewCount: 1248,
  },
  {
    id: 2,
    name: 'Aura Zenith Lite',
    cat: 'Lite',
    brand: 'Aura',
    price: 149,
    old: null,
    rating: 4.5,
    reviews: 672,
    inStock: true,
    badge: 'Nouveau',
    color: '#0f766e',
    desc: 'La version légère : confort maximal, 30h d\'autonomie.',
  },
  {
    id: 3,
    name: 'Aura Studio',
    cat: 'Studio',
    brand: 'Aura',
    price: 399,
    old: 449,
    rating: 4.9,
    reviews: 318,
    inStock: true,
    badge: 'Promo',
    color: '#7c3aed',
    desc: 'Son de référence pour studios et professionnels exigeants.',
  },
  {
    id: 4,
    name: 'Aura Sport',
    cat: 'Sport',
    brand: 'Aura',
    price: 179,
    old: null,
    rating: 4.3,
    reviews: 543,
    inStock: true,
    badge: 'Nouveau',
    color: '#16a34a',
    desc: 'Résistant IPX5, parfait pour l\'entraînement intensif.',
  },
  {
    id: 5,
    name: 'Aura Noir',
    cat: 'Pro',
    brand: 'Aura',
    price: 299,
    old: 349,
    rating: 4.7,
    reviews: 892,
    inStock: false,
    badge: 'Promo',
    color: '#0a0a0a',
    desc: 'Édition spéciale noir mat — élégance absolue.',
  },
  {
    id: 6,
    name: 'Aura Travel',
    cat: 'Lite',
    brand: 'Aura',
    price: 199,
    old: null,
    rating: 4.4,
    reviews: 421,
    inStock: true,
    badge: 'Nouveau',
    color: '#c2410c',
    desc: 'Pliable et compact, idéal pour les voyageurs.',
  },
];

/* ── Utilisateur simulé ─────────────────────────────── */
export const USER = {
  firstName: 'Karim',
  fullName:  'Karim Benali',
  email:     'karim.benali@email.com',
  phone:     '+213 555 123 456',
  address:   '12 Rue des Oliviers, Alger 16000',
  since:     '14 mars 2023',
  initials:  'KB',
};

/* ── Commandes simulées ─────────────────────────────── */
export const ORDERS = [
  {
    id: '#AUR-2847',
    date: '22 juin 2025',
    items: ['Aura Zenith Pro × 1'],
    total: '249 €',
    status: 'Livré',
  },
  {
    id: '#AUR-3091',
    date: '5 mai 2025',
    items: ['Aura Zenith Lite × 2', 'Housse de protection × 1'],
    total: '318 €',
    status: 'Expédié',
  },
  {
    id: '#AUR-3312',
    date: '18 juin 2025',
    items: ['Aura Studio × 1'],
    total: '399 €',
    status: 'En préparation',
  },
  {
    id: '#AUR-2204',
    date: '10 jan. 2025',
    items: ['Aura Zenith × 1'],
    total: '199 €',
    status: 'Annulé',
  },
];

/* ── Produits récents / favoris ─────────────────────── */
export const RECENT_VIEWS = [
  { name: 'Aura Zenith Pro', price: '249 €', color: '#2563eb' },
  { name: 'Aura Studio',     price: '399 €', color: '#7c3aed' },
  { name: 'Aura Sport',      price: '179 €', color: '#16a34a' },
];

export const FAVORITES = [
  { name: 'Aura Zenith',  price: '199 €', color: '#2563eb' },
  { name: 'Aura Noir',    price: '299 €', color: '#0a0a0a' },
];

/* ── Équipe ─────────────────────────────────────────── */
export const TEAM = [
  { name: 'Sofia Amrani',  role: 'CEO & Co-fondatrice',   initials: 'SA', color: '#2563eb' },
  { name: 'Lucas Petit',   role: 'CTO & Co-fondateur',    initials: 'LP', color: '#7c3aed' },
  { name: 'Imane Cherif',  role: 'Directrice Design',     initials: 'IC', color: '#16a34a' },
  { name: 'Mehdi Hassani', role: 'Responsable R&D Audio', initials: 'MH', color: '#d97706' },
  { name: 'Yasmine Oukil', role: 'Directrice Marketing',  initials: 'YO', color: '#dc2626' },
];

/* ── Stats À propos ─────────────────────────────────── */
export const STATS = [
  { label: 'Clients satisfaits',   value: '42 000+' },
  { label: 'Produits disponibles', value: '18' },
  { label: 'Commandes réalisées',  value: '127 000' },
  { label: 'Avis positifs',        value: '98 %' },
];

/* ── Valeurs ────────────────────────────────────────── */
export const VALUES = [
  { icon: '🏆', title: 'Qualité',            desc: 'Chaque produit est testé pendant 1 000 heures avant commercialisation.' },
  { icon: '💡', title: 'Innovation',          desc: 'Nos ingénieurs R&D repoussent les limites du son chaque jour.' },
  { icon: '😊', title: 'Satisfaction client', desc: 'Un support 7j/7 et un programme de retour 60 jours sans questions.' },
  { icon: '🚀', title: 'Livraison rapide',    desc: 'Expédition sous 24h, livraison en 48h partout en France.' },
  { icon: '🔒', title: 'Sécurité',            desc: 'Paiements chiffrés, données protégées. Votre confiance, notre priorité.' },
];

/* ── Avantages ──────────────────────────────────────── */
export const ADVANTAGES = [
  { icon: '🎯', title: 'Produits sélectionnés', desc: 'Seuls les meilleurs matériaux et composants entrent dans nos ateliers.' },
  { icon: '💳', title: 'Paiement sécurisé',     desc: 'SSL 256 bits, 3D Secure, Apple Pay & Google Pay.' },
  { icon: '📦', title: 'Livraison express',      desc: 'Gratuite dès 99 € d\'achat, suivie en temps réel.' },
  { icon: '🤝', title: 'Support dédié',          desc: 'Agents audio experts, disponibles par chat ou téléphone.' },
  { icon: '🛡️', title: 'Garantie 2 ans',         desc: 'Pièces et main-d\'œuvre, extension jusqu\'à 5 ans disponible.' },
];

/* ── FAQ ────────────────────────────────────────────── */
export const FAQ_ITEMS = [
  {
    q: 'Quel est le délai de livraison ?',
    a: 'La livraison standard est de 2 à 4 jours ouvrés. La livraison express (sous 24h) est disponible en option.',
  },
  {
    q: 'Puis-je retourner un produit ?',
    a: 'Oui, vous disposez de 60 jours pour retourner un produit en parfait état pour un remboursement complet, sans justification requise.',
  },
  {
    q: 'La garantie couvre-t-elle les dommages accidentels ?',
    a: 'La garantie standard de 2 ans couvre les défauts de fabrication. Une extension « Protection Plus » couvrant les dommages accidentels est disponible à l\'achat.',
  },
  {
    q: 'Comment mettre à jour le firmware de mon casque ?',
    a: 'Téléchargez l\'application Aura Sound sur iOS ou Android. La mise à jour se fait automatiquement lorsque le casque est connecté et chargé.',
  },
  {
    q: 'Le paiement en plusieurs fois est-il disponible ?',
    a: 'Oui, nous proposons le paiement en 3 ou 4 fois sans frais via Alma pour tout achat supérieur à 100 €.',
  },
];