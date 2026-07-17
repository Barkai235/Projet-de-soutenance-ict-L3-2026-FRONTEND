export interface ProfilComplet {
  id:                number;
  uuid:              string;
  nom:               string;
  prenom:            string;
  email:             string;
  telephone:         string;
  date_naissance:    string;
  sexe:              string;
  adresse:           string;
  photo_profil:      string;
  role_nom:          string;
  email_verifie:     boolean;
  derniere_connexion:string;
  created_at:        string;
  langue:            string;
  theme:             string;
  notif_push:        boolean;
  notif_email:       boolean;
  notif_sms:         boolean;
  rappel_mesure:     boolean;
  heure_rappel:      string;

  /* ── Champs communs inscription ─────────────── */
  nationalite?:      string;
  ville?:            string;
  quartier?:         string;
  situation_maritale?: string;

  /* ── Patient : dossier médical ──────────────── */
  numero_dossier?:        string;
  groupe_sanguin?:        string;
  taille_cm?:             number;
  poids_kg?:              number;
  antecedents_medicaux?:   string;
  antecedents_familiaux?: string;
  traitements_cours?:      string;
  allergies?:             string;
  niveau_risque?:         string;
  activite_physique?:     string;
  tabac?:                 string;
  alcool?:                string;
  contact_urgence_nom?:    string;
  contact_urgence_lien?:   string;
  contact_urgence_tel?:   string;

  /** Synthèse renseignée par le cardiologue (lecture seule côté patient) */
  organes_cibles_atteints?: string | null;
  type_hypertension?:       string | null;
  complications_cliniques?: string | null;
  ta_cible_texte?:          string | null;
  enrichi_clinique_le?:     string | null;

  /* ── Cardiologue : identité professionnelle ─── */
  specialite?:            string;
  ordre_medical?:         string;
  titre?:                 string;
  annees_experience?:     number;
  biography?:             string;
  langues?:               string;
  hopital_lieu?:          string;

  /* ── Cardiologue : structure ─────────────────── */
  structure_nom?:         string;
  structure_type?:        string;
  departement?:           string;

  /* ── Cardiologue : disponibilités ───────────── */
  jours_consultation?:    string;
  heure_debut?:           string;
  heure_fin?:             string;
  duree_consultation?:    number;
  max_patients_jour?:     number;
  quota_patients?:        number;
  accepte_video?:         boolean;
  accepte_nouvelles_demandes?: boolean;
  tarif_fcfa?:            number | null;
  /** Ville d'exercice (profil cardiologue), distincte de la ville personnelle */
  cabinet_ville?:         string | null;
}

export interface UpdateProfilForm {
  nom:             string;
  prenom:          string;
  telephone:       string;
  date_naissance:  string;
  sexe:            string;
  adresse:         string;
  nationalite?:    string;
  ville?:          string;
  quartier?:       string;
  situation_maritale?: string;
  /* patient */
  groupe_sanguin?:        string;
  taille_cm?:             string;
  poids_kg?:              string;
  antecedents_medicaux?:  string;
  antecedents_familiaux?: string;
  traitements_cours?:     string;
  allergies?:             string;
  activite_physique?:     string;
  tabac?:                 string;
  alcool?:                string;
  contact_urgence_nom?:   string;
  contact_urgence_lien?:  string;
  contact_urgence_tel?:   string;
  /* cardiologue */
  specialite?:           string;
  ordre_medical?:        string;
  titre?:                string;
  annees_experience?:    string;
  biography?:            string;
  langues?:              string;
  hopital_lieu?:         string;
  cabinet_ville?:       string;
  structure_nom?:        string;
  structure_type?:       string;
  departement?:          string;
  jours_consultation?:   string;
  heure_debut?:          string;
  heure_fin?:            string;
  duree_consultation?:   string;
  max_patients_jour?:    string;
  accepte_video?:        boolean;
  tarif_fcfa?:           string;
  quota_patients?:       string;
  accepte_nouvelles_demandes?: boolean;
}

export interface Parametres {
  langue:        string;
  theme:         string;
  notif_push:    boolean;
  notif_email:   boolean;
  notif_sms:     boolean;
  rappel_mesure: boolean;
  heure_rappel:  string;
}
