export interface Message {
  id:               number;
  expediteur_id:    number;
  destinataire_id:  number;
  contenu:          string;
  est_lu:           boolean;
  piece_jointe:     string | null;
  created_at:       string;
  expediteur_nom:    string;
  expediteur_prenom: string;
  expediteur_photo?: string;
  destinataire_nom:    string;
  destinataire_prenom: string;
}

export interface Conversation {
  interlocuteur_id:     number;
  interlocuteur_nom:    string;
  interlocuteur_prenom: string;
  interlocuteur_photo?: string;
  interlocuteur_role:   string;
  dernier_message:      string;
  derniere_date:        string;
  non_lus:              number;
}

export interface Notification {
  id:             number;
  utilisateur_id: number;
  titre:          string;
  contenu:        string;
  type:           'alerte' | 'rappel' | 'message' | 'info' | 'critique';
  est_lu:         boolean;
  lien:           string | null;
  created_at:     string;
}