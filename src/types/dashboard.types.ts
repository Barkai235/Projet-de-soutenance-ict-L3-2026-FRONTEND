export interface StatsPatient {
  total_mesures:        number;
  mesures_30j:          number;
  derniere_systolique:  number;
  derniere_diastolique: number;
  dernier_statut:       string;
  derniere_date:        string;
  rappels_actifs:       number;
  taux_observance:      number;
  ordonnances_actives:  number;
  alertes_actives:      number;
  messages_non_lus:     number;
  notifications_non_lues: number;
}

export interface StatsMedecin {
  total_patients:      number;
  patients_en_alerte:  number;
  ordonnances_ce_mois: number;
  messages_non_lus:    number;
}

export interface StatsAdmin {
  total_utilisateurs:  number;
  total_patients:      number;
  total_medecins:      number;
  mesures_semaine:     number;
  mesures_aujourd_hui: number;
  alertes_actives:     number;
  messages_semaine:    number;
  nouveaux_ce_mois:    number;
  // champs optionnels enrichis
  actifs?:              number;
  ordonnances_actives?: number;
}

export interface InscriptionMois {
  mois:     string;
  total:    number;
  patients: number;
  medecins: number;
}

export interface MoyenneJour {
  jour:       string;
  moy_sys:    number;
  moy_dia:    number;
  moy_pouls:  number;
  nb_mesures: number;
}

export interface RappelDuJour {
  id:             number;
  heure_rappel:   string;
  medicament_nom: string;
  dosage:         string;
  est_actif:      boolean;
}

export interface AlerteActive {
  id:          number;
  type_alerte: string;
  niveau:      string;
  created_at:  string;
  systolique:  number;
  diastolique: number;
  date_mesure: string;
}

export interface PatientEnAlerte {
  id:           number;
  nom:          string;
  prenom:       string;
  telephone:    string;
  type_alerte:  string;
  niveau:       string;
  alerte_date:  string;
  systolique:   number;
  diastolique:  number;
}

export interface PatientListe {
  id:                   number;
  nom:                  string;
  prenom:               string;
  numero_dossier:       string;
  niveau_risque:        string;
  derniere_systolique:  number;
  derniere_diastolique: number;
  dernier_statut:       string;
  derniere_mesure_date: string;
  alertes_actives:      number;
}