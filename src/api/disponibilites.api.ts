import api from './auth.api';

export interface SlotDispo {
  jour_semaine: number; // 1=Lun … 7=Dim
  heure_debut:  string; // 'HH:MM'
  heure_fin:    string;
  est_actif:    boolean;
}

export const disponibilitesApi = {
  // Cardiologue : lire ses disponibilités
  lister: () =>
    api.get('/disponibilites'),

  // Cardiologue : sauvegarder (remplace tout)
  sauvegarder: (slots: SlotDispo[]) =>
    api.put('/disponibilites', { slots }),
};
