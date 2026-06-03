export interface Article {
  id: number;
  titre: string;
  slug: string;
  extrait: string | null;
  contenu: string;
  image: string | null;
  publie: boolean;
  publie_le: string | null;
  vues?: number;
  created_at: string;
  categorie: { id: number; nom: string; slug: string } | null;
  auteur: { nom: string; prenom: string } | null;
}

export interface Projet {
  id: number;
  titre: string;
  slug: string;
  description: string;
  image_principale: string | null;
  localisation: string | null;
  date_realisation: string | null;
  publie: boolean;
  created_at: string;
  type_travaux: { id: number; nom: string; slug: string } | null;
  images?: ProjetImage[];
}

export interface ProjetImage {
  id: number;
  projet_id: number;
  url: string;
  alt: string | null;
  ordre: number;
}

export interface Service {
  id: number;
  titre: string;
  description: string;
  icone: string | null;
  ordre: number;
}

export interface Partenaire {
  id: number;
  nom: string;
  description: string;
  logo: string | null;
  site_web: string | null;
  type_collaboration: string | null;
  localisation: string | null;
  ordre: number;
  mise_en_avant: boolean;
  actif: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface Categorie {
  id: number;
  nom: string;
  slug: string;
}

export interface TypeTravaux {
  id: number;
  nom: string;
  slug: string;
}

export interface Contact {
  id: number;
  nom: string;
  email: string;
  telephone: string | null;
  sujet: "devis" | "information" | "partenariat" | "autre";
  message: string;
  lu: boolean;
  created_at: string;
}

export interface ContactReply {
  to: string;
  toName: string;
  subject: string;
  message: string;
  ccMe?: boolean;
  attachments?: string[];
  originalMessage: {
    sujet: string;
    message: string;
    date: string;
  };
}

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: "admin" | "editeur";
  remember_me: boolean;
  created_at: string;
}
