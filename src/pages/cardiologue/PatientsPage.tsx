import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { patientsApi } from '../../api/patients.api';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';

interface Patient {
  id:                   number;
  nom:                  string;
  prenom:               string;
  telephone:            string;
  email:                string;
  numero_dossier:       string;
  niveau_risque:        'faible' | 'modere' | 'eleve' | 'critique';
  est_mon_patient:      boolean | number;
  medecin_nom:          string;
  medecin_prenom:       string;
  derniere_systolique:  number | null;
  derniere_diastolique: number | null;
  dernier_statut:       string | null;
  derniere_mesure_date: string | null;
  alertes_actives:      number;
}

/* ── Couleur avatar déterministe selon le nom ─────────── */
const AVATAR_COLORS = [
  'bg-teal-600', 'bg-teal-700',  'bg-cyan-600',
  'bg-emerald-600', 'bg-slate-600','bg-teal-500',
  'bg-pink-600',   'bg-rose-600',  'bg-orange-600',
];
const avatarColor = (name: string) =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

/* ── Badge niveau risque ──────────────────────────────── */
const risqueCfg: Record<string, { bg: string; dot: string; label: string }> = {
  faible:   { bg: 'bg-green-50  text-green-700  border border-green-200',  dot: 'bg-green-500',  label: 'Faible'   },
  modere:   { bg: 'bg-yellow-50 text-yellow-700 border border-yellow-200', dot: 'bg-yellow-500', label: 'Modéré'   },
  eleve:    { bg: 'bg-orange-50 text-orange-700 border border-orange-200', dot: 'bg-orange-500', label: 'Élevé'    },
  critique: { bg: 'bg-red-50    text-red-700    border border-red-200',    dot: 'bg-red-500',    label: 'Critique' },
};

const statutBp: Record<string, string> = {
  normal:           'bg-green-100  text-green-700',
  pre_hypertension: 'bg-yellow-100 text-yellow-700',
  hypertension_1:   'bg-orange-100 text-orange-700',
  hypertension_2:   'bg-red-100    text-red-700',
  crise:            'bg-red-200    text-red-800 font-bold',
};

/* ── Carte patient ───────────────────────────────────── */
const PatientCard: React.FC<{
  patient: Patient;
  isMine:  boolean;
  showMedecin?: boolean;
  onClick: () => void;
}> = ({ patient: p, isMine, showMedecin, onClick }) => {
  const cfg      = risqueCfg[p.niveau_risque] ?? risqueCfg.modere;
  const hasAlerte = p.alertes_actives > 0;
  const initiales = `${p.prenom.charAt(0)}${p.nom.charAt(0)}`.toUpperCase();
  const color     = hasAlerte ? 'bg-red-500' : avatarColor(p.nom);

  return (
    <div
      onClick={onClick}
      className={`group relative bg-white rounded-2xl border shadow-sm p-4 cursor-pointer
                  transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5
                  ${hasAlerte
                    ? 'border-red-200 hover:border-red-300'
                    : isMine
                      ? 'border-teal-100 hover:border-teal-300'
                      : 'border-gray-100 hover:border-gray-300'}`}
    >
      {/* Bande colorée latérale gauche */}
      <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-full
        ${hasAlerte ? 'bg-red-400' : isMine ? 'bg-teal-500' : 'bg-gray-200'}`}/>

      <div className="pl-3">
        {/* Ligne 1 — avatar + nom + badges */}
        <div className="flex items-start gap-3">
          <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center
                          text-white font-bold text-sm flex-shrink-0 shadow-sm`}>
            {initiales}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 text-sm leading-tight capitalize">
                  {p.prenom.toLowerCase()} {p.nom.toUpperCase()}
                </p>
                <p className="text-xs text-gray-400 mt-0.5 font-mono">#{p.numero_dossier}</p>
              </div>

              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold
                  flex items-center gap-1 ${cfg.bg}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}/>
                  {cfg.label}
                </span>
                {hasAlerte && (
                  <span className="text-[11px] px-2 py-0.5 bg-red-500 text-white
                                   rounded-full font-bold flex items-center gap-1">
                    🚨 {p.alertes_actives}
                  </span>
                )}
              </div>
            </div>

            {/* Médecin assigné */}
            {showMedecin && (
              <p className={`text-xs mt-1 ${p.medecin_nom ? 'text-teal-700 font-medium' : 'text-gray-400'}`}>
                {p.medecin_nom
                  ? `👨‍⚕️ Dr. ${p.medecin_prenom} ${p.medecin_nom}`
                  : '— Non assigné'}
              </p>
            )}
          </div>
        </div>

        {/* Ligne 2 — dernière mesure */}
        {p.derniere_systolique ? (
          <div className="mt-3 pt-3 border-t border-gray-50 flex items-center gap-3 flex-wrap">
            <div className="flex items-baseline gap-1">
              <span className="text-base font-extrabold text-gray-800">
                {p.derniere_systolique}/{p.derniere_diastolique}
              </span>
              <span className="text-xs text-gray-400">mmHg</span>
            </div>
            {p.dernier_statut && (
              <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold
                ${statutBp[p.dernier_statut] ?? 'bg-gray-100 text-gray-600'}`}>
                {p.dernier_statut.replace(/_/g, ' ')}
              </span>
            )}
            {p.derniere_mesure_date && (
              <span className="ml-auto text-xs text-gray-400">
                {new Date(p.derniere_mesure_date).toLocaleDateString('fr-FR')}
              </span>
            )}
          </div>
        ) : (
          <p className="mt-2 text-xs text-gray-400 italic">Aucune mesure enregistrée</p>
        )}
      </div>

      {/* Flèche hover */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300
                      group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all">
        →
      </div>
    </div>
  );
};

/* ── Page principale ─────────────────────────────────── */
const PatientsPage: React.FC = () => {
  const navigate     = useNavigate();
  const { pathname } = useLocation();

  const [tous,    setTous]    = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');

  const charger = useCallback(() => {
    setLoading(true);
    patientsApi.lister()
      .then(r => setTous((r.data.data ?? []).map((p: Patient) => ({ ...p, est_mon_patient: 1 }))))
      .catch(() => setTous([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { charger(); }, [charger, pathname]);

  const mesPatients    = tous.filter(p => Number(p.est_mon_patient) === 1);
  const enAlerte       = mesPatients.filter(p => p.alertes_actives > 0).length;

  const liste = mesPatients;

  const filtres = search
    ? liste.filter(p =>
        `${p.prenom} ${p.nom} ${p.numero_dossier} ${p.email}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    : liste;

  return (
    <div className="space-y-5">
      <CardiologueSectionHero variant="patients" />

      <div className="workspace-header border-slate-200/80 bg-white">
        <div>
          <h1 className="workspace-title">Liste active</h1>
          <p className="workspace-subtitle">
            <span className="font-semibold text-teal-700">{mesPatients.length}</span> patient(s) assigné(s)
            {enAlerte > 0 && (
              <>
                <span className="mx-1 text-slate-300">·</span>
                <span className="font-semibold text-red-600">🚨 {enAlerte} en alerte</span>
              </>
            )}
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Rechercher…"
          className="rounded-xl border border-gray-200 px-3.5 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-teal-500/40
                     focus:border-transparent bg-gray-50 w-52 placeholder-gray-400"
        />
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent
                          rounded-full animate-spin"/>
        </div>
      ) : filtres.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200
                        p-14 text-center">
          <p className="text-5xl mb-3">👥</p>
          <p className="text-gray-500 font-medium">
            {search ? 'Aucun résultat pour cette recherche'
             : 'Aucun patient assigné'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtres.map(p => (
            <PatientCard
              key={p.id}
              patient={p}
              isMine
              onClick={() => navigate(`/patients/${p.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientsPage;
