import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { mesureApi }        from '../../api/mesure.api';
import { useAuthStore }     from '../../store/auth.store';
import type { Mesure, StatistiquesMesure } from '../../types/mesure.types';
import MesureCard   from '../../components/mesures/MesureCard';
import TensionChart from '../../components/mesures/TensionChart';
import StatutBadge  from '../../components/mesures/StatutBadge';
import { useAutoRefresh }   from '../../hooks/useAutoRefresh';
import { format } from 'date-fns';
import { fr }     from 'date-fns/locale';
import TrashIcon  from '../../components/ui/TrashIcon';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';
import { LISTE_BULK_SUPPRESSION_MIN } from '../../utils/listeBulkSeuil.utils';

/* ── Couleurs déterministes pour avatars ────────────────── */
const AVATAR_COLORS = [
  'bg-teal-500', 'bg-emerald-600', 'bg-cyan-600',
  'bg-teal-600', 'bg-sky-600', 'bg-slate-500',
];
const avatarColor = (name: string) =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

const statutCfg: Record<string, { label: string; bg: string; dot: string }> = {
  normal:           { label: 'Normal',          bg: 'bg-green-50  text-green-700  border border-green-200',  dot: 'bg-green-500'  },
  pre_hypertension: { label: 'Pré-HTA',         bg: 'bg-yellow-50 text-yellow-700 border border-yellow-200', dot: 'bg-yellow-500' },
  hypertension_1:   { label: 'HTA stade 1',     bg: 'bg-orange-50 text-orange-700 border border-orange-200', dot: 'bg-orange-500' },
  hypertension_2:   { label: 'HTA stade 2',     bg: 'bg-red-50    text-red-700    border border-red-200',    dot: 'bg-red-500'    },
  crise:            { label: 'Crise hypertens.', bg: 'bg-red-100   text-red-800    border border-red-300',    dot: 'bg-red-700'    },
};

/* ── Vue cardiologue — mesures de tous ses patients ──────── */
const VueCardiologue: React.FC<{ mesures: Mesure[] }> = ({ mesures }) => {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState('');

  /* Grouper par patient */
  const parPatient = mesures.reduce<Record<string, Mesure[]>>((acc, m) => {
    const nom = `${m.patient_prenom ?? ''} ${m.patient_nom ?? ''}`.trim() || `Patient #${m.patient_id}`;
    if (!acc[nom]) acc[nom] = [];
    acc[nom].push(m);
    return acc;
  }, {});

  const filtres = Object.entries(parPatient).filter(([nom]) =>
    !recherche || nom.toLowerCase().includes(recherche.toLowerCase())
  );

  if (mesures.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-14 text-center">
        <p className="text-5xl mb-3">📊</p>
        <p className="text-gray-500 font-semibold">Aucune mesure reçue</p>
        <p className="text-gray-400 text-sm mt-1">Vos patients n'ont pas encore envoyé de mesures.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Recherche patient */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          placeholder="🔍  Rechercher un patient…"
          className="rounded-xl border border-gray-200 px-3.5 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-teal-500/40
                     bg-gray-50 placeholder-gray-400 w-60"
        />
        <span className="text-sm text-gray-400 ml-auto">
          {filtres.length} patient(s) · {mesures.length} mesure(s)
        </span>
      </div>

      {filtres.map(([nom, mList]) => {
        const derniere = mList[0];
        const cfg      = derniere ? (statutCfg[derniere.statut] ?? statutCfg.normal) : null;
        const hasCrise = mList.some(m => m.statut === 'crise' || m.statut === 'hypertension_2');

        return (
          <div key={nom} className={`bg-white rounded-2xl border shadow-sm overflow-hidden
            ${hasCrise ? 'border-red-200' : 'border-gray-100'}`}>

            {/* Header patient */}
            <div className={`flex items-center gap-4 px-5 py-4 border-b
              ${hasCrise ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-100'}`}>
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                               text-white font-bold text-sm flex-shrink-0
                               ${avatarColor(nom)}`}>
                {nom.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
              </div>

              <div className="flex-1 min-w-0">
                <p className={`font-bold text-sm ${hasCrise ? 'text-red-800' : 'text-gray-800'}`}>
                  {nom}
                </p>
                <p className="text-xs text-gray-400">{mList.length} mesure(s)</p>
              </div>

              {/* Badge dernière mesure */}
              {derniere && cfg && (
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
                                    flex items-center gap-1.5 ${cfg.bg}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}/>
                    {derniere.systolique}/{derniere.diastolique} mmHg
                  </span>
                </div>
              )}

              {hasCrise && (
                <span className="text-xs font-bold text-red-600 bg-red-100 px-2.5 py-1
                                  rounded-full animate-pulse">
                  ⚠️ Alerte
                </span>
              )}
            </div>

            {/* Liste des mesures */}
            <div className="p-4 space-y-2">
              {mList.slice(0, 5).map(m => {
                const c = statutCfg[m.statut] ?? statutCfg.normal;
                return (
                  <div
                    key={m.id}
                    onClick={() => navigate(`/mesures/${m.id}`)}
                    className="flex items-center gap-4 px-4 py-3 rounded-xl border
                               border-gray-100 bg-gray-50 hover:bg-gray-100
                               cursor-pointer transition-colors group"
                  >
                    {/* Valeurs */}
                    <div className="flex-1 flex items-center gap-3 flex-wrap">
                      <span className="text-lg font-bold text-gray-800">
                        {m.systolique}/{m.diastolique}
                        <span className="text-xs font-normal text-gray-400 ml-1">mmHg</span>
                      </span>
                      {m.pouls && (
                        <span className="text-sm text-gray-500">
                          ♥ {m.pouls} bpm
                        </span>
                      )}
                    </div>

                    {/* Statut */}
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
                                      flex items-center gap-1.5 ${c.bg}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`}/>
                      {c.label}
                    </span>

                    {/* Date */}
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {format(new Date(m.date_mesure), 'dd MMM HH:mm', { locale: fr })}
                    </span>

                    <span className="text-xs text-gray-300 group-hover:text-teal-600
                                     transition-colors flex-shrink-0">→</span>
                  </div>
                );
              })}
              {mList.length > 5 && (
                <p className="text-xs text-center text-gray-400 pt-1">
                  + {mList.length - 5} mesure(s) supplémentaire(s)
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ── Page principale ─────────────────────────────────────── */
const MesuresPage: React.FC = () => {
  const navigate            = useNavigate();
  const { user }            = useAuthStore();
  const isCardiologue       = user?.role === 'cardiologue';

  const [mesures, setMesures] = useState<Mesure[]>([]);
  const [stats,   setStats]   = useState<StatistiquesMesure | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const charger = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isCardiologue) {
        const res = await mesureApi.mesuresCardiologue();
        const payload = res.data.data;
        setMesures(Array.isArray(payload) ? payload : (payload.mesures ?? []));
      } else {
        const [resMesures, resStats] = await Promise.all([
          mesureApi.lister({ limit: 30 }),
          mesureApi.statistiques(),
        ]);
        setMesures(resMesures.data.data.mesures);
        setStats(resStats.data.data);
      }
    } catch {
      setError('Erreur lors du chargement des mesures');
    } finally {
      setLoading(false);
    }
  }, [isCardiologue]);

  useAutoRefresh(charger);

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer cette mesure ?')) return;
    try {
      await mesureApi.supprimer(id);
      charger();
    } catch {
      setError('Erreur lors de la suppression');
    }
  };

  const handleDeleteToutes = async () => {
    if (mesures.length === 0) return;
    if (!confirm(`Supprimer les ${mesures.length} mesures de l'historique ? Cette action est irréversible.`)) return;
    try {
      await mesureApi.supprimerToutes();
      charger();
    } catch {
      setError('Erreur lors de la suppression groupée');
    }
  };

  /* ── Vue cardiologue ────────────────────────────────── */
  if (isCardiologue) {
    return (
      <div className="space-y-5">
        <CardiologueSectionHero variant="mesures" />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"/>
          </div>
        ) : (
          <VueCardiologue mesures={mesures} />
        )}
      </div>
    );
  }

  /* ── Vue patient ──────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full"/>
      </div>
    );
  }

  return (
    <div className="space-y-5">

      {/* ── En-tête : même dégradé émeraude/teal que les autres pages patient ─── */}
      <div className="relative bg-gradient-to-r from-emerald-600 to-teal-800 rounded-2xl p-5 overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/5 rounded-full"/>
        <div className="absolute right-16 top-10  w-20 h-20 bg-white/5 rounded-full"/>
        <div className="relative flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-white text-xl font-black tracking-tight">🩺 Ma tension</h1>
            <p className="text-white/80 text-sm mt-0.5">
              Historique et tendances de votre pression artérielle
            </p>
            {stats?.derniere_mesure && (
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="bg-white/20 text-white text-sm font-bold px-3 py-1.5 rounded-xl">
                  {stats.derniere_mesure.systolique}/{stats.derniere_mesure.diastolique} mmHg
                </span>
                {stats.classification && (
                  <StatutBadge statut={stats.classification.statut} size="sm" />
                )}
              </div>
            )}
          </div>
          <button
            onClick={() => navigate('/mesures/ajouter')}
            className="bg-white/20 hover:bg-white/30 text-white font-semibold
                       px-4 py-2.5 rounded-xl transition-colors shadow-sm text-sm flex-shrink-0"
          >
            + Nouvelle mesure
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* ── Statistiques ─────────────────────────────────── */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

          {/* Dernière mesure */}
          <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-4 space-y-1">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Dernière mesure</p>
            {stats.derniere_mesure ? (
              <>
                <p className="text-2xl font-black text-emerald-700">
                  {stats.derniere_mesure.systolique}/{stats.derniere_mesure.diastolique}
                </p>
                <p className="text-xs text-gray-400">mmHg</p>
              </>
            ) : (
              <p className="text-gray-400 text-sm pt-1">Aucune</p>
            )}
          </div>

          {/* Moyenne 7 jours */}
          <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-4 space-y-1">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Moy. 7 jours</p>
            <p className="text-2xl font-black text-teal-700">
              {stats.moyennes_7_jours?.moy_systolique ?? '—'}/{stats.moyennes_7_jours?.moy_diastolique ?? '—'}
            </p>
            <p className="text-xs text-gray-400">mmHg</p>
          </div>

          {/* Moyenne 30 jours */}
          <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-4 space-y-1">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Moy. 30 jours</p>
            <p className="text-2xl font-black text-emerald-800">
              {stats.moyennes_30_jours?.moy_systolique ?? '—'}/{stats.moyennes_30_jours?.moy_diastolique ?? '—'}
            </p>
            <p className="text-xs text-gray-400">mmHg</p>
          </div>

          {/* Total ce mois */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl
                          border border-emerald-100 shadow-sm p-4 space-y-1">
            <p className="text-xs text-emerald-700 font-semibold uppercase tracking-wide">Ce mois-ci</p>
            <p className="text-2xl font-black text-emerald-800">
              {stats.moyennes_30_jours?.total_mesures ?? 0}
            </p>
            <p className="text-xs text-emerald-600/90">mesures enregistrées</p>
          </div>
        </div>
      )}

      {/* ── Graphique ────────────────────────────────────── */}
      {mesures.length >= 2 && (
        <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">📈 Évolution tensionnelle</h2>
              <p className="text-xs text-slate-500 mt-0.5">Courbe systolique, diastolique et pouls</p>
            </div>
          </div>
          <TensionChart mesures={mesures} />
        </div>
      )}

      {/* ── Historique ───────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-emerald-50/80 flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">📋 Historique des mesures</h2>
            <p className="text-xs text-slate-500 mt-0.5">{mesures.length} mesures enregistrées</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {mesures.length >= LISTE_BULK_SUPPRESSION_MIN && (
              <button
                type="button"
                onClick={handleDeleteToutes}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-800
                           bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                <TrashIcon className="w-3.5 h-3.5 shrink-0" />
                Tout supprimer
              </button>
            )}
          </div>
        </div>

        {mesures.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center
                            justify-center text-3xl mb-4">📊</div>
            <p className="text-gray-700 font-semibold">Aucune mesure enregistrée</p>
            <p className="text-gray-400 text-sm mt-1">
              Utilisez le bouton <strong className="text-emerald-700">+ Nouvelle mesure</strong> ci-dessus pour enregistrer votre première mesure.
            </p>
          </div>
        ) : (
          <div className="p-4 grid gap-3">
            {mesures.map(m => (
              <MesureCard
                key={m.id}
                mesure={m}
                onDelete={handleDelete}
                onDetail={id => navigate(`/mesures/${id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MesuresPage;
