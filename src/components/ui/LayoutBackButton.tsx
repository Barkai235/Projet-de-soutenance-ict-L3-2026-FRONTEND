import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { shouldShowLayoutBack } from '../../utils/layoutBack.utils';

/**
 * Retour : historique précédent, sinon tableau de bord du rôle.
 */
const LayoutBackButton: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const role = useAuthStore((s) => s.user?.role);

  if (!shouldShowLayoutBack(pathname)) return null;

  const fallback = '/dashboard';

  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallback);
    }
  };

  const accent =
    role === 'cardiologue'
      ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100 hover:border-teal-300'
      : role === 'administrateur'
        ? 'border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100 hover:border-rose-300'
        : 'border-indigo-200 bg-indigo-50 text-indigo-900 hover:bg-indigo-100 hover:border-indigo-300';

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={goBack}
        className={
          'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold ' +
          'shadow-sm transition-colors focus:outline-none focus-visible:ring-2 ' +
          (role === 'cardiologue'
            ? 'focus-visible:ring-teal-400/50 '
            : role === 'administrateur'
              ? 'focus-visible:ring-rose-400/50 '
              : 'focus-visible:ring-indigo-400/50 ') +
          accent
        }
      >
        <span aria-hidden>←</span>
        Retour
      </button>
    </div>
  );
};

export default LayoutBackButton;
