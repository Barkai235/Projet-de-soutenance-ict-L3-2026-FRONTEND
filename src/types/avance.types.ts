export interface TeleExpertise {
  id:                number;
  patient_id:        number;
  medecin_id:        number;
  cardiologue_id:    number | null;
  motif:             string;
  statut:            'demande' | 'en_cours' | 'cloturee';
  avis_cardiologue:  string | null;
  created_at:        string;
  patient_nom:       string;
  patient_prenom:    string;
  medecin_nom:       string;
  medecin_prenom:    string;
  cardiologue_nom?:  string;
  cardiologue_prenom?:string;
}

export interface Cardiologue {
  id:         number;
  nom:        string;
  prenom:     string;
  email:      string;
  specialite?: string;
  hopital?:   string;
}

export interface LienAidant {
  id:                    number;
  patient_id:            number;
  aidant_id:             number;
  relation:              string;
  peut_voir_mesures:     boolean;
  peut_voir_ordonnances: boolean;
  recoit_alertes:        boolean;
  statut:                string;
  created_at:            string;
  patient_nom?:          string;
  patient_prenom?:       string;
  aidant_nom?:           string;
  aidant_prenom?:        string;
}

export interface CentreSante {
  id:        number;
  nom:       string;
  type:      string;
  adresse:   string;
  telephone: string;
  latitude:  number;
  longitude: number;
  services:  string[];
  horaires:  string;
  distance?: number;
}