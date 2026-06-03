const publicSite = {
  company: {
    name: "BATIMAT CORPORATION",
    shortName: "BATIMAT",
    slogan: "Matiere a batir pour vous servir.",
    activityLine: "Grande distribution, BTP et logistique",
    description:
      "BATIMAT CORPORATION est une entreprise de grande distribution avec une forte capacite commerciale pour fournir des materiaux de construction de toutes sortes, tout en menant avec succes une activite BTP depuis 2019.",
    foundedIn: 2018,
    btpSince: 2019,
    founderName: "Jean-Baptiste WADJA",
    founderRole: "President Directeur General",
  },
  logos: {
    square: "/logo_carre.png",
    rectangle: "/logo_rectangle.png",
  },
  visuals: {
    hero: "/hero/hero_main.jpg",
    heroServices: "/hero/hero_service.png",
    heroProjects: "/hero/hero_realisation.jpg",
    heroAbout: "/hero/hero_a_propos.png",
    heroNews: "/hero/hero_actualite.png",
    heroPartners: "/hero/hero_partenaire.jpg",
    heroContact: "hero/hero_contact.jpg",
    constructionSpark: "/cons/construction_etincelle.jpg",
    crane: "/cons/gru.jpg",
    team: "/cons/equipe-chantier.jpg",
    logistics: "/cons/camion_construction.jpg",
    materials: "/cons/distribution_mat.png",
    materialsAlt: "/cons/distribution_mat_2.png",
    water: "/bidons/bidons.png",
    waterIndex: "/bidons/bidon_index.png",
    waterYes: "/bidons/bidon_yes.png",
    waterThree: "/bidons/bidons_three.png",
    otherNews: "/autres/news_loup.jpg",
    otherContact: "/autres/contact.png",
    otherBrochure: "/autres/brochure.jpg",
  },
  contact: {
    primaryPhoneLabel: "+225 25 21 00 21 07",
    primaryPhoneHref: "tel:+2252521002107",
    phones: [
      { label: "+225 25 21 00 21 07", href: "tel:+2252521002107" },
      { label: "+225 27 22 54 18 90", href: "tel:+2252722541890" },
    ],
    emailLabel: "infosbatimat@ci",
    emailHref: "mailto:infosbatimat@ci",
    addressLines: ["Abidjan Cocody Vallons", "06 BP 290 Abidjan 06"],
    badge: "Depuis 2018",
  },
  navigation: [
    { label: "Accueil", to: "/", exact: true },
    { label: "Services", to: "/services" },
    { label: "Realisations", to: "/realisations" },
    { label: "Actualites", to: "/actualites" },
    { label: "A propos", to: "/a-propos" },
    { label: "Partenaires", to: "/partenaires" },
    { label: "Contact", to: "/contact" },
  ],
  expertise: [
    {
      title: "Materiaux de construction",
      description:
        "Grande distribution de matériaux adaptés aux besoins des chantiers, entreprises et particuliers.",
      icon: "Package",
    },
    {
      title: "BTP et ouvrages",
      description:
        "Rénovation d'habitation, gros oeuvre, second oeuvre et habitations clé en main.",
      icon: "HardHat",
    },
    {
      title: "Logistique et livraison",
      description:
        "Réception, expédition et livraison coordonnées avec une équipe logistique structurée. Ajoute les accès.",
      icon: "Truck",
    },
    {
      title: "Eau minerale et fontaines",
      description:
        "Distribution de bombonnes d'eau minerale, fontaines et services d'entretien associés.",
      icon: "Droplets",
    },
  ],
  stats: [
    { value: 2018, suffix: "", label: "Création de l'entreprise" },
    { value: 20, suffix: " ans", label: "Expérience du fondateur" },
    { value: 2019, suffix: "", label: "Succès BTP depuis" },
    { value: 4, suffix: " offres", label: "Solutions eau et fontaines" },
  ],
  trustPoints: [
    "Création en 2018 à Abidjan",
    "Près de 20 ans d'expérience du fondateur",
    "Succès BTP confirmé depuis 2019",
  ],
  story: {
    summary: [
      "BATIMAT CORPORATION voit le jour en 2018 grace a son fondateur, M. Jean-Baptiste WADJA, après pres de vingt ans d'experience dans la cimenterie en tant que Chimiste, Contrôleur qualité, qualiticien puis Manager Technico-commercial pour les departements ciments et betons prets a l'emploi.",
      "Dans un pays en plein chantier, la passion des materiaux a naturellement rejoint celle de la construction. C'est dans cette dynamique que BATIMAT CORPORATION s'est entourée d'une equipe de professionnels du batiment et des travaux publics pour relever un nouveau challenge.",
      "Depuis 2019, l'activite BTP de l'entreprise est couronnée de succès, de la rénovation d'habitation à la participation aux gros et seconds oeuvres d'immeubles d'envergure jusqu'a des habitations clé en main.",
    ],
    achievements: [
      "Rénovation d'habitation",
      "Participation aux gros oeuvres d'immeubles d'envergure",
      "Participation aux seconds oeuvres",
      "Habitations clé en main",
    ],
  },
  team: [
    {
      name: "Jean-Baptiste WADJA",
      role: "Directeur general",
      summary:
        "Responsable de la gestion quotidienne de l'entreprise, des operations et de la mise en oeuvre des decisions strategiques.",
      initials: "JW",
      color: "bg-orange-500",
    },
    {
      name: "Michel BAGUINOFF",
      role: "Responsable administratif et financier",
      summary:
        "A la tete de son equipe, il pilote les operations de comptabilite et de gestion de BATIMAT CORPORATION.",
      initials: "MB",
      color: "bg-slate-800",
    },
    {
      name: "Denis NIAMKE",
      role: "Responsable logistique",
      summary:
        "Il anticipe les besoins humains, financiers et techniques et coordonne les operations de reception, expedition et livraison.",
      initials: "DN",
      color: "bg-slate-700",
    },
    {
      name: "Sylvain ZOZORO",
      role: "Responsable distribution liquide et divers",
      summary:
        "Il coordonne les activites de distribution, notamment l'eau minerale et les produits developpes par l'entreprise.",
      initials: "SZ",
      color: "bg-orange-600",
    },
    {
      name: "Claver SIEHI",
      role: "Ingenieur genie civil",
      summary:
        "Il est en charge du departement du BTP et de l'accompagnement technique des projets.",
      initials: "CS",
      color: "bg-slate-900",
    },
  ],
  waterDistribution: {
    title: "Distributeur agréé de bombonnes d'eau minerale et fontaines",
    description:
      "BATIMAT CORPORATION dispose d'une équipe professionnelle et d'une logistique à la pointe pour satisfaire les besoins de la maison comme du bureau.",
    offers: [
      "Achat direct de fontaine ou paiement échelonné",
      "Achat direct de bombonne d'eau",
      "Contrat mensuel d'approvisionnement en bombonnes d'eau",
      "Entretien de fontaine d'eau",
    ],
  },
  presidentMessage: {
    title: "Mot du President Directeur General",
    paragraphs: [
      "Depuis sa création en 2018, BATIMAT CORPORATION s'est imposée comme un acteur fiable et engagé dans la grande distribution de matériaux de construction.",
      "Forte d'une expertise de près de vingt ans dans le commerce international du ciment et les solutions techniques du BTP, l'entreprise repose sur une vision claire : allier performance commerciale, qualité des matériaux et proximité avec les chantiers.",
      "Grâce à une équipe compétente et une capacité logistique éprouvée, BATIMAT CORPORATION assure la réception, l'expédition et la livraison coordonnées, tout en intégrant une gestion structurée des accès selon les rôles (administration, logistique, livraison et consultation).",
      "Choisir BATIMAT CORPORATION, c'est faire confiance à une entreprise qui comprend les enjeux du BTP, anticipe les besoins du marché et s'inscrit dans une dynamique de croissance partagée.",
    ],
    author: "Jean-Baptiste WADJA",
    role: "President Directeur General",
  },
  timeline: [
    {
      year: "2018",
      title: "Creation de BATIMAT CORPORATION",
      description:
        "L'entreprise est fondée à Abidjan avec une base solide dans la grande distribution de matériaux de construction.",
    },
    {
      year: "2019",
      title: "Succès de l'activité BTP",
      description:
        "Le pole BTP se distingue dans la rénovation d'habitation, les gros et seconds oeuvres ainsi que les habitations clé en main.",
    },
    {
      year: "Aujourd'hui",
      title: "Distribution, logistique et BTP",
      description:
        "BATIMAT CORPORATION combine distribution de matériaux, logistique de livraison et services BTP avec une équipe professionnelle structurée.",
    },
  ],
  cta: {
    primaryLabel: "Nous contacter",
    primaryTo: "/contact",
    secondaryLabel: "Voir nos services",
    secondaryTo: "/services",
  },
  adminLink: {
    label: "Espace admin",
    to: "/admin/login",
  },
} as const;

export const usePublicSite = () => publicSite;
