import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { dashboardApi }  from '../../api/dashboard.api';
import { rendezVousApi } from '../../api/rendezVous.api';

interface Stats {
  total_patients:      number;
  patients_en_alerte:  number;
  ordonnances_ce_mois: number;
  messages_non_lus:    number;
}

interface PatientAlerte {
  id:          number;
  nom:         string;
  prenom:      string;
  type_alerte: string;
  niveau:      string;
  alerte_date: string;
  systolique:  number;
  diastolique: number;
}

interface RDV {
  id:             number;
  patient_nom:    string;
  patient_prenom: string;
  date_rdv:       string;
  statut:         string;
  type:           string;
  motif:          string;
}

const typeIcon: Record<string, string> = {
  video:        '🎥',
  telephonique: '📞',
  cabinet:      '🏥',
};

const AVATAR_COLORS = [
  'bg-teal-600','bg-teal-700','bg-cyan-600','bg-emerald-600',
  'bg-slate-600','bg-teal-500','bg-cyan-700','bg-emerald-700',
];
const avatarColor = (name: string) =>
  AVATAR_COLORS[(name.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

const DashboardCardiologue: React.FC = () => {
  const navigate     = useNavigate();
  const { pathname } = useLocation();

  const [stats,   setStats]   = useState<Stats | null>(null);
  const [alertes, setAlertes] = useState<PatientAlerte[]>([]);
  const [rdvList, setRdvList] = useState<RDV[]>([]);
  const [loading, setLoading] = useState(true);

  const charger = useCallback(() => {
    setLoading(true);
    Promise.all([
      dashboardApi.cardiologue()
        .then((r: { data: { data: { stats: Stats; patientsEnAlerte: PatientAlerte[] } } }) => {
          setStats(r.data.data?.stats ?? null);
          setAlertes(r.data.data?.patientsEnAlerte ?? []);
        })
        .catch(() => {}),
      rendezVousApi.listerCardiologue()
        .then(r => setRdvList(r.data.data ?? []))
        .catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  useEffect(() => { charger(); }, [charger, pathname]);

  const maintenant    = new Date();
  const rdvAujourdhui = rdvList.filter(r =>
    new Date(r.date_rdv).toDateString() === maintenant.toDateString() &&
    r.statut !== 'annule'
  );
  const rdvAVenir     = rdvList.filter(r =>
    new Date(r.date_rdv) >= maintenant &&
    r.statut !== 'annule' && r.statut !== 'termine'
  );
  const rdvEnAttente  = rdvList.filter(r => r.statut === 'en_attente');

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent
                        rounded-full animate-spin"/>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="workspace-header border-slate-200/80 bg-gradient-to-r from-white via-slate-50/90 to-teal-50/40">
        <div>
          <h1 className="workspace-title text-slate-900">Tableau de bord</h1>
          <p className="workspace-subtitle text-slate-600">
            Priorités cliniques, consultations et suivi de vos patients
          </p>
        </div>
      </div>

      {/* ── Bande de KPI ────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">

        {/* Mes patients */}
        <div
          onClick={() => navigate('/patients')}
          className="group relative bg-gradient-to-br from-teal-700 to-slate-900
                     rounded-2xl p-5 text-white cursor-pointer
                     hover:shadow-xl hover:-translate-y-0.5 transition-all overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full"/>
          <div className="absolute -right-2 top-8 w-10 h-10 bg-white/10 rounded-full"/>
          <p className="text-3xl font-black">{stats?.total_patients ?? 0}</p>
          <p className="text-teal-100 text-sm font-semibold mt-1">Mes patients</p>
          <p className="text-teal-200/80 text-xs mt-0.5">Voir les dossiers →</p>
        </div>

        {/* En alerte */}
        <div
          onClick={() => navigate('/patients')}
          className={`group relative rounded-2xl p-5 cursor-pointer
                      hover:shadow-xl hover:-translate-y-0.5 transition-all overflow-hidden
                      ${alertes.length > 0
                        ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white'
                        : 'bg-white border border-gray-100 shadow-sm'}`}
        >
          {alertes.length > 0 && (
            <>
              <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full"/>
              <div className="absolute -right-2 top-8 w-10 h-10 bg-white/10 rounded-full"/>
            </>
          )}
          <p className={`text-3xl font-black ${alertes.length > 0 ? 'text-white' : 'text-red-600'}`}>
            {stats?.patients_en_alerte ?? 0}
          </p>
          <p className={`text-sm font-semibold mt-1 ${alertes.length > 0 ? 'text-red-100' : 'text-gray-700'}`}>
            En alerte
          </p>
          <p className={`text-xs mt-0.5 ${alertes.length > 0 ? 'text-red-200/80' : 'text-gray-400'}`}>
            {alertes.length > 0 ? '🚨 Requièrent attention' : '✅ Aucune urgence'}
          </p>
        </div>

        {/* Consultations à venir */}
        <div
          onClick={() => navigate('/consultations')}
          className="group relative bg-white border border-slate-200/80 shadow-sm
                     rounded-2xl p-5 cursor-pointer
                     hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-3xl font-black text-teal-600">{rdvAVenir.length}</p>
              <p className="text-gray-700 text-sm font-semibold mt-1">À venir</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center
                            justify-center text-xl flex-shrink-0">
              📅
            </div>
          </div>
          {rdvEnAttente.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"/>
              <p className="text-xs text-yellow-600 font-semibold">
                {rdvEnAttente.length} en attente de confirmation
              </p>
            </div>
          )}
          {rdvAujourdhui.length > 0 && rdvEnAttente.length === 0 && (
            <p className="text-xs text-teal-600 font-medium mt-2">
              {rdvAujourdhui.length} consultation(s) aujourd'hui
            </p>
          )}
        </div>

        {/* Messages non lus */}
        <div
          onClick={() => navigate('/messages')}
          className="group relative bg-white border border-slate-200/80 shadow-sm
                     rounded-2xl p-5 cursor-pointer
                     hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className={`text-3xl font-black
                ${stats?.messages_non_lus ? 'text-orange-500' : 'text-gray-400'}`}>
                {stats?.messages_non_lus ?? 0}
              </p>
              <p className="text-gray-700 text-sm font-semibold mt-1">Messages</p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0
              ${stats?.messages_non_lus ? 'bg-orange-50' : 'bg-gray-50'}`}>
              💬
            </div>
          </div>
          <p className={`text-xs mt-2 font-medium
            ${stats?.messages_non_lus ? 'text-orange-500' : 'text-gray-400'}`}>
            {stats?.messages_non_lus ? `${stats.messages_non_lus} non lu(s)` : 'Tout est lu'}
          </p>
        </div>
      </div>

      {/* ── Corps principal : 2 colonnes ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* ── Colonne gauche : Agenda (3/5) ─────────────── */}
        <div className="lg:col-span-3 space-y-5">

          {/* Agenda du jour */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm
                          overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-900">📅 Agenda du jour</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {maintenant.toLocaleDateString('fr-FR', {
                    weekday: 'long', day: 'numeric', month: 'long',
                  })}
                </p>
              </div>
              <button
                onClick={() => navigate('/consultations')}
                className="text-xs font-semibold text-teal-800 hover:text-teal-950
                           bg-teal-50 hover:bg-teal-100/90 px-3 py-1.5 rounded-lg
                           transition-colors"
              >
                Tout voir →
              </button>
            </div>

            {rdvAujourdhui.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center px-6">
                <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center
                                justify-center text-3xl mb-3">
                  ✅
                </div>
                <p className="text-gray-500 font-semibold text-sm">
                  Aucune consultation aujourd'hui
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  {rdvAVenir.length > 0
                    ? `${rdvAVenir.length} consultation(s) à venir`
                    : 'Votre journée est libre'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {rdvAujourdhui.map((rdv, idx) => {
                  const heure = new Date(rdv.date_rdv).toLocaleTimeString('fr-FR', {
                    hour: '2-digit', minute: '2-digit',
                  });
                  const initiales =
                    `${rdv.patient_prenom.charAt(0)}${rdv.patient_nom.charAt(0)}`.toUpperCase();
                  const color = avatarColor(rdv.patient_nom);

                  return (
                    <div key={rdv.id}
                         className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50
                                    transition-colors">
                      {/* Heure */}
                      <div className="text-center w-12 flex-shrink-0">
                        <p className="text-xs font-bold text-teal-700">{heure}</p>
                        {idx < rdvAujourdhui.length - 1 && (
                          <div className="w-px h-4 bg-teal-200 mx-auto mt-1"/>
                        )}
                      </div>

                      {/* Avatar */}
                      <div className={`w-10 h-10 rounded-xl ${color} flex items-center
                                      justify-center text-white font-bold text-sm flex-shrink-0`}>
                        {initiales}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate capitalize">
                          {rdv.patient_prenom.toLowerCase()} {rdv.patient_nom.toUpperCase()}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5 truncate">
                          {typeIcon[rdv.type]} {rdv.type}
                          {rdv.motif && ` · ${rdv.motif.slice(0, 35)}${rdv.motif.length > 35 ? '…' : ''}`}
                        </p>
                      </div>

                      {/* Statut */}
                      <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold flex-shrink-0
                        ${rdv.statut === 'confirme'
                          ? 'bg-green-50 text-green-700'
                          : 'bg-yellow-50 text-yellow-700'}`}>
                        {rdv.statut === 'confirme' ? 'Confirmé' : 'En attente'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Prochaines consultations (hors aujourd'hui) */}
          {rdvAVenir.filter(r =>
            new Date(r.date_rdv).toDateString() !== maintenant.toDateString()
          ).length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-900">🗓️ Prochaines consultations</h2>
                <button
                  onClick={() => navigate('/consultations')}
                  className="text-xs font-semibold text-teal-800 hover:text-teal-950
                             bg-teal-50 hover:bg-teal-100/90 px-3 py-1.5 rounded-lg
                             transition-colors"
                >
                  Tout voir →
                </button>
              </div>
              <div className="divide-y divide-gray-50">
                {rdvAVenir
                  .filter(r => new Date(r.date_rdv).toDateString() !== maintenant.toDateString())
                  .slice(0, 4)
                  .map(rdv => {
                    const d = new Date(rdv.date_rdv);
                    const initiales =
                      `${rdv.patient_prenom.charAt(0)}${rdv.patient_nom.charAt(0)}`.toUpperCase();
                    const color = avatarColor(rdv.patient_nom);

                    return (
                      <div key={rdv.id}
                           className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50
                                      transition-colors">
                        {/* Date */}
                        <div className="w-10 text-center flex-shrink-0">
                          <p className="text-lg font-black text-gray-700 leading-none">
                            {d.getDate()}
                          </p>
                          <p className="text-xs text-gray-400 uppercase">
                            {d.toLocaleDateString('fr-FR', { month: 'short' })}
                          </p>
                        </div>

                        <div className={`w-9 h-9 rounded-xl ${color} flex items-center
                                        justify-center text-white font-bold text-xs flex-shrink-0`}>
                          {initiales}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate capitalize">
                            {rdv.patient_prenom.toLowerCase()} {rdv.patient_nom.toUpperCase()}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            {' · '}{typeIcon[rdv.type]} {rdv.type}
                          </p>
                        </div>

                        <span className={`text-xs px-2 py-0.5 rounded-lg font-semibold flex-shrink-0
                          ${rdv.statut === 'confirme'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-yellow-50 text-yellow-700'}`}>
                          {rdv.statut === 'confirme' ? 'Confirmé' : 'En attente'}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        {/* ── Colonne droite : Alertes + Ordonnances (2/5) ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Patients en alerte */}
          <div className={`rounded-2xl overflow-hidden shadow-sm
            ${alertes.length > 0
              ? 'bg-white border border-red-100'
              : 'bg-white border border-slate-200/80'}`}>
            <div className={`px-4 py-3.5 border-b flex items-center justify-between
              ${alertes.length > 0 ? 'border-red-50 bg-red-50/50' : 'border-gray-50'}`}>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${alertes.length > 0 ? 'bg-red-500 animate-pulse' : 'bg-gray-300'}`}/>
                <h2 className={`text-sm font-bold
                  ${alertes.length > 0 ? 'text-red-700' : 'text-gray-600'}`}>
                  Alertes actives
                </h2>
              </div>
              {alertes.length > 0 && (
                <button
                  onClick={() => navigate('/patients')}
                  className="text-xs font-semibold text-red-600 hover:text-red-800
                             bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg
                             transition-colors"
                >
                  Voir →
                </button>
              )}
            </div>

            {alertes.length === 0 ? (
              <div className="flex items-center gap-3 px-4 py-5">
                <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center
                                justify-center text-lg flex-shrink-0">
                  ✅
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-700">Aucune urgence</p>
                  <p className="text-xs text-gray-400">Tous les patients sont stables</p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {alertes.slice(0, 5).map(a => {
                  const initiales =
                    `${a.prenom.charAt(0)}${a.nom.charAt(0)}`.toUpperCase();
                  return (
                    <div
                      key={a.id}
                      onClick={() => navigate(`/patients/${a.id}`)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-red-50/40
                                 transition-colors cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-red-500 flex items-center
                                      justify-center text-white font-bold text-xs flex-shrink-0">
                        {initiales}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate capitalize">
                          {a.prenom.toLowerCase()} {a.nom.toUpperCase()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {a.systolique}/{a.diastolique} mmHg
                        </p>
                      </div>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold flex-shrink-0
                        ${a.niveau === 'critique'
                          ? 'bg-red-100 text-red-700'
                          : a.niveau === 'eleve'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-yellow-100 text-yellow-700'}`}>
                        {a.niveau}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bloc stats textuelles */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-700">Activité du mois</h2>

            <div className="space-y-3">
              {/* Ordonnances */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center
                                justify-center text-base flex-shrink-0">
                  📋
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500 font-medium">Ordonnances émises</span>
                    <span className="font-bold text-gray-800">{stats?.ordonnances_ce_mois ?? 0}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all"
                      style={{ width: `${Math.min((stats?.ordonnances_ce_mois ?? 0) * 10, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Patients */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center
                                justify-center text-base flex-shrink-0">
                  👥
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500 font-medium">Patients suivis</span>
                    <span className="font-bold text-gray-800">{stats?.total_patients ?? 0}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-600 rounded-full transition-all"
                      style={{ width: `${Math.min((stats?.total_patients ?? 0) * 5, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Consultations à venir */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center
                                justify-center text-base flex-shrink-0">
                  📅
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500 font-medium">Consultations à venir</span>
                    <span className="font-bold text-gray-800">{rdvAVenir.length}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-500 rounded-full transition-all"
                      style={{ width: `${Math.min(rdvAVenir.length * 15, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Accès rapide */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { icon: '📋', label: 'Nouvelle ordonnance', to: '/ordonnances/nouvelle', color: 'text-teal-800 bg-teal-50 hover:bg-teal-100' },
              { icon: '💬', label: 'Messagerie',          to: '/messages',             color: 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100' },
              {
                icon: '🗓️',
                label: 'Profil & créneaux',
                to: '/cardiologue/profil/modifier',
                color: 'text-teal-600 bg-teal-50 hover:bg-teal-100',
              },
            ].map(item => (
              <button
                key={item.to}
                onClick={() => navigate(item.to)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl text-center
                           transition-colors ${item.color}`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-xs font-semibold leading-tight">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardCardiologue;
