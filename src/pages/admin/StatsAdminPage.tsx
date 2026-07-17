import React, { useEffect, useState } from 'react';
import { adminApi }    from '../../api/admin.api';
import type { StatsAvancees } from '../../types/admin.types';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { format } from 'date-fns';
import { fr }     from 'date-fns/locale';

/* ── Tuile stat ─────────────────────────────────────────────── */
const StatTile: React.FC<{
  label:    string;
  value:    number | string;
  sub?:     string;
  icon:     string;
  color:    'emerald' | 'blue' | 'rose' | 'amber' | 'violet' | 'teal' | 'orange' | 'slate';
}> = ({ label, value, sub, icon, color }) => {
  const map = {
    emerald: { top: 'bg-emerald-500', num: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
    blue:    { top: 'bg-blue-500',    num: 'text-blue-600',    bg: 'bg-blue-50',    border: 'border-blue-100'    },
    rose:    { top: 'bg-rose-500',    num: 'text-rose-600',    bg: 'bg-rose-50',    border: 'border-rose-100'    },
    amber:   { top: 'bg-amber-400',   num: 'text-amber-600',   bg: 'bg-amber-50',   border: 'border-amber-100'   },
    violet:  { top: 'bg-violet-500',  num: 'text-violet-600',  bg: 'bg-violet-50',  border: 'border-violet-100'  },
    teal:    { top: 'bg-teal-500',    num: 'text-teal-600',    bg: 'bg-teal-50',    border: 'border-teal-100'    },
    orange:  { top: 'bg-orange-500',  num: 'text-orange-600',  bg: 'bg-orange-50',  border: 'border-orange-100'  },
    slate:   { top: 'bg-slate-500',   num: 'text-slate-600',   bg: 'bg-slate-50',   border: 'border-slate-200'   },
  };
  const c = map[color];
  return (
    <div className={`bg-white rounded-2xl border ${c.border} shadow-sm overflow-hidden`}>
      <div className={`h-1 ${c.top}`} />
      <div className="p-5 flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
          <p className={`text-3xl font-black mt-2 leading-none ${c.num}`}>{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1.5 font-medium">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-2xl ${c.bg} flex items-center
                         justify-center text-2xl flex-shrink-0`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

interface EvolutionMois { mois: string; total: number; patients: number; medecins: number; }

/* ═══════════════════════════════════════════════════════════════
   PAGE PRINCIPALE
═══════════════════════════════════════════════════════════════ */
const StatsAdminPage: React.FC = () => {
  const [stats,     setStats]     = useState<StatsAvancees | null>(null);
  const [evolution, setEvolution] = useState<EvolutionMois[]>([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    adminApi.getStats()
      .then(res => {
        const d = res.data.data ?? res.data;
        setStats(d.stats ?? d);
        setEvolution(d.evolution ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="animate-spin w-10 h-10 border-4 border-rose-600
                          border-t-transparent rounded-full mx-auto" />
          <p className="text-sm text-slate-400 font-medium">Calcul des statistiques…</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const observancePct = stats.observance_globale ?? 0;
  const observanceColor =
    observancePct >= 80 ? 'text-emerald-600' :
    observancePct >= 50 ? 'text-amber-600'   : 'text-rose-600';

  const now = new Date();

  return (
    <div className="space-y-6 pb-12">

      {/* ══════════ HERO BANNIÈRE ══════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-rose-900
                      rounded-3xl overflow-hidden shadow-2xl">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-rose-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-slate-700/20 rounded-full blur-2xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />

        <div className="relative px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center
                        justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-rose-400">
                Rapport généré le {format(now, 'd MMMM yyyy à HH:mm', { locale: fr })}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">Statistiques système</h1>
            <p className="text-sm text-slate-400">
              Indicateurs d'activité, observance et inscriptions — HyperTrack
            </p>
          </div>

          {/* Highlights */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="bg-rose-500/20 ring-1 ring-rose-500/40 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-black text-rose-200 leading-none">
                {stats.actifs + stats.inactifs}
              </p>
              <p className="text-[10px] text-rose-400 font-bold uppercase tracking-wider mt-1">Comptes</p>
            </div>
            <div className={`rounded-2xl px-5 py-3 text-center ring-1
              ${observancePct >= 80
                ? 'bg-emerald-500/15 ring-emerald-500/30'
                : observancePct >= 50
                  ? 'bg-amber-500/15 ring-amber-500/30'
                  : 'bg-rose-500/15 ring-rose-500/30'}`}>
              <p className={`text-2xl font-black leading-none
                ${observancePct >= 80 ? 'text-emerald-300' :
                  observancePct >= 50 ? 'text-amber-300' : 'text-rose-300'}`}>
                {observancePct}%
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider mt-1 text-slate-400">
                Observance
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════ GRILLE PRINCIPALE 8 TUILES ════════════════ */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
          <span className="w-4 h-px bg-slate-300" /> Comptes &amp; activité
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatTile
            label="Comptes actifs"
            value={stats.actifs}
            sub={`${stats.inactifs} inactif(s)`}
            icon="✅" color="emerald"
          />
          <StatTile
            label="Nouveaux (7 jours)"
            value={stats.new_7j}
            sub="dernière semaine"
            icon="✨" color="blue"
          />
          <StatTile
            label="Mesures au total"
            value={stats.total_mesures}
            sub={`${stats.mesures_today} aujourd'hui`}
            icon="📊" color="teal"
          />
          <StatTile
            label="Mesures critiques"
            value={stats.mesures_critiques}
            sub={stats.mesures_critiques === 0 ? 'Aucune mesure critique' : 'Dépassement seuil'}
            icon="🚨" color={stats.mesures_critiques > 0 ? 'rose' : 'emerald'}
          />
        </div>
      </div>

      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
          <span className="w-4 h-px bg-slate-300" /> Suivi clinique
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatTile
            label="Alertes actives"
            value={stats.alertes_actives}
            sub={`${stats.alertes_resolues} résolues`}
            icon="⚠️" color={stats.alertes_actives > 0 ? 'amber' : 'emerald'}
          />
          <StatTile
            label="Ordonnances"
            value={stats.ordonnances_actives}
            sub="prescriptions en cours"
            icon="💊" color="violet"
          />
          <StatTile
            label="Observance (30j)"
            value={`${observancePct}%`}
            sub={
              observancePct >= 80 ? 'Bonne observance' :
              observancePct >= 50 ? 'Observance modérée' : 'Observance insuffisante'
            }
            icon="📋" color={observancePct >= 80 ? 'emerald' : observancePct >= 50 ? 'amber' : 'rose'}
          />
          <StatTile
            label="Messages (7 jours)"
            value={stats.messages_7j}
            sub="échanges patient-médecin"
            icon="💬" color="slate"
          />
        </div>
      </div>

      {/* ══════════ GRAPHIQUE ÉVOLUTION ═══════════════════════ */}
      {evolution.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-start justify-between mb-6 gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Évolution des inscriptions
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Nouveaux comptes sur les 6 derniers mois
              </p>
            </div>
            {/* Légende manuelle */}
            <div className="flex items-center gap-4 flex-shrink-0 flex-wrap justify-end">
              {[
                { color: 'bg-rose-500',    label: 'Total'       },
                { color: 'bg-blue-500',    label: 'Patients'    },
                { color: 'bg-violet-500',  label: 'Cardiologues'},
              ].map(l => (
                <span key={l.label} className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className={`w-3 h-1.5 rounded-full ${l.color}`} />
                  {l.label}
                </span>
              ))}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={evolution} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="mois"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                  boxShadow: '0 8px 30px rgba(0,0,0,.08)',
                }}
              />
              <Legend wrapperStyle={{ display: 'none' }} />
              <Line
                type="monotone" dataKey="total"
                stroke="#e11d48" strokeWidth={2.5}
                name="Total" dot={{ r: 4, fill: '#e11d48' }} activeDot={{ r: 6 }}
              />
              <Line
                type="monotone" dataKey="patients"
                stroke="#3b82f6" strokeWidth={2.5}
                name="Patients" dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }}
              />
              <Line
                type="monotone" dataKey="medecins"
                stroke="#8b5cf6" strokeWidth={2}
                name="Cardiologues" dot={{ r: 3, fill: '#8b5cf6' }} activeDot={{ r: 5 }}
                strokeDasharray="5 3"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ══════════ BILAN OBSERVANCE ══════════════════════════ */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-base font-bold text-slate-900 mb-4">Bilan d'observance globale</h3>
        <div className="flex items-center gap-6 flex-wrap">
          {/* Jauge circulaire simulée */}
          <div className="relative w-28 h-28 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9155" fill="none"
                stroke="#f1f5f9" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.9155" fill="none"
                stroke={observancePct >= 80 ? '#10b981' : observancePct >= 50 ? '#f59e0b' : '#e11d48'}
                strokeWidth="3"
                strokeDasharray={`${observancePct} ${100 - observancePct}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className={`text-xl font-black leading-none ${observanceColor}`}>
                {observancePct}%
              </p>
              <p className="text-[9px] text-slate-400 font-bold mt-0.5">Observance</p>
            </div>
          </div>

          {/* Barres détail */}
          <div className="flex-1 min-w-0 space-y-3">
            {[
              {
                label: 'Médicaments pris',
                pct: observancePct,
                color: observancePct >= 80 ? 'bg-emerald-500' :
                       observancePct >= 50 ? 'bg-amber-400' : 'bg-rose-500',
              },
              {
                label: 'Rappels configurés',
                pct: Math.min(Math.round((stats.rappels_actifs / Math.max(stats.actifs, 1)) * 100), 100),
                color: 'bg-violet-500',
              },
              {
                label: 'Patients suivis actifs',
                pct: Math.min(Math.round((stats.actifs / Math.max(stats.actifs + stats.inactifs, 1)) * 100), 100),
                color: 'bg-blue-500',
              },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between items-baseline mb-1.5">
                  <span className="text-xs text-slate-500 font-medium">{item.label}</span>
                  <span className="text-xs font-black text-slate-700">{item.pct}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsAdminPage;
