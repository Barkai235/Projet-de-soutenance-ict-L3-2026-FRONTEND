export interface User {
  id:       number;
  uuid:     string;
  nom:      string;
  prenom:   string;
  email:    string;
  role:     string;
  photo?:   string;
}

export interface AuthState {
  user:            User | null;
  accessToken:     string | null;
  refreshToken:    string | null;
  isAuthenticated: boolean;
}

export interface LoginPayload {
  email:        string;
  mot_de_passe: string;
}

export interface RegisterPayload {
  // Compte
  nom:          string;
  prenom:       string;
  email:        string;
  mot_de_passe: string;
  telephone?:   string;
  role:         string;
  // Identité
  date_naissance?:    string;
  sexe?:              string;
  nationalite?:       string;
  ville?:             string;
  quartier?:          string;
  situation_maritale?: string;
  adresse?:           string;
  // Patient — médical
  groupe_sanguin?:        string;
  taille_cm?:             number;
  poids_kg?:              number;
  antecedents_medicaux?:  string;
  antecedents_familiaux?: string;
  allergies?:             string;
  traitements_cours?:     string;
  activite_physique?:     string;
  tabac?:                 string;
  alcool?:                string;
  // Patient — contact urgence
  contact_urgence_nom?:  string;
  contact_urgence_lien?: string;
  contact_urgence_tel?:  string;
  // Cardiologue — professionnel
  ordre_medical?:    string;
  specialite?:       string;
  titre?:            string;
  annees_experience?: number;
  structure_nom?:    string;
  structure_type?:   string;
  departement?:      string;
  langues?:          string;
  biography?:        string;
  tarif_fcfa?:       number;
  accepte_video?:    boolean;
  // Cardiologue — disponibilités
  jours_consultation?: string;
  heure_debut?:        string;
  heure_fin?:          string;
  duree_consultation?: number;
  max_patients_jour?:  number;
  quota_patients?:     number;
}

export interface AuthResponse {
  accessToken:  string;
  refreshToken: string;
  user:         User;
}

export interface PendingResponse {
  pending: true;
  message: string;
}
