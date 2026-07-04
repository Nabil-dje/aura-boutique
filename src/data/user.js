export const USER = {
  firstName: "Karim",
  fullName: "Karim Benali",
  email: "karim.benali@email.com",
  phone: "+213 555 123 456",
  address: "12 Rue des Oliviers, Alger 16000",
  since: "14 mars 2023",
  initials: "KB",
};

export const ORDERS = [
  { id: "#AUR-2847", date: "22 juin 2025", items: ["Aura Zenith Pro × 1"], total: "249 €", status: "Livré" },
  { id: "#AUR-3091", date: "5 mai 2025",  items: ["Aura Zenith Lite × 2", "Housse de protection × 1"], total: "318 €", status: "Expédié" },
  { id: "#AUR-3312", date: "18 juin 2025", items: ["Aura Studio × 1"], total: "399 €", status: "En préparation" },
  { id: "#AUR-2204", date: "10 jan. 2025", items: ["Aura Zenith × 1"], total: "199 €", status: "Annulé" },
];

export const RECENT_VIEWS = [
  { name: "Aura Zenith Pro", price: "249 €", color: "#2563eb" },
  { name: "Aura Studio",     price: "399 €", color: "#7c3aed" },
  { name: "Aura Sport",      price: "179 €", color: "#16a34a" },
];

export const FAVORITES = [
  { name: "Aura Zenith",   price: "199 €", color: "#2563eb" },
  { name: "Aura Noir",     price: "299 €", color: "#0a0a0a" },
];

export const STATUS_COLOR = {
  "Livré":          { bg: "#dcfce7", text: "#15803d" },
  "Expédié":        { bg: "#dbeafe", text: "#1d4ed8" },
  "En préparation": { bg: "#fef3c7", text: "#92400e" },
  "Annulé":         { bg: "#fee2e2", text: "#991b1b" },
};
