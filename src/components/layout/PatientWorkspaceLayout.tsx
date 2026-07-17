/**
 * Espace patient : barre du haut compacte + menu latéral (sidebar) pour la navigation.
 * Administrateur (même composant) : en-tête minimal sans sidebar.
 */
import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { isPatientNavTabActive } from '../../utils/patientNav.utils';
import { useAuth } from '../../hooks/useAuth';
import { useBadges, type Badges } from '../../hooks/useBadges';
import PatientChatbot from '../patient/PatientChatbot';
import '../../styles/patient-space.css';

const ADMIN_ACCOUNT_LINKS: { to: string; label: string }[] = [
  { to: '/admin/profil', label: 'Mon profil' },
];

const PATIENT_ACCOUNT_MENU: { to: string; label: string }[] = [
  { to: '/profil', label: 'Mon compte' },
  { to: '/profil/parametres', label: 'Paramètres' },
  { to: '/profil/mot-de-passe', label: 'Mot de passe' },
];

/**
 * Navigation patient — alignée sur l’app mobile : 5 rubriques principales + « Plus »
 * (suivi, RDV, alertes, rapport, profil dans /plus).
 */
const PATIENT_NAV: { to: string; label: string; title: string; icon: string }[] = [
  { to: '/dashboard', label: 'Accueil', title: 'Tableau de bord et vue d’ensemble', icon: '🏠' },
  { to: '/mesures', label: 'Tension', title: 'Mesures de tension artérielle', icon: '🩺' },
  { to: '/rappels', label: 'Rappels', title: 'Rappels de prises médicamenteuses', icon: '⏰' },
  { to: '/ordonnances', label: 'Ordonnances', title: 'Prescriptions de votre cardiologue assigné', icon: '📋' },
  { to: '/messages', label: 'Messages', title: 'Échanges avec votre cardiologue assigné', icon: '💬' },
  { to: '/plus', label: 'Plus', title: 'Suivi, rendez-vous, alertes, rapport et profil', icon: '➕' },
];

function badgeForPatientNav(to: string, badges: Badges): number {
  switch (to) {
    case '/dashboard':
      return badges.accueil;
    case '/mesures':
      return badges.mesures;
    case '/rappels':
      return badges.rappels;
    case '/ordonnances':
      return badges.ordonnances;
    case '/messages':
      return badges.messages;
    /** Même logique que l’onglet « Plus » mobile (demandes + rdv). */
    case '/plus':
      return badges.demandes + badges.rdv;
    default:
      return 0;
  }
}

const PatientWorkspaceLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const badges = useBadges();
  const [accountOpen, setAccountOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const role = user?.role ?? '';
  const isPatient = role === 'patient';
  const navItems = isPatient ? PATIENT_NAV : [];

  const initiales =
    `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}`.toUpperCase() || '?';

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const subtitle = isPatient ? 'Mon suivi tensionnel' : 'Administrateur';
  const roleLine = isPatient ? 'Bienvenue' : 'HyperTrack';

  const shellBg = isPatient
    ? 'patient-space min-h-screen bg-gradient-to-b from-emerald-50/95 via-teal-50/30 to-slate-100 flex'
    : 'min-h-screen bg-gradient-to-b from-rose-50/80 via-slate-50 to-slate-100 flex flex-col';

  const accountMenuItems = isPatient ? PATIENT_ACCOUNT_MENU : ADMIN_ACCOUNT_LINKS;

  const patientInnerWide =
    pathname.startsWith('/messages') ||
    /\/rendez-vous\/[^/]+\/appel/.test(pathname.replace(/\/$/, '') || '/');
  const patientInnerClass = patientInnerWide
    ? 'patient-main-inner patient-main-inner--wide'
    : 'patient-main-inner';

  const sidebarNav = (
    <>
      <div className="patient-sidebar-brand px-4 pt-5 pb-4 border-b border-emerald-100/90">
        <button
          type="button"
          onClick={() => {
            navigate('/dashboard');
            setSidebarOpen(false);
          }}
          className="w-full text-left rounded-xl p-2 -m-2 hover:bg-emerald-50/80 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800
                         flex items-center justify-center shadow-md ring-1 ring-white/20 shrink-0"
            >
              <span className="text-white font-black text-lg tracking-tight">H</span>
            </div>
            <div className="min-w-0">
              <p className="font-bold text-slate-900 text-sm leading-tight truncate group-hover:text-emerald-900">
                HyperTrack
              </p>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">
                {subtitle}
              </p>
            </div>
          </div>
        </button>
      </div>

      <nav
        id="patient-sidebar-nav"
        className="patient-sidebar-nav flex-1 overflow-y-auto px-3 py-4 space-y-0.5"
        aria-label="Navigation principale"
      >
        {navItems.map(({ to, label, title, icon }) => {
          const n = badgeForPatientNav(to, badges);
          const active = isPatientNavTabActive(pathname, to);
          return (
            <NavLink
              key={to}
              to={to}
              end={false}
              title={title}
              onClick={() => setSidebarOpen(false)}
              aria-current={active ? 'page' : undefined}
              className={[
                'patient-sidebar-link flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200',
                active
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-900/20'
                  : 'text-slate-600 hover:bg-emerald-50/90 hover:text-emerald-900',
              ].join(' ')}
            >
              <span className="text-lg w-8 text-center shrink-0" aria-hidden>
                {icon}
              </span>
              <span className="flex-1 min-w-0 truncate">{label}</span>
              {n > 0 ? (
                <span
                  className={[
                    'min-w-[1.25rem] h-5 px-1 rounded-md text-[10px] font-black flex items-center justify-center',
                    active
                      ? 'bg-white/25 text-white'
                      : 'bg-emerald-600 text-white',
                  ].join(' ')}
                >
                  {n > 99 ? '99+' : n}
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-4 py-3 border-t border-emerald-100/80 text-[10px] text-slate-400 leading-relaxed">
        Comme sur mobile : Accueil, Tension, Rappels, Ordonnances, Messages — puis Plus pour le reste.
      </div>
    </>
  );

  if (!isPatient) {
    return (
      <div className={shellBg}>
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-emerald-100/80 shadow-sm">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-3 min-w-0 text-left group"
            >
              <div
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600 to-slate-800 shadow-rose-900/15
                           flex items-center justify-center shadow-md ring-1 ring-white/20 shrink-0"
              >
                <span className="text-white font-black text-lg tracking-tight">H</span>
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-base leading-tight truncate group-hover:text-rose-800 transition-colors">
                  HyperTrack
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium tracking-wide uppercase truncate">
                  {subtitle}
                </p>
              </div>
            </button>
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="hidden sm:flex flex-col items-end mr-1 max-w-[160px] lg:max-w-[220px]">
                <span className="text-sm font-semibold text-slate-800 truncate w-full text-right">
                  {user?.prenom} {user?.nom}
                </span>
                <span className="text-[11px] font-medium text-rose-700">{roleLine}</span>
              </div>
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5
                             transition-all shadow-sm hover:bg-white hover:border-rose-300/60"
                >
                  <div
                    className="w-9 h-9 rounded-lg bg-gradient-to-br from-rose-600 to-slate-700
                               text-white text-xs font-bold flex items-center justify-center"
                  >
                    {initiales}
                  </div>
                  <svg
                    className={`w-4 h-4 text-slate-500 transition-transform ${accountOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200
                               bg-white shadow-xl shadow-slate-900/10 py-1 z-[60]"
                  >
                    {accountMenuItems.map(({ to, label }) => (
                      <button
                        key={to}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate(to);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-rose-50 hover:text-rose-900"
                      >
                        {label}
                      </button>
                    ))}
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate('/admin/utilisateurs');
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-rose-50"
                    >
                      ⚙️ Console admin
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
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
        </header>
        <main className="flex-1 flex flex-col min-w-0 overflow-x-hidden overflow-y-auto">
          <div className="workspace-page flex-1 w-full">{children}</div>
        </main>
      </div>
    );
  }

  /* ── Patient : sidebar + zone principale ───────────────── */
  return (
    <div className={`${shellBg} w-full`}>
      {/* Assistant IA — uniquement dans l’espace patient (le composant vérifie le rôle). */}
      <PatientChatbot />
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-[45] bg-slate-900/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={[
          'patient-sidebar fixed z-[50] top-0 left-0 h-full min-h-screen w-[17.5rem] max-w-[min(17.5rem,90vw)]',
          'flex flex-col bg-white border-r border-emerald-200/70 shadow-2xl shadow-emerald-900/10',
          'transition-transform duration-300 ease-out',
          'lg:static lg:min-h-screen lg:translate-x-0 lg:shadow-none lg:max-w-none lg:w-64 lg:flex-shrink-0 lg:z-auto',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
        aria-hidden={false}
      >
        {sidebarNav}
      </aside>

      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:min-h-0">
        <header
          className="sticky top-0 z-40 flex-shrink-0 bg-white/95 backdrop-blur-md border-b border-emerald-100/80
                     shadow-sm shadow-emerald-900/[0.03]"
        >
          <div className="h-14 sm:h-16 px-3 sm:px-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:bg-emerald-50 hover:text-emerald-900
                           border border-transparent hover:border-emerald-200/80 transition-colors"
                aria-expanded={sidebarOpen}
                aria-controls="patient-sidebar-nav"
                onClick={() => setSidebarOpen((v) => !v)}
              >
                <span className="sr-only">Ouvrir ou fermer le menu</span>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {sidebarOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
              <div className="hidden sm:block min-w-0 lg:hidden">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider truncate">Navigation</p>
                <p className="text-sm font-bold text-slate-800 truncate">Menu latéral</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="hidden md:flex flex-col items-end mr-1 max-w-[200px]">
                <span className="text-sm font-semibold text-slate-800 truncate w-full text-right">
                  {user?.prenom} {user?.nom}
                </span>
                <span className="text-[11px] font-medium text-emerald-800">{roleLine}</span>
              </div>
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-2 py-1.5
                             transition-all shadow-sm hover:bg-white hover:border-emerald-300/70"
                >
                  <div
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-800
                               text-white text-xs font-bold flex items-center justify-center"
                  >
                    {initiales}
                  </div>
                  <svg
                    className={`hidden sm:block w-4 h-4 text-slate-500 transition-transform ${accountOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200
                               bg-white shadow-xl shadow-slate-900/10 py-1 z-[60]"
                  >
                    {accountMenuItems.map(({ to, label }) => (
                      <button
                        key={to}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate(to);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                      >
                        {label}
                      </button>
                    ))}
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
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
        </header>

        <main className="flex-1 flex flex-col min-h-0 min-w-0 overflow-x-hidden overflow-y-auto patient-main">
          <div className="workspace-page flex-1 w-full">
            <div className={patientInnerClass}>{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default PatientWorkspaceLayout;
