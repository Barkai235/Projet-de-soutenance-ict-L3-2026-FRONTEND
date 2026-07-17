import React from 'react';

type Props = {
  icon:       string;
  title:      string;
  subtitle?:  string;
  eyebrow?:   string;
  right?:     React.ReactNode;
  className?: string;
};

/**
 * En-tête de page homogène pour l’espace patient (bordure verte, fond blanc).
 * S’appuie sur les utilitaires `.workspace-header` (flex, espacements).
 */
const PatientPageHeader: React.FC<Props> = ({
  icon,
  title,
  subtitle,
  eyebrow,
  right,
  className = '',
}) => (
  <header
    className={
      'workspace-header border-l-4 border-l-emerald-500 bg-white/95 ' +
      'border border-emerald-100/80 shadow-sm items-start ' +
      className
    }
  >
    <div className="min-w-0 flex-1">
      {eyebrow ? (
        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700/90 mb-1">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="workspace-title flex items-center gap-2 text-slate-900">
        <span className="text-2xl shrink-0" aria-hidden>
          {icon}
        </span>
        <span>{title}</span>
      </h1>
      {subtitle ? (
        <p className="workspace-subtitle text-slate-600 mt-1">{subtitle}</p>
      ) : null}
    </div>
    {right ? <div className="shrink-0 flex flex-wrap gap-2 justify-end">{right}</div> : null}
  </header>
);

export default PatientPageHeader;
