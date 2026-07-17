import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBadges } from '../../hooks/useBadges';

/**
 * Hub « Plus » — mêmes entrées que l’app mobile (PatientPlusScreen).
 * Carte & Aide : liens secondaires (présents sur le web, absents du menu Plus mobile).
 */
const PatientPlusPage: React.FC = () => {
  const navigate = useNavigate();
  const badges = useBadges();

  const alertesNav = useMemo(
    () =>
      badges.mesures +
      badges.rappels +
      badges.ordonnances +
      badges.rdv +
      badges.demandes +
      badges.accueil,
    [badges]
  );

  const rows: {
    icon: string;
    title: string;
    subtitle: string;
    to: string;
    badge?: number;
  }[] = [
    {
      icon: '📥',
      title: 'Suivi cardiologue',
      subtitle: 'Demande de suivi, mes demandes',
      to: '/mes-demandes',
      badge: badges.demandes,
    },
    {
      icon: '📅',
      title: 'Rendez-vous',
      subtitle: 'Demandes et consultations',
      to: '/rendez-vous',
      badge: badges.rdv,
    },
    {
      icon: '🚨',
      title: 'Alertes',
      subtitle: 'Notifications (hors messagerie)',
      to: '/notifications',
      badge: alertesNav > 0 ? alertesNav : undefined,
    },
    {
      icon: '📤',
      title: 'Rapport',
      subtitle: 'Aperçu et téléchargement du suivi',
      to: '/rapports',
    },
    {
      icon: '👤',
      title: 'Mon profil',
      subtitle: 'Compte, photo, paramètres',
      to: '/profil',
    },
  ];

  return (
    <div className="w-full min-h-[60vh] flex flex-col">
      <div
        className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-600 via-teal-600 to-teal-800
                   px-5 py-7 sm:px-7 sm:py-8 shadow-lg shadow-emerald-900/20 text-white"
      >
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Plus</h1>
        <p className="mt-2 text-sm text-teal-100/90 max-w-lg leading-relaxed">
          Suivi, rendez-vous, alertes, rapport et profil — comme dans l’application mobile.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-emerald-100/80 bg-white shadow-sm overflow-hidden">
        {rows.map((r, i) => (
          <button
            key={r.title}
            type="button"
            onClick={() => navigate(r.to)}
            className={[
              'w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-emerald-50/90',
              i < rows.length - 1 ? 'border-b border-slate-100' : '',
            ].join(' ')}
          >
            <span className="text-2xl shrink-0" aria-hidden>
              {r.icon}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block font-bold text-slate-900 text-[15px]">{r.title}</span>
              <span className="block text-xs text-slate-500 mt-0.5">{r.subtitle}</span>
            </span>
            {r.badge != null && r.badge > 0 ? (
              <span className="min-w-[1.35rem] h-6 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                {r.badge > 99 ? '99+' : r.badge}
              </span>
            ) : null}
            <span className="text-slate-300 text-xl font-light shrink-0" aria-hidden>
              ›
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-3 text-xs text-slate-600">
        <p className="font-semibold text-slate-700 mb-2">Autres (web)</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/carte')}
            className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-emerald-50 hover:border-emerald-200"
          >
            🗺️ Carte des centres
          </button>
          <button
            type="button"
            onClick={() => navigate('/assistant')}
            className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-emerald-50 hover:border-emerald-200"
          >
            💡 Aide & FAQ
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientPlusPage;
