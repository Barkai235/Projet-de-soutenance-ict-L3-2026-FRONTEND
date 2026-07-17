import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { StatsAdmin, InscriptionMois } from '../../types/dashboard.types';
import StatCard from '../../components/dashboard/StatCard';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ActiviteJour {
  jour: string;
  nb_mesures: number;
  crises: number;
}

interface RoleRepartition {
  role: string;
  total: number;
}

interface Props {
  stats: StatsAdmin;
  activiteGlobale: ActiviteJour[];
  repartitionRoles: RoleRepartition[];
  inscriptions6mois?: InscriptionMois[];
}

const ROLE_COLORS: Record<string, string> = {
  patient: '#e11d48',
  medecin: '#0d9488',
  cardiologue: '#be123c',
  infirmier: '#0891b2',
  pharmacien: '#ea580c',
  administrateur: '#9f1239',
  aidant: '#64748b',
};

const QUICK_LINKS: { to: string; label: string; icon: string; desc: string }[] = [
  { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: '👥', desc: 'Comptes & validations' },
  { to: '/admin/alertes', label: 'Alertes', icon: '🚨', desc: 'Tensions critiques' },
  { to: '/admin/stats', label: 'Statistiques', icon: '📊', desc: 'Indicateurs détaillés' },
];

const KpiTile: React.FC<{
  label: string;
  value: string | number;
  hint?: string;
  icon: string;
  accent?: 'default' | 'warn' | 'ok';
}> = ({ label, value, hint, icon, accent = 'default' }) => {
  const border =
    accent === 'warn'
      ? 'border-amber-200/80 bg-amber-50/40'
      : accent === 'ok'
        ? 'border-emerald-200/80 bg-emerald-50/30'
        : 'border-rose-100/90 bg-white';
  return (
    <div
      className={
        'rounded-2xl border p-4 shadow-sm flex flex-col gap-1 min-h-[5.5rem] ' + border
      }
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
          {label}
        </span>
        <span className="text-lg" aria-hidden>
          {icon}
        </span>
      </div>
      <p className="text-2xl font-black text-slate-900 tabular-nums leading-tight">{value}</p>
      {hint ? <p className="text-xs text-slate-500 font-medium leading-snug">{hint}</p> : null}
    </div>
  );
};

const DashboardAdmin: React.FC<Props> = ({
  stats,
  activiteGlobale,
  repartitionRoles,
  inscriptions6mois,
}) => {
  const navigate = useNavigate();
  const actifs = stats.actifs ?? stats.total_utilisateurs;
  const inactifs =
    stats.actifs != null ? Math.max(0, stats.total_utilisateurs - stats.actifs) : undefined;

  return (
    <div className="space-y-6">
      {/* En-tête de page + raccourcis */}
      <div className="workspace-header border-rose-200/60 bg-white">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5 w-full">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-600 mb-1">
              Console HyperTrack
            </p>
            <h1 className="workspace-title">Tableau de bord administrateur</h1>
            <p className="workspace-subtitle max-w-xl">
              Vue synthétique de l’activité, des comptes et des alertes cliniques.
            </p>
          </div>
          <div className="flex flex-col gap-1.5 shrink-0 w-full lg:w-auto lg:max-w-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-0.5">
              Modules
            </p>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
            {QUICK_LINKS.map((l) => (
              <button
                key={l.to}
                type="button"
                onClick={() => navigate(l.to)}
                className={
                  'flex items-center gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/50 ' +
                  'px-4 py-3 text-left transition-all hover:bg-rose-100/60 hover:border-rose-300 ' +
                  'hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50'
                }
              >
                <span className="text-2xl" aria-hidden>
                  {l.icon}
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-900">{l.label}</span>
                  <span className="block text-[11px] text-slate-500">{l.desc}</span>
                </span>
              </button>
            ))}
            </div>
          </div>
        </div>
      </div>

      {/* Synthèse — 4 tuiles compactes */}
      <section aria-label="Indicateurs clés">
        <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-rose-600" aria-hidden />
          Synthèse
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiTile
            label="Utilisateurs"
            value={stats.total_utilisateurs}
            hint={`+${stats.nouveaux_ce_mois} ce mois`}
            icon="👤"
          />
          <KpiTile
            label="Comptes actifs"
            value={actifs}
            hint={inactifs != null ? `${inactifs} inactif(s)` : undefined}
            icon="🟢"
            accent="ok"
          />
          <KpiTile
            label="Alertes actives"
            value={stats.alertes_actives}
            hint="Tensions à traiter"
            icon="🚨"
            accent={stats.alertes_actives > 0 ? 'warn' : 'ok'}
          />
          <KpiTile
            label="Mesures (7 j.)"
            value={stats.mesures_semaine}
            hint={`${stats.mesures_aujourd_hui} aujourd’hui`}
            icon="📈"
          />
        </div>
      </section>

      {/* Détail par domaine */}
      <section aria-label="Répartition métier">
        <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-rose-600" aria-hidden />
          Par domaine
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            titre="Patients"
            icone="🏥"
            valeur={stats.total_patients}
            couleur="rose"
          />
          <StatCard
            titre="Cardiologues"
            icone="🩺"
            valeur={stats.total_medecins}
            couleur="gray"
          />
          <StatCard
            titre="Ordonnances actives"
            icone="📋"
            valeur={stats.ordonnances_actives ?? stats.nouveaux_ce_mois}
            sousTitre={stats.ordonnances_actives ? 'prescriptions' : 'proxy nouveaux (30j)'}
            couleur="rose"
          />
          <StatCard
            titre="Messages (7 j.)"
            icone="💬"
            valeur={stats.messages_semaine}
            couleur="gray"
          />
        </div>
      </section>

      {/* Graphiques */}
      <section aria-label="Graphiques" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {inscriptions6mois && inscriptions6mois.length > 0 ? (
          <div className="rounded-2xl border border-rose-100/90 bg-white shadow-sm p-5 flex flex-col">
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">Évolution des inscriptions</h3>
              <p className="text-xs text-slate-500 mt-0.5">Six derniers mois</p>
            </div>
            <div className="min-h-[240px]">
              <ResponsiveContainer width="100%" height={228}>
                <LineChart data={inscriptions6mois} margin={{ top: 5, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffe4e6" />
                  <XAxis dataKey="mois" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid #fecdd3' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#9f1239"
                    strokeWidth={2}
                    name="Total"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="patients"
                    stroke="#e11d48"
                    strokeWidth={2}
                    name="Patients"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="medecins"
                    stroke="#fb7185"
                    strokeWidth={2}
                    name="Cardiologues"
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : activiteGlobale?.length > 0 ? (
          <div className="rounded-2xl border border-rose-100/90 bg-white shadow-sm p-5 flex flex-col">
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">Activité récente</h3>
              <p className="text-xs text-slate-500 mt-0.5">Mesures et crises sur 30 jours</p>
            </div>
            <div className="min-h-[240px]">
              <ResponsiveContainer width="100%" height={228}>
                <LineChart data={activiteGlobale} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffe4e6" />
                  <XAxis
                    dataKey="jour"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v) => (v ? String(v).slice(5) : '')}
                  />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid #fecdd3' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="nb_mesures"
                    stroke="#e11d48"
                    strokeWidth={2}
                    name="Mesures"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="crises"
                    stroke="#9f1239"
                    strokeWidth={2}
                    name="Crises"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-rose-200 bg-rose-50/30 p-8 text-center text-slate-500 text-sm">
            Aucune série temporelle à afficher pour l’instant.
          </div>
        )}

        <div className="rounded-2xl border border-rose-100/90 bg-white shadow-sm p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">Répartition des rôles</h3>
            <p className="text-xs text-slate-500 mt-0.5">Part des comptes par type</p>
          </div>
          <ul className="space-y-4">
            {repartitionRoles.map((r) => {
              const pct =
                stats.total_utilisateurs > 0
                  ? Math.round((r.total / stats.total_utilisateurs) * 100)
                  : 0;
              const color = ROLE_COLORS[r.role] ?? '#64748b';
              return (
                <li key={r.role}>
                  <div className="flex justify-between items-baseline gap-2 text-sm mb-1.5">
                    <span className="font-semibold capitalize text-slate-800">{r.role}</span>
                    <span className="text-slate-500 tabular-nums">
                      <span className="font-bold text-slate-700">{r.total}</span>
                      <span className="text-slate-400"> · {pct}%</span>
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden ring-1 ring-slate-200/60">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${color}, ${color}cc)`,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default DashboardAdmin;
