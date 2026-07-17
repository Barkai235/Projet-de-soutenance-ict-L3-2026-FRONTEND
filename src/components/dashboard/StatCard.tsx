import React from 'react';

interface Props {
  titre:      string;
  valeur:     string | number;
  sousTitre?: string;
  couleur?:   'blue' | 'rose' | 'green' | 'red' | 'orange' | 'purple' | 'gray';
  icone?:     string;
  onClick?:   () => void;
}

const couleurs = {
  blue:   { bg: 'from-blue-600 to-indigo-600',    light: 'bg-blue-50',    text: 'text-blue-700',    val: 'text-slate-900' },
  rose:   { bg: 'from-rose-600 to-rose-800',      light: 'bg-rose-50',    text: 'text-rose-700',    val: 'text-slate-900' },
  green:  { bg: 'from-emerald-500 to-teal-600',   light: 'bg-emerald-50', text: 'text-emerald-700', val: 'text-slate-900' },
  red:    { bg: 'from-rose-500 to-red-600',       light: 'bg-red-50',     text: 'text-rose-700',    val: 'text-slate-900' },
  orange: { bg: 'from-amber-500 to-orange-600',   light: 'bg-orange-50',  text: 'text-orange-700',  val: 'text-slate-900' },
  purple: { bg: 'from-violet-500 to-purple-600',  light: 'bg-violet-50',  text: 'text-violet-700',  val: 'text-slate-900' },
  gray:   { bg: 'from-slate-500 to-slate-700',    light: 'bg-slate-50',   text: 'text-slate-700',   val: 'text-slate-900' },
};

const StatCard: React.FC<Props> = ({
  titre, valeur, sousTitre, couleur = 'blue', icone, onClick
}) => {
  const c = couleurs[couleur];
  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden bg-white rounded-2xl border border-slate-100 shadow-sm p-5
        transition-all duration-200
        ${onClick ? 'cursor-pointer hover:shadow-xl hover:-translate-y-0.5' : ''}`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${c.bg}`} />
      <div className="flex items-start justify-between mb-4">
        <p className={`text-xs font-bold uppercase tracking-widest ${c.text}`}>{titre}</p>
        {icone && (
          <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg ${c.light}`}>
            {icone}
          </span>
        )}
      </div>
      <p className={`text-3xl font-extrabold tracking-tight ${c.val}`}>{valeur}</p>
      {sousTitre && (
        <p className="text-xs text-slate-400 mt-1.5 font-medium">{sousTitre}</p>
      )}
    </div>
  );
};

export default StatCard;
