import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth }    from '../../hooks/useAuth';
import { useBadges }  from '../../hooks/useBadges';

const links = [
  { to: '/dashboard',     label: 'Accueil',        icon: '🏠' },
  { to: '/mesures',       label: 'Mesures',         icon: '🩺' },
  { to: '/ordonnances',   label: 'Ordonnances',     icon: '📋' },
  { to: '/rappels',       label: 'Rappels',         icon: '⏰' },
  { to: '/messages',      label: 'Messages',        icon: '💬' },
];

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const badges  = useBadges();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initiales = `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}`.toUpperCase();

  const isActive = (to: string) =>
    to === '/dashboard' ? pathname === to : pathname.startsWith(to);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="max-w-screen-xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <div className="flex items-center gap-8">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-md shadow-blue-200">
              <span className="text-white text-sm font-black">H</span>
            </div>
            <span className="text-slate-800 font-bold text-lg tracking-tight">HyperTrack</span>
          </Link>

          {/* Nav links */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {links.map(({ to, label, icon }) => {
              const badgeCount =
                to === '/dashboard'    ? badges.accueil     :
                to === '/mesures'      ? badges.mesures     :
                to === '/ordonnances'  ? badges.ordonnances :
                to === '/rappels'      ? badges.rappels     :
                to === '/messages'     ? badges.messages    : 0;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150
                    ${isActive(to)
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
                >
                  <span className="relative text-base leading-none">
                    {icon}
                    {badgeCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-0.5
                                       bg-red-500 text-white text-[9px] font-black rounded-full
                                       flex items-center justify-center leading-none">
                        {badgeCount > 99 ? '99+' : badgeCount}
                      </span>
                    )}
                  </span>
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className={`flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl transition-all duration-150
              ${menuOpen ? 'bg-slate-100' : 'hover:bg-slate-100'}`}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              {initiales || '?'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-slate-800 leading-tight">
                {user?.prenom} {user?.nom}
              </p>
              <p className="text-xs text-blue-600 capitalize font-medium leading-tight">{user?.role}</p>
            </div>
            <svg className={`w-3.5 h-3.5 text-slate-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-14 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/60 z-50 overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-slate-100">
                <p className="text-sm font-bold text-slate-800">{user?.prenom} {user?.nom}</p>
                <p className="text-xs text-slate-500 capitalize mt-0.5">{user?.email}</p>
              </div>
              <div className="py-1">
                {[
                  { icon: '👤', label: 'Mon profil',           path: '/profil'               },
                  { icon: '✏️', label: 'Modifier le profil',   path: '/profil/modifier'      },
                  { icon: '🔒', label: 'Mot de passe',         path: '/profil/mot-de-passe'  },
                  { icon: '⚙️', label: 'Paramètres',           path: '/profil/parametres'    },
                ].map(({ icon, label, path }) => (
                  <button
                    key={path}
                    onClick={() => { navigate(path); setMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <span>{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
              <div className="border-t border-slate-100 py-1">
                <button
                  onClick={() => { if (window.confirm('Voulez-vous vraiment vous déconnecter ?')) { logout(); setMenuOpen(false); } }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
                >
                  <span>🚪</span> Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
