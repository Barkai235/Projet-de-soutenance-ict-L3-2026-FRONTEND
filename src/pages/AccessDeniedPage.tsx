import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import { getRedirectAfterLogin } from '../utils/role.utils';

const AccessDeniedPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const redirect = getRedirectAfterLogin(user?.role ?? '');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 max-w-md w-full text-center">
        <div className="text-5xl mb-4">🚫</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Accès refusé</h1>
        <p className="text-gray-500 text-sm mb-6">
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
        </p>
        <Link
          to={redirect}
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white
                     font-medium px-6 py-2.5 rounded-lg text-sm transition-colors"
        >
          Retour à mon espace
        </Link>
      </div>
    </div>
  );
};

export default AccessDeniedPage;
