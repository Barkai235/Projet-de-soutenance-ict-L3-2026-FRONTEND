import React, { useState, useCallback } from 'react';
import { adminApi }       from '../../api/admin.api';
import type { AlerteAdmin } from '../../types/admin.types';
import { useAutoRefresh }  from '../../hooks/useAutoRefresh';
import { format }          from 'date-fns';
import { fr }              from 'date-fns/locale';

/* ── Config sévérité ───────────────────────────────────────── */
const niveauMap: Record<string, {
  bar: string; badge: string; dot: string; label: string;
}> = {
  critique: {
    bar:   'bg-rose-500',
    badge: 'bg-rose-100 text-rose-700 border border-rose-200',
    dot:   'bg-rose-500 animate-pulse',
    label: 'Critique',
  },
  danger: {
    bar:   'bg-orange-400',
    badge: 'bg-orange-100 text-orange-700 border border-orange-200',
    dot:   'bg-orange-400',
    label: 'Danger',
  },
  eleve: {
    bar:   'bg-amber-400',
    badge: 'bg-amber-100 text-amber-700 border border-amber-200',
    dot:   'bg-amber-400',
    label: 'Élevé',
  },
  warning: {
    bar:   'bg-yellow-400',
    badge: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
    dot:   'bg-yellow-400',
    label: 'Attention',
  },
};

const getFallback = (niveau: string) =>
  niveauMap[niveau] ?? niveauMap.danger;

/* ── Carte alerte ──────────────────────────────────────────── */
const AlertCard: React.FC<{ alerte: AlerteAdmin }> = ({ alerte }) => {
  const cfg  = getFallback(alerte.niveau);
  const date = format(new Date(alerte.created_at), 'dd MMM yyyy à HH:mm', { locale: fr });
  const isCrise = alerte.type_alerte === 'crise_hypertensive';

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden
                     transition-shadow hover:shadow-md
                     ${alerte.resolu ? 'opacity-60' : ''}`}>
      {/* Barre de couleur en haut */}
      <div className={`h-1 ${cfg.bar}`} />

      <div className="p-4">
        {/* En-tête : type + statut */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
            <p className="text-sm font-bold text-slate-800">
              {isCrise ? '🚨 Crise hypertensive' : '⚠️ Hypertension stade 2'}
            </p>
          </div>
          <span className={`text-[10px] font-black uppercase tracking-wide px-2.5 py-1
                            rounded-full flex-shrink-0 ${cfg.badge}`}>
            {alerte.resolu ? '✓ Résolue' : cfg.label}
          </span>
        </div>

        {/* Valeur BP — très visible */}
        <div className="bg-slate-50 rounded-xl px-4 py-3 mb-3 flex items-center gap-4">
          <div>
            <p className="text-3xl font-black text-slate-900 leading-none">
              {alerte.systolique}/{alerte.diastolique}
            </p>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">mmHg</p>
          </div>
          <div className="w-px h-10 bg-slate-200" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-500 font-medium">Seuils normaux</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Sys &lt; 140 · Dia &lt; 90
            </p>
          </div>
        </div>

        {/* Infos patient */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 w-16 flex-shrink-0">Patient</span>
            <span className="text-sm font-semibold text-slate-800">
              {alerte.patient_prenom} {alerte.patient_nom}
            </span>
          </div>
          {alerte.medecin_nom && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 w-16 flex-shrink-0">Cardiologue</span>
              <span className="text-sm text-slate-600">
                Dr. {alerte.medecin_prenom} {alerte.medecin_nom}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 w-16 flex-shrink-0">Détecté</span>
            <span className="text-xs text-slate-500">{date}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   PAGE PRINCIPALE
═══════════════════════════════════════════════════════════════ */

type Filtre = 'actives' | 'resolues' | 'toutes';

const FILTRES: { key: Filtre; label: string; icon: string }[] = [
  { key: 'actives',  label: 'Actives',  icon: '●' },
  { key: 'resolues', label: 'Résolues', icon: '✓' },
  { key: 'toutes',   label: 'Toutes',   icon: '◎' },
];

const AlertesAdminPage: React.FC = () => {
  const [alertes, setAlertes] = useState<AlerteAdmin[]>([]);
  const [filtre,  setFiltre]  = useState<Filtre>('actives');
  const [loading, setLoading] = useState(true);

  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const resolu = filtre === 'toutes' ? undefined : filtre === 'resolues';
      const res = await adminApi.getAlertes(resolu);
      setAlertes(res.data.data ?? []);
    } finally {
      setLoading(false);
    }
  }, [filtre]);

  useAutoRefresh(charger);

  const actives  = alertes.filter(a => !a.resolu).length;
  const resolues = alertes.filter(a =>  a.resolu).length;

  return (
    <div className="space-y-6 pb-12">

      {/* ══════════ HERO BANNIÈRE ══════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-slate-900 via-rose-950 to-slate-900
                      rounded-3xl overflow-hidden shadow-2xl">
        <div className="absolute -top-12 -right-12 w-60 h-60 bg-rose-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-8 left-8 w-40 h-40 bg-orange-500/10 rounded-full blur-2xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rose-500/50 to-transparent" />

        <div className="relative px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center
                        justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              {actives > 0
                ? <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                : <span className="w-2 h-2 rounded-full bg-emerald-400" />
              }
              <span className={`text-xs font-bold uppercase tracking-widest
                ${actives > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {actives > 0 ? `${actives} alerte(s) active(s)` : 'Aucune alerte active'}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">Alertes critiques</h1>
            <p className="text-sm text-slate-400">
              Surveillance des tensions hors seuil — hypertension stade 2 &amp; crises
            </p>
          </div>

          {/* Compteurs dans le hero */}
          <div className="flex items-center gap-3">
            <div className="bg-rose-500/20 ring-1 ring-rose-500/40 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-black text-rose-300 leading-none">{actives}</p>
              <p className="text-[10px] text-rose-400 font-bold uppercase tracking-wider mt-1">Actives</p>
            </div>
            <div className="bg-emerald-500/10 ring-1 ring-emerald-500/30 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-black text-emerald-300 leading-none">{resolues}</p>
              <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-1">Résolues</p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════ FILTRES ═══════════════════════════════════ */}
      <div className="flex items-center gap-2">
        {FILTRES.map(f => (
          <button
            key={f.key}
            onClick={() => setFiltre(f.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold
                         border transition-all duration-200
              ${filtre === f.key
                ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:border-slate-300'}`}
          >
            <span className={filtre === f.key && f.key === 'actives' ? 'text-rose-400' :
                             filtre === f.key && f.key === 'resolues' ? 'text-emerald-400' : ''}>
              {f.icon}
            </span>
            {f.label}
            {f.key === 'actives'  && actives  > 0 && (
              <span className="bg-rose-500 text-white text-[10px] font-black rounded-full
                               min-w-[18px] h-[18px] flex items-center justify-center px-0.5">
                {actives > 99 ? '99+' : actives}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ══════════ LISTE ═════════════════════════════════════ */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center space-y-3">
            <div className="animate-spin w-10 h-10 border-4 border-rose-600
                            border-t-transparent rounded-full mx-auto" />
            <p className="text-sm text-slate-400 font-medium">Chargement des alertes…</p>
          </div>
        </div>
      ) : alertes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-14 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-100
                          flex items-center justify-center text-4xl mx-auto mb-4">
            ✅
          </div>
          <p className="text-lg font-bold text-slate-800">Aucune alerte</p>
          <p className="text-sm text-slate-400 mt-1">
            {filtre === 'actives'
              ? 'Tous les patients ont des tensions dans les seuils normaux.'
              : 'Aucune alerte ne correspond à ce filtre.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {alertes.map(a => <AlertCard key={a.id} alerte={a} />)}
        </div>
      )}
    </div>
  );
};

export default AlertesAdminPage;
