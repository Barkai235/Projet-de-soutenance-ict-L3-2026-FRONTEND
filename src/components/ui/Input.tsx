import React from 'react';
import { useCardiologueTheme } from '../../contexts/CardiologueThemeContext';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:    string;
  error?:    string;
  hint?:     string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({
  label, error, hint, leftIcon, rightIcon, className = '', ...props
}) => {
  const cardio = useCardiologueTheme();
  const focusRing = cardio
    ? 'focus:ring-teal-500/35 focus:border-teal-500'
    : 'focus:ring-indigo-500/40 focus:border-indigo-500';
  const labelCls = cardio ? 'text-sm font-semibold text-slate-800' : 'text-sm font-semibold text-slate-700';
  return (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className={labelCls}>{label}</label>
    )}
    <div className="relative">
      {leftIcon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          {leftIcon}
        </span>
      )}
      <input
        className={`
          w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800
          placeholder-slate-400 transition-all duration-150
          focus:outline-none focus:ring-2 ${focusRing}
          disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
          ${error ? 'border-red-400 focus:ring-red-400/40 focus:border-red-500' : cardio ? 'border-slate-200 hover:border-teal-300/60' : 'border-slate-300 hover:border-slate-400'}
          ${leftIcon  ? 'pl-10' : ''}
          ${rightIcon ? 'pr-10' : ''}
          ${className}
        `}
        {...props}
      />
      {rightIcon && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
          {rightIcon}
        </span>
      )}
    </div>
    {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
    {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
  </div>
  );
};

export default Input;
