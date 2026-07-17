/** Réponse GET /assignation/mes-demandes (patient) : tableau legacy ou objet enrichi. */

export interface DemandeAssignationListe {
  id:              number;
  medecin_id:      number;
  statut:          string;
  medecin_nom:     string;
  medecin_prenom:  string;
}

export interface CardiologueAssignePayload {
  id:     number;
  nom:    string;
  prenom: string;
}

export function parseMesDemandesPayload<T extends DemandeAssignationListe>(data: unknown): {
  demandes: T[];
  cardiologueAssigne: CardiologueAssignePayload | null;
} {
  if (Array.isArray(data)) {
    return { demandes: data as T[], cardiologueAssigne: null };
  }
  if (data && typeof data === 'object') {
    const o = data as {
      demandes?:            T[];
      cardiologue_assigne?: { id?: unknown; nom?: unknown; prenom?: unknown } | null;
    };
    const list = Array.isArray(o.demandes) ? o.demandes : [];
    const c = o.cardiologue_assigne;
    let cardio: CardiologueAssignePayload | null = null;
    if (c && c.id != null && c.nom != null && c.prenom != null) {
      const id = Number(c.id);
      if (!Number.isNaN(id)) {
        cardio = { id, nom: String(c.nom), prenom: String(c.prenom) };
      }
    }
    const acc = list.find(d => d.statut === 'acceptee');
    if (!cardio && acc) {
      cardio = {
        id:     Number(acc.medecin_id),
        nom:    acc.medecin_nom,
        prenom: acc.medecin_prenom,
      };
    }
    return { demandes: list, cardiologueAssigne: cardio };
  }
  return { demandes: [], cardiologueAssigne: null };
}
