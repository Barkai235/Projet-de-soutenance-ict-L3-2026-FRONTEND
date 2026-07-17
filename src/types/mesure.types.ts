export type StatutTension =
  | 'normal'
  | 'pre_hypertension'
  | 'hypertension_1'
  | 'hypertension_2'
  | 'crise';

export interface Mesure {
  id:          number;
  patient_id:  number;
  systolique:  number;
  diastolique: number;
  pouls:       number | null;
  bras:        string;
  position:    string;
  contexte:    string;
  statut:      StatutTension;
  note:        string | null;
  date_mesure: string;
  source:      string;
  created_at:  string;
  patient_nom?:    string;
  patient_prenom?: string;
}

export interface Classification {
  statut:      StatutTension;
  label:       string;
  couleur:     string;
  description: string;
  urgence:     boolean;
}

export interface StatistiquesMesure {
  derniere_mesure:     Mesure | null;
  classification:      Classification | null;
  moyennes_30_jours:   { moy_systolique: number; moy_diastolique: number; moy_pouls: number; total_mesures: number };
  moyennes_7_jours:    { moy_systolique: number; moy_diastolique: number; moy_pouls: number; total_mesures: number };
  repartition_statuts: { statut: StatutTension; total: number }[];
}

export interface AjouterMesureForm {
  systolique:  string;
  diastolique: string;
  pouls:       string;
  bras:        string;
  position:    string;
  contexte:    string;
  note:        string;
  date_mesure: string;
}