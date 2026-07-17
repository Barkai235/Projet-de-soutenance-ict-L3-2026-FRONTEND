export interface UtilisateurAdmin {
  id:                 number;
  uuid:               string;
  nom:                string;
  prenom:             string;
  email:              string;
  telephone:          string;
  role_nom:           string;
  role_id:            number;
  est_actif:          boolean;
  email_verifie:      boolean;
  derniere_connexion: string;
  created_at:         string;
  nb_mesures:         number;
  nb_messages:        number;
  medecin_nom?:       string;
  medecin_prenom?:    string;
}

export interface AlerteAdmin {
  id:             number;
  patient_id:     number;
  patient_nom:    string;
  patient_prenom: string;
  type_alerte:    string;
  niveau:         string;
  notifie:        boolean;
  resolu:         boolean;
  created_at:     string;
  systolique:     number;
  diastolique:    number;
  date_mesure:    string;
  medecin_nom?:   string;
  medecin_prenom?:string;
}

export interface StatsAvancees {
  actifs:             number;
  inactifs:           number;
  new_7j:             number;
  total_mesures:      number;
  mesures_today:      number;
  mesures_critiques:  number;
  alertes_actives:    number;
  alertes_resolues:   number;
  ordonnances_actives:number;
  rappels_actifs:     number;
  observance_globale: number;
  messages_7j:        number;
}

export interface CardiologueEnAttente {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  created_at: string;
  specialite: string | null;
  ordre_medical: string | null;
  titre: string | null;
  annees_experience: number | null;
  structure_nom: string | null;
  structure_type: string | null;
  departement: string | null;
  langues: string | null;
  statut_validation: 'en_attente' | 'validee' | 'rejetee';
}