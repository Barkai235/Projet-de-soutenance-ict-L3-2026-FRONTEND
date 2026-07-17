import React from 'react';

interface AlertProps {
  type:     'success' | 'error' | 'warning' | 'info';
  message:  string;
  onClose?: () => void;
}

const config = {
  success: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', icon: '✓', iconBg: 'bg-emerald-100 text-emerald-600' },
  error:   { bg: 'bg-red-50',     border: 'border-red-200',     text: 'text-red-800',     icon: '✕', iconBg: 'bg-red-100 text-red-600'     },
  warning: { bg: 'bg-amber-50',   border: 'border-amber-200',   text: 'text-amber-800',   icon: '!', iconBg: 'bg-amber-100 text-amber-600'  },
  info:    { bg: 'bg-indigo-50',  border: 'border-indigo-200',  text: 'text-indigo-800',  icon: 'i', iconBg: 'bg-indigo-100 text-indigo-600' },
};

const Alert: React.FC<AlertProps> = ({ type, message, onClose }) => {
  const c = config[type];
  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${c.bg} ${c.border}`}>
      <span className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 ${c.iconBg}`}>
        {c.icon}
      </span>
      <p className={`flex-1 text-sm font-medium ${c.text}`}>{message}</p>
      {onClose && (
        <button onClick={onClose} className={`flex-shrink-0 text-sm opacity-60 hover:opacity-100 ${c.text}`}>✕</button>
      )}
    </div>
  );
};

export default Alert;
