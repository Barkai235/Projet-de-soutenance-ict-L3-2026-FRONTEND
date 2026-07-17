import React, { useState, useCallback } from 'react';
import { useNavigate }        from 'react-router-dom';
import { adminApi }           from '../../api/admin.api';
import { useAutoRefresh }     from '../../hooks/useAutoRefresh';
import type { StatsAvancees, CardiologueEnAttente, AlerteAdmin }
  from '../../types/admin.types';
import { format }             from 'date-fns';
import { fr }                 from 'date-fns/locale';

/* ═══════════════════════════════════════════════════════════════
   SOUS-COMPOSANTS
═══════════════════════════════════════════════════════════════ */

/* ── Tuile KPI ─────────────────────────────────────────────── */
const KpiCard: React.FC<{
  label: string;
  value: number | string;
  sub:   string;
  icon:  string;
  color: 'blue' | 'amber' | 'red' | 'emerald';
  onClick?: () => void;
}> = ({ label, value, sub, icon, color, onClick }) => {
  const map = {
    blue:    { bar: 'bg-blue-500',    num: 'text-blue-600',    bg: 'bg-blue-50',    border: 'border-blue-100'    },
    amber:   { bar: 'bg-amber-400',   num: 'text-amber-600',   bg: 'bg-amber-50',   border: 'border-amber-200'   },
    red:     { bar: 'bg-rose-500',    num: 'text-rose-600',    bg: 'bg-rose-50',    border: 'border-rose-200'    },
    emerald: { bar: 'bg-emerald-500', num: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
  };
  const c = map[color];
  return (
    <div
      onClick={onClick}
      className={`relative bg-white rounded-2xl border ${c.border} shadow-sm
                  overflow-hidden flex flex-col
                  ${onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200' : ''}`}
    >
      {/* Barre colorée en haut */}
      <div className={`h-1 w-full ${c.bar}`} />
      <div className="p-5 flex items-start justify-between gap-3 flex-1">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
          <p className={`text-4xl font-black mt-2 leading-none ${c.num}`}>{value}</p>
          <p className="text-xs text-slate-400 mt-2 leading-snug">{sub}</p>
        </div>
        <div className={`w-12 h-12 rounded-2xl ${c.bg} flex items-center
                         justify-center text-2xl flex-shrink-0`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

/* ── Ligne d'alerte ────────────────────────────────────────── */
const AlertRow: React.FC<{ alerte: AlerteAdmin }> = ({ alerte }) => {
  const isCritique = alerte.niveau === 'critique';
  return (
    <div className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors">
      <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0
        ${isCritique ? 'bg-rose-500 animate-pulse' : 'bg-amber-400'}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate">
          {alerte.patient_prenom} {alerte.patient_nom}
        </p>
        <p className="text-xs text-slate-500">
          <span className="font-bold text-slate-700">
            {alerte.systolique}/{alerte.diastolique}
          </span>
          {' '}mmHg
          {alerte.medecin_nom && (
            <span className="text-slate-400"> · Dr. {alerte.medecin_prenom} {alerte.medecin_nom}</span>
          )}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className={`text-[10px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full
          ${isCritique ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
          {alerte.niveau}
        </span>
        <span className="text-[10px] text-slate-400">
          {format(new Date(alerte.created_at), 'HH:mm', { locale: fr })}
        </span>
      </div>
    </div>
  );
};

/* ── Carte validation rapide ───────────────────────────────── */
const ValidationMini: React.FC<{
  cardio:    CardiologueEnAttente;
  onValider: (id: number) => void;
  onRefuser: (id: number) => void;
}> = ({ cardio, onValider, onRefuser }) => (
  <div className="px-4 py-3.5 hover:bg-amber-50/50 transition-colors border-b border-amber-50 last:border-0">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500
                      flex items-center justify-center text-white font-black text-sm flex-shrink-0">
        {cardio.prenom?.[0]}{cardio.nom?.[0]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-slate-900 truncate">Dr. {cardio.prenom} {cardio.nom}</p>
        <p className="text-xs text-slate-500 truncate">{cardio.specialite ?? 'Cardiologie'}</p>
        {cardio.ordre_medical && (
          <p className="text-[10px] text-amber-600 font-medium">
            N° {cardio.ordre_medical}
          </p>
        )}
      </div>
      <p className="text-[10px] text-slate-400 flex-shrink-0">
        {format(new Date(cardio.created_at), 'dd MMM', { locale: fr })}
      </p>
    </div>
    <div className="flex gap-2 mt-2.5">
      <button
        onClick={() => onRefuser(cardio.id)}
        className="flex-1 py-1.5 text-xs font-semibold rounded-lg border border-red-200
                   text-red-600 bg-white hover:bg-red-50 transition-colors"
      >
        ✕ Refuser
      </button>
      <button
        onClick={() => onValider(cardio.id)}
        className="flex-1 py-1.5 text-xs font-semibold rounded-lg
                   bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
      >
        ✓ Valider
      </button>
    </div>
  </div>
);

/* ── Indicateur de santé système ───────────────────────────── */
const HealthBar: React.FC<{
  label: string; value: number | string; max?: number;
  color: string; unit?: string;
}> = ({ label, value, max, color, unit = '' }) => {
  const pct = max && typeof value === 'number'
    ? Math.min(Math.round((value / max) * 100), 100)
    : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-baseline">
        <span className="text-xs text-slate-500">{label}</span>
        <span className="text-sm font-black text-slate-800">{value}{unit}</span>
      </div>
      {max !== undefined && (
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${color}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   PAGE PRINCIPALE
═══════════════════════════════════════════════════════════════ */

const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const [stats,   setStats]   = useState<StatsAvancees | null>(null);
  const [pending, setPending] = useState<CardiologueEnAttente[]>([]);
  const [alertes, setAlertes] = useState<AlerteAdmin[]>([]);
  const [loading, setLoading] = useState(true);

  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, pRes, aRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getCardiologuesEnAttente(),
        adminApi.getAlertes(false),
      ]);
      const raw = sRes.data.data ?? sRes.data;
      setStats(raw.stats ?? raw);
      setPending(pRes.data.data ?? []);
      setAlertes((aRes.data.data ?? []).slice(0, 8));
    } finally {
      setLoading(false);
    }
  }, []);

  useAutoRefresh(charger);

  const handleValidation = async (id: number, decision: 'accepte' | 'refuse') => {
    try {
      await adminApi.traiterValidationCardiologue(id, decision);
      await charger();
    } catch { /* géré par ValidationsPage */ }
  };

  const totalUsers = stats ? stats.actifs + stats.inactifs : 0;
  const now = new Date();

  /* ── Chargement initial ─── */
  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-rose-600 border-t-transparent
                          rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-500">
            Chargement de la console…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">

      {/* ══════════ HERO BANNIÈRE ══════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-rose-900
                      rounded-3xl overflow-hidden shadow-2xl">
        {/* Cercles décoratifs */}
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-rose-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 -left-12 w-56 h-56 bg-blue-600/10 rounded-full blur-2xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />

        <div className="relative px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center
                        justify-between gap-4">
          {/* Identité + date */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Système en ligne
              </span>
            </div>
            <h1 className="text-2xl font-black text-white leading-tight">
              Console HyperTrack
            </h1>
            <p className="text-sm text-slate-400 capitalize">
              {format(now, "EEEE d MMMM yyyy · HH'h'mm", { locale: fr })}
            </p>
          </div>

          {/* Statistiques rapides dans le hero */}
          <div className="flex items-center gap-3 flex-wrap">
            {[
              { val: totalUsers,             label: 'Comptes',      color: 'bg-slate-700 text-slate-200' },
              { val: pending.length,          label: 'En attente',   color: pending.length > 0 ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40' : 'bg-slate-700 text-slate-200' },
              { val: stats?.alertes_actives ?? 0, label: 'Alertes', color: (stats?.alertes_actives ?? 0) > 0 ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40' : 'bg-slate-700 text-slate-200' },
            ].map(item => (
              <div key={item.label}
                   className={`rounded-2xl px-5 py-3 text-center ${item.color}`}>
                <p className="text-2xl font-black leading-none">{item.val}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider mt-1 opacity-80">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════ TUILES KPI ════════════════════════════════ */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Utilisateurs"
          value={totalUsers}
          sub={`${stats?.actifs ?? 0} actifs · ${stats?.inactifs ?? 0} inactifs`}
          icon="👥"
          color="blue"
          onClick={() => navigate('/admin/utilisateurs')}
        />
        <KpiCard
          label="Validations"
          value={pending.length}
          sub={pending.length === 0 ? 'Aucune demande en attente' : 'Cardiologues à valider'}
          icon="✅"
          color="amber"
          onClick={() => navigate('/admin/validations')}
        />
        <KpiCard
          label="Alertes actives"
          value={stats?.alertes_actives ?? 0}
          sub={`${stats?.mesures_critiques ?? 0} mesures critiques`}
          icon="🚨"
          color="red"
          onClick={() => navigate('/admin/alertes')}
        />
        <KpiCard
          label="Mesures (aujourd'hui)"
          value={stats?.mesures_today ?? 0}
          sub={`${stats?.total_mesures ?? 0} au total`}
          icon="📈"
          color="emerald"
          onClick={() => navigate('/admin/stats')}
        />
      </div>

      {/* ══════════ CORPS PRINCIPAL : 3 COL GAUCHE + 2 COL DROITE ═══ */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

        {/* ── COLONNE GAUCHE (3/5) ─────────────────────────── */}
        <div className="xl:col-span-3 space-y-6">

          {/* Alertes critiques non résolues */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* En-tête */}
            <div className="px-5 py-4 border-b border-slate-100
                            flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                {alertes.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse flex-shrink-0" />
                )}
                <div>
                  <h2 className="text-sm font-bold text-slate-800">
                    Alertes tensionnelles actives
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {alertes.length > 0
                      ? `${alertes.length} non résolue(s) — mise à jour automatique`
                      : 'Aucune alerte active — la plateforme est stable'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('/admin/alertes')}
                className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200
                           px-3 py-1.5 rounded-lg hover:bg-rose-100 transition-colors flex-shrink-0"
              >
                Tout voir →
              </button>
            </div>

            {alertes.length === 0 ? (
              /* État vide */
              <div className="flex items-center gap-4 px-5 py-8">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100
                                flex items-center justify-center text-3xl flex-shrink-0">
                  ✅
                </div>
                <div>
                  <p className="font-bold text-slate-700">Aucune alerte critique</p>
                  <p className="text-sm text-slate-400 mt-0.5">
                    Tous les patients suivis ont des tensions dans les seuils normaux.
                  </p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {alertes.map(a => <AlertRow key={a.id} alerte={a} />)}
              </div>
            )}
          </div>

          {/* Santé du système */}
          {stats && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-sm font-bold text-slate-800">Santé du système</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Indicateurs de monitoring en temps réel</p>
                </div>
                <button
                  onClick={() => navigate('/admin/stats')}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800
                             bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg
                             hover:bg-slate-100 transition-colors"
                >
                  Stats →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                <HealthBar
                  label="Observance médicaments (30j)"
                  value={stats.observance_globale ?? 0}
                  max={100}
                  unit="%"
                  color={
                    (stats.observance_globale ?? 0) >= 80 ? 'bg-emerald-500' :
                    (stats.observance_globale ?? 0) >= 50 ? 'bg-amber-400' : 'bg-rose-500'
                  }
                />
                <HealthBar
                  label="Ordonnances actives"
                  value={stats.ordonnances_actives}
                  max={Math.max(stats.ordonnances_actives, 50)}
                  color="bg-blue-500"
                />
                <HealthBar
                  label="Messages échangés (7j)"
                  value={stats.messages_7j}
                  max={Math.max(stats.messages_7j, 100)}
                  color="bg-violet-500"
                />
                <HealthBar
                  label="Rappels médicaments actifs"
                  value={stats.rappels_actifs}
                  max={Math.max(stats.rappels_actifs, 100)}
                  color="bg-teal-500"
                />
                <HealthBar
                  label="Alertes résolues"
                  value={stats.alertes_resolues}
                  max={Math.max(stats.alertes_actives + stats.alertes_resolues, 1)}
                  color="bg-emerald-500"
                />
                <HealthBar
                  label="Nouveaux inscrits (7j)"
                  value={stats.new_7j}
                  max={Math.max(stats.new_7j, 20)}
                  color="bg-rose-500"
                />
              </div>

              {/* Grille de compteurs rapides */}
              <div className="mt-5 pt-5 border-t border-slate-100
                              grid grid-cols-3 divide-x divide-slate-100 text-center">
                {[
                  { label: 'Mesures critiques', val: stats.mesures_critiques, color: 'text-rose-600' },
                  { label: 'Comptes actifs',    val: stats.actifs,            color: 'text-emerald-600' },
                  { label: 'Nouveaux (7j)',      val: stats.new_7j,            color: 'text-blue-600' },
                ].map(item => (
                  <div key={item.label} className="py-1 px-2">
                    <p className={`text-2xl font-black ${item.color}`}>{item.val}</p>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide mt-0.5">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── COLONNE DROITE (2/5) ─────────────────────────── */}
        <div className="xl:col-span-2 space-y-6">

          {/* File de validations */}
          <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
            {/* En-tête */}
            <div className="px-5 py-4 border-b border-amber-100
                            bg-gradient-to-r from-amber-50 to-orange-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {pending.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  )}
                  <div>
                    <h2 className="text-sm font-bold text-amber-900">
                      File de validation
                    </h2>
                    <p className="text-xs text-amber-700 mt-0.5">
                      {pending.length === 0
                        ? 'Aucune demande en attente'
                        : `${pending.length} cardiologue${pending.length > 1 ? 's' : ''} à traiter`}
                    </p>
                  </div>
                </div>
                {pending.length > 0 && (
                  <span className="w-7 h-7 rounded-full bg-amber-500 text-white
                                   text-xs font-black flex items-center justify-center shadow-sm">
                    {pending.length > 9 ? '9+' : pending.length}
                  </span>
                )}
              </div>
            </div>

            {/* Corps */}
            {pending.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100
                                flex items-center justify-center text-2xl mb-3">
                  ✅
                </div>
                <p className="text-sm font-bold text-slate-700">File vide</p>
                <p className="text-xs text-slate-400 mt-1">
                  Toutes les demandes ont été traitées.
                </p>
              </div>
            ) : (
              <>
                <div className="divide-y divide-amber-50 max-h-[440px] overflow-y-auto">
                  {pending.map(c => (
                    <ValidationMini
                      key={c.id}
                      cardio={c}
                      onValider={id => handleValidation(id, 'accepte')}
                      onRefuser={id => handleValidation(id, 'refuse')}
                    />
                  ))}
                </div>
                <div className="px-4 py-3 border-t border-amber-100 bg-amber-50/40">
                  <button
                    onClick={() => navigate('/admin/validations')}
                    className="w-full text-xs font-bold text-amber-700 hover:text-amber-900
                               flex items-center justify-center gap-1.5 py-1 transition-colors"
                  >
                    Gérer tous les dossiers en détail →
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Accès rapides */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h2 className="text-sm font-bold text-slate-700 mb-3">Modules</h2>
            <div className="space-y-2">
              {[
                { to: '/admin/utilisateurs', icon: '👥', label: 'Gestion des comptes',   desc: 'Activer · Désactiver · Supprimer', color: 'hover:bg-blue-50 hover:border-blue-200' },
                { to: '/admin/validations',  icon: '✅', label: 'Validations',            desc: 'Dossiers cardiologues en attente', color: 'hover:bg-amber-50 hover:border-amber-200' },
                { to: '/admin/alertes',      icon: '🚨', label: 'Alertes critiques',      desc: 'Tensions hors seuil · Crises',    color: 'hover:bg-rose-50 hover:border-rose-200' },
                { to: '/admin/stats',        icon: '📊', label: 'Statistiques système',   desc: 'Observance · Inscriptions · KPIs', color: 'hover:bg-violet-50 hover:border-violet-200' },
              ].map(item => (
                <button
                  key={item.to}
                  onClick={() => navigate(item.to)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border
                               border-slate-100 text-left transition-all ${item.color}`}
                >
                  <span className="text-xl flex-shrink-0">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                    <p className="text-xs text-slate-400 truncate">{item.desc}</p>
                  </div>
                  <span className="text-slate-300 text-sm flex-shrink-0">›</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
