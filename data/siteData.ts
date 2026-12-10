export const navItems = [
  { href: "/", label: "Accueil" },
  { href: "/planning", label: "Planning IA" },
  { href: "/conseils", label: "Conseils" },
  { href: "/coaching", label: "Coaching IA" },
  { href: "/fiches", label: "Fiches" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/tarifs", label: "Tarifs" },
];

// Offres alignées sur ce que le site fait réellement : seul le quota mensuel
// du coach IA change selon le plan (voir limitFor dans app/api/coaching/route.ts).
export const pricingPlans = [
  {
    name: "Gratuit",
    price: "0€",
    description: "Tous les outils pour organiser ta prépa.",
    features: [
      "Planning IA et rééquilibrage de la semaine",
      "Fiches et quiz créés depuis tes cours",
      "Mode Focus (minuteur Pomodoro)",
      "Coach IA : 5 messages par mois",
    ],
  },
  {
    name: "Étudiant Plus",
    price: "9€",
    description: "Pour échanger régulièrement avec le coach.",
    features: [
      "Tout le plan Gratuit",
      "Coach IA : 40 messages par mois",
      "Résiliable à tout moment depuis ton compte",
    ],
    featured: true,
  },
  {
    name: "Prépa Pro",
    price: "19€",
    description: "Pour les périodes de khôlles et de concours.",
    features: [
      "Tout le plan Gratuit",
      "Coach IA : 120 messages par mois",
      "Résiliable à tout moment depuis ton compte",
    ],
  },
];
