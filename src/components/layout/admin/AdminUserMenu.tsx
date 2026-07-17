import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/auth.store';
import { ADMIN_ACCOUNT_PROFIL_ENTRIES } from './adminWorkspace.config';

const menuPanelClasses =
  'absolute right-0 top-full mt-2 w-[min(100vw-1.5rem,20rem)] rounded-2xl border border-slate-200/90 ' +
  'bg-white shadow-2xl shadow-slate-900/12 z-[60] overflow-hidden flex flex-col';

const sectionLabelClasses =
  'px-4 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400';

const MenuItemButton: React.FC<{
  icon: string;
  title: string;
  subtitle?: string;
  onClick: () => void;
  variant?: 'default' | 'muted' | 'danger';
}> = ({ icon, title, subtitle, onClick, variant = 'default' }) => {
  const styles =
    variant === 'danger'
      ? 'text-red-700 hover:bg-red-50 focus-visible:bg-red-50'
      : variant === 'muted'
        ? 'text-slate-600 hover:bg-slate-50 focus-visible:bg-slate-50'
        : 'text-slate-800 hover:bg-rose-50/90 focus-visible:bg-rose-50/90';
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={
        'w-full flex items-center gap-3 px-3 py-2 mx-1.5 rounded-xl text-left transition-colors ' +
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50 ' +
        styles
      }
    >
      <span
        className={
          'w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-lg ' +
          (variant === 'danger' ? 'bg-red-100/80' : 'bg-slate-100')
        }
        aria-hidden
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-tight">{title}</span>
        {subtitle ? (
          <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">{subtitle}</span>
        ) : null}
      </span>
    </button>
  );
};

const AdminUserMenu: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const initiales =
    `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}`.toUpperCase() || '?';

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [close]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  const go = (path: string) => {
    close();
    navigate(path);
  };

  const displayName =
    [user?.prenom, user?.nom].filter(Boolean).join(' ') || 'Administrateur';

  return (
    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0" ref={ref}>
      <button
        ref={triggerRef}
        type="button"
        id="admin-account-trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        className={
          'group flex items-center gap-2 sm:gap-3 rounded-2xl border border-slate-200/90 bg-white ' +
          'pl-2 pr-2 sm:pr-3 py-2 shadow-sm transition-all hover:border-rose-300/70 hover:shadow-md ' +
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40'
        }
      >
        <div
          className={
            'w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600 to-slate-800 ' +
            'text-white text-sm font-bold flex items-center justify-center shadow-inner shrink-0'
          }
        >
          {initiales}
        </div>

        <div className="hidden sm:flex flex-col items-start min-w-0 max-w-[10.5rem] lg:max-w-[13rem]">
          <span className="text-sm font-bold text-slate-900 truncate w-full text-left leading-tight">
            {displayName}
          </span>
          <span className="flex items-center gap-1.5 mt-0.5">
            <span
              className={
                'text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md ' +
                'bg-rose-100 text-rose-800 ring-1 ring-rose-200/80'
              }
            >
              Admin
            </span>
            <span className="text-[11px] text-slate-500 truncate">Compte</span>
          </span>
        </div>

        <svg
          className={
            'w-4 h-4 text-slate-400 shrink-0 transition-transform group-hover:text-rose-600 ' +
            (open ? 'rotate-180' : '')
          }
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-labelledby="admin-account-trigger"
          className={menuPanelClasses}
        >
          {/* Bloc identité */}
          <div
            className={
              'px-4 py-3 bg-gradient-to-br from-rose-50 via-white to-slate-50/80 ' +
              'border-b border-rose-100/80'
            }
          >
            <div className="flex items-center gap-3">
              <div
                className={
                  'w-11 h-11 rounded-xl bg-gradient-to-br from-rose-600 to-slate-800 ' +
                  'text-white text-sm font-black flex items-center justify-center shadow-md shrink-0'
                }
              >
                {initiales}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 truncate">{displayName}</p>
                <p className="text-xs text-slate-500 truncate mt-0.5" title={user?.email}>
                  {user?.email ?? '—'}
                </p>
                <p className="text-[10px] font-semibold text-rose-700 mt-1.5 uppercase tracking-wide">
                  Espace administrateur
                </p>
              </div>
            </div>
          </div>

          <div className="py-1.5 max-h-[min(70vh,28rem)] overflow-y-auto">
            <p className={sectionLabelClasses} id={`${menuId}-section-profil`}>
              Profil &amp; préférences
            </p>
            <div
              className="flex flex-col gap-0.5 pb-1"
              role="group"
              aria-labelledby={`${menuId}-section-profil`}
            >
              {ADMIN_ACCOUNT_PROFIL_ENTRIES.map(({ to, label, icon, hint }) => (
                <MenuItemButton
                  key={to}
                  icon={icon}
                  title={label}
                  subtitle={hint}
                  onClick={() => go(to)}
                />
              ))}
            </div>

            <div className="h-px bg-slate-100 mx-3 my-2" role="separator" />

            <div className="px-1.5 pb-2">
              <MenuItemButton
                icon="🚪"
                title="Déconnexion"
                subtitle="Fermer la session"
                variant="danger"
                onClick={() => {
                  close();
                  if (window.confirm('Voulez-vous vraiment vous déconnecter ?')) {
                    logout();
                    navigate('/');
                  }
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AdminUserMenu;
