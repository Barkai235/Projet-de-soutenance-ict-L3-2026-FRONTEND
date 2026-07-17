/**
 * Architecture UI — rôle cardiologue
 * ───────────────────────────────────
 * • AppRouter : les routes cardiologue utilisent le wrapper PC() → ce layout (pas AppLayout / Sidebar).
 * • Pages : /dashboard, /patients, … ; compte & profil sous /cardiologue/profil (comme /admin/profil).
 * • Navigation : barre d’onglets horizontale (sticky) + en-tête avec marque et menu utilisateur.
 */
import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { CardiologueThemeProvider } from '../../contexts/CardiologueThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useBadges, type Badges } from '../../hooks/useBadges';
import '../../styles/cardiologue-space.css';

/** Libellés courts pour tout afficher sur une ligne ; `title` = infobulle complète */
const NAV_ITEMS: { to: string; label: string; title: string; icon: string }[] = [
  { to: '/dashboard',      label: 'Accueil',   title: 'Tableau de bord',              icon: '🏠' },
  /** Valider les demandes avant messagerie / RDV avec le patient. */
  { to: '/demandes',       label: 'Demandes',  title: 'Demandes d’assignation (à traiter en premier)', icon: '📥' },
  { to: '/patients',       label: 'Patients',  title: 'Patients actuellement suivis', icon: '👥' },
  { to: '/consultations',  label: 'RDV',       title: 'Confirmer ou refuser les demandes de rendez-vous', icon: '📅' },
  { to: '/messages',       label: 'Messages',  title: 'Messagerie (patients assignés)', icon: '💬' },
  { to: '/mesures',        label: 'Mesures',   title: 'Mesures de tension patients',  icon: '🩺' },
  { to: '/ordonnances',    label: 'Ordo',      title: 'Prescriptions pour patients suivis', icon: '📋' },
];

/** Compte : comme l’admin — accès direct au profil ; modifier / MDP / paramètres depuis la page profil */
const PROFILE_LINKS: { to: string; label: string }[] = [
  { to: '/cardiologue/profil', label: 'Mon profil' },
];

function badgeForPath(to: string, badges: Badges): number {
  switch (to) {
    case '/dashboard':      return badges.accueil;
    case '/mesures':        return badges.mesures;
    case '/ordonnances':    return badges.ordonnances;
    case '/messages':       return badges.messages;
    case '/consultations':  return badges.consultations;
    case '/demandes':       return badges.demandes;
    case '/patients':       return badges.patients;
    default:                return 0;
  }
}

const CardiologueLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const badges = useBadges();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initiales =
    `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}`.toUpperCase() || '?';

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <CardiologueThemeProvider>
    <div className="cardiologue-space min-h-screen bg-[#f4f7f9] flex flex-col">
      {/* En-tête principal */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/90 shadow-sm">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-3 min-w-0 text-left group"
          >
            <div
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-slate-800
                         flex items-center justify-center shadow-md shadow-teal-900/15
                         ring-1 ring-white/20 flex-shrink-0"
            >
              <span className="text-white font-black text-lg tracking-tight">H</span>
            </div>
            <div className="min-w-0">
              <p className="font-bold text-slate-900 text-base leading-tight truncate group-hover:text-teal-800 transition-colors">
                HyperTrack
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium tracking-wide uppercase truncate">
                Espace cardiologue
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <div
              className="hidden sm:flex flex-col items-end mr-1 max-w-[160px] lg:max-w-[220px]"
            >
              <span className="text-sm font-semibold text-slate-800 truncate w-full text-right">
                Dr. {user?.prenom} {user?.nom}
              </span>
              <span className="text-[11px] text-teal-700 font-medium">Cardiologie</span>
            </div>
            <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80
                         hover:bg-white hover:border-teal-300/60 px-2.5 py-1.5 transition-all
                         shadow-sm"
            >
              <div
                className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-600 to-slate-700
                           text-white text-xs font-bold flex items-center justify-center"
              >
                {initiales}
              </div>
              <svg
                className={`w-4 h-4 text-slate-500 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200
                           bg-white shadow-xl shadow-slate-900/10 py-1 z-[60]"
              >
                {PROFILE_LINKS.map(({ to, label }) => (
                  <button
                    key={to}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(to);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-900"
                  >
                    {label}
                  </button>
                ))}
                <div className="border-t border-slate-100 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (window.confirm('Voulez-vous vraiment vous déconnecter ?')) logout();
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium"
                >
                  Déconnexion
                </button>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Onglets — pilules compactes, libellés courts, infobulle au survol */}
        <nav
          className="border-t border-slate-200/80 bg-gradient-to-b from-slate-50 to-white shadow-[inset_0_1px_0_0_rgba(255,255,255,.9)]"
          aria-label="Navigation principale"
        >
          <div
            className="mx-auto max-w-[1600px] px-2 sm:px-3 lg:px-4 py-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
          >
            {NAV_ITEMS.map(({ to, label, title, icon }) => {
              const n = badgeForPath(to, badges);
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/dashboard'}
                  title={title}
                  className={({ isActive }) =>
                    `relative flex items-center gap-1 sm:gap-1.5 rounded-xl px-2 sm:px-2.5 py-2 text-[11px] sm:text-xs font-bold
                     tracking-tight whitespace-nowrap transition-all duration-200 flex-shrink-0
                     shadow-sm ring-1
                     ${
                       isActive
                         ? 'bg-gradient-to-b from-teal-600 to-teal-700 text-white ring-teal-500/40 shadow-md shadow-teal-700/25'
                         : 'bg-white text-slate-600 ring-slate-200/90 hover:bg-slate-50 hover:text-slate-900 hover:ring-teal-300/60 hover:shadow'
                     }`
                  }
                >
                  <span className="text-sm sm:text-[15px] leading-none" aria-hidden>
                    {icon}
                  </span>
                  <span>{label}</span>
                  {n > 0 && (
                    <span className="min-w-[1rem] h-4 px-0.5 rounded-md bg-rose-500 text-white text-[9px] font-black flex items-center justify-center leading-none shadow-sm">
                      {n > 99 ? '99+' : n}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="cardiologue-main flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <div className="workspace-page flex-1">{children}</div>
      </main>
    </div>
    </CardiologueThemeProvider>
  );
};

export default CardiologueLayout;
