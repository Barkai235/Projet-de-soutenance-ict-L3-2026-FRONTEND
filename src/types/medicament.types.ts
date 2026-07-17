export interface Medicament {
  id:          number;
  nom:         string;
  dci:         string;
  classe:      string;
  forme:       string;
  dosage:      string;
  description: string;
}

export interface LigneOrdonnance {
  medicament_id:  number;
  medicament_nom?: string;
  dci?:           string;
  dose:           string;
  frequence:      string;
  duree:          string;
  instructions:   string;
}

export interface Ordonnance {
  id:              number;
  uuid:            string;
  patient_id:      number;
  medecin_id:      number;
  date_emission:   string;
  /** Anciennes données uniquement — plus saisie à la création */
  date_expiration?: string | null;
  instructions:    string;
  statut:          'active' | 'expiree' | 'annulee';
  created_at:      string;
  patient_nom?:    string;
  patient_prenom?: string;
  medecin_nom?:    string;
  medecin_prenom?: string;
  lignes?:         LigneOrdonnance[];
}

export interface Rappel {
  id:             number;
  patient_id:     number;
  medicament_id:  number;
  ordonnance_id:  number | null;
  heure_rappel:   string;
  jours_semaine:  string;
  est_actif:      boolean;
  created_at:     string;
  medicament_nom: string;
  dci:            string;
  classe:         string;
  dosage:         string;
}

export interface Prise {
  id:             number;
  rappel_id:      number;
  date_prise:     string;
  statut:         'pris' | 'oublie' | 'reporte';
  medicament_nom: string;
  heure_rappel:   string;
}