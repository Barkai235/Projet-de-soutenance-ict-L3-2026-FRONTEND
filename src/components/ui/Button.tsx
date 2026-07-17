import React from 'react';
import { useCardiologueTheme } from '../../contexts/CardiologueThemeContext';
import { useAuthStore } from '../../store/auth.store';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:   'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?:      'sm' | 'md' | 'lg';
  loading?:   boolean;
  fullWidth?: boolean;
  icon?:      React.ReactNode;
}

const variantsDefault = {
  primary:   'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-sm shadow-indigo-200',
  secondary: 'bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 border border-slate-200',
  danger:    'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-sm shadow-red-200',
  ghost:     'bg-transparent hover:bg-slate-100 text-slate-700',
  outline:   'bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 shadow-sm',
};

const variantsCardio = {
  primary:   'bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white shadow-sm shadow-teal-900/15',
  secondary: 'bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 border border-slate-200/90',
  danger:    'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-sm shadow-red-200',
  ghost:     'bg-transparent hover:bg-teal-50 text-teal-900',
  outline:   'bg-white border border-teal-200 hover:bg-teal-50/80 text-teal-900 shadow-sm',
};

/** Aligné sur l’espace patient (vert émeraude), sans contexte cardiologue. */
const variantsPatient = {
  primary:   'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm shadow-emerald-900/15',
  secondary: 'bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 border border-slate-200',
  danger:    'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-sm shadow-red-200',
  ghost:     'bg-transparent hover:bg-emerald-50 text-emerald-900',
  outline:   'bg-white border border-emerald-200 hover:bg-emerald-50/80 text-emerald-900 shadow-sm',
};

const sizes = {
  sm: 'px-3.5 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-sm gap-2',
};

const Button: React.FC<ButtonProps> = ({
  children, variant = 'primary', size = 'md',
  loading = false, fullWidth = false, disabled,
  icon, className = '', ...props
}) => {
  const cardio = useCardiologueTheme();
  const role     = useAuthStore((s) => s.user?.role);
  const variants = cardio
    ? variantsCardio
    : role === 'patient'
      ? variantsPatient
      : variantsDefault;
  const ringCls = cardio
    ? 'focus-visible:ring-teal-500 focus-visible:ring-offset-2'
    : role === 'patient'
      ? 'focus-visible:ring-emerald-500 focus-visible:ring-offset-2'
      : 'focus-visible:ring-indigo-500 focus-visible:ring-offset-2';
  return (
    <button
      className={`
      inline-flex items-center justify-center font-semibold rounded-xl
      transition-all duration-150 focus:outline-none
      focus-visible:ring-2 ${ringCls}
      disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
      ${variants[variant]} ${sizes[size]}
      ${fullWidth ? 'w-full' : ''}
      ${className}
    `}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
        </svg>
      ) : icon}
      {children}
    </button>
  );
};

export default Button;
