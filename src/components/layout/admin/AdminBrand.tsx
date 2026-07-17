import React from 'react';

interface Props {
  onNavigateHome: () => void;
}

const AdminBrand: React.FC<Props> = ({ onNavigateHome }) => (
  <button
    type="button"
    onClick={onNavigateHome}
    className="flex items-center gap-3 min-w-0 text-left group shrink-0"
    aria-label="Accueil administration"
  >
    <div
      className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600 to-slate-900
                 flex items-center justify-center shadow-md shadow-rose-900/20
                 ring-1 ring-white/20 flex-shrink-0"
    >
      <span className="text-white font-black text-lg tracking-tight">H</span>
    </div>
    <div className="min-w-0">
      <p className="font-bold text-slate-900 text-base leading-tight truncate group-hover:text-rose-800 transition-colors">
        HyperTrack
      </p>
      <p className="text-[11px] sm:text-xs text-slate-500 font-medium tracking-wide uppercase truncate">
        Espace administrateur
      </p>
    </div>
  </button>
);

export default AdminBrand;
