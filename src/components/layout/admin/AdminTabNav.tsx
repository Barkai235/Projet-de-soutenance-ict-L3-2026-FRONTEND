import React from 'react';
import { NavLink } from 'react-router-dom';
import { ADMIN_NAV_ITEMS } from './adminWorkspace.config';

interface Props {
  badgeForPath: (path: string) => number;
}

const AdminTabNav: React.FC<Props> = ({ badgeForPath }) => (
  <div className="border-t border-slate-200/80 bg-gradient-to-b from-rose-50/50 via-white to-white">
    <div className="mx-auto max-w-[1600px] px-3 sm:px-4 lg:px-6 py-3">
      <nav
        className={
          'rounded-2xl border border-slate-200/70 bg-slate-100/50 p-1 sm:p-1.5 ' +
          'shadow-[inset_0_1px_0_0_rgba(255,255,255,.85)] flex flex-wrap items-stretch ' +
          'justify-center gap-1 sm:gap-1.5'
        }
        aria-label="Navigation administration"
      >
        {ADMIN_NAV_ITEMS.map(({ to, label, title, icon }) => {
          const n = badgeForPath(to);
          return (
            <NavLink
              key={to}
              to={to}
              end
              title={title}
              className={({ isActive }) =>
                [
                  'relative flex flex-1 sm:flex-none min-w-0 items-center justify-center gap-1.5',
                  'rounded-xl px-3 py-2.5 text-[11px] sm:text-xs font-bold tracking-tight',
                  'transition-all duration-200 ring-1 min-h-[2.75rem]',
                  isActive
                    ? 'bg-gradient-to-b from-rose-600 to-rose-700 text-white ring-rose-500/35 shadow-md shadow-rose-900/15'
                    : 'bg-white/90 text-slate-600 ring-slate-200/80 hover:bg-white hover:text-slate-900 hover:ring-rose-200/70 hover:shadow-sm',
                ].join(' ')
              }
            >
              <span className="text-sm sm:text-[15px] leading-none shrink-0" aria-hidden>
                {icon}
              </span>
              <span className="truncate">{label}</span>
              {n > 0 && (
                <span
                  className={
                    'shrink-0 min-w-[1rem] h-4 px-0.5 rounded-md bg-amber-400 text-amber-950 ' +
                    'text-[9px] font-black flex items-center justify-center leading-none shadow-sm'
                  }
                >
                  {n > 99 ? '99+' : n}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  </div>
);

export default AdminTabNav;
