/**
 * Point d’entrée layout admin — structure modulaire :
 * • components/layout/admin/* : marque, menu utilisateur, onglets
 * • hooks/useAdminPendingCardios : badge validations
 * • styles/admin-space.css : thème rose
 */
import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { AdminThemeProvider } from '../../contexts/AdminThemeContext';
import AdminBrand from '../../components/layout/admin/AdminBrand';
import AdminUserMenu from '../../components/layout/admin/AdminUserMenu';
import AdminTabNav from '../../components/layout/admin/AdminTabNav';
import { useAdminPendingCardios } from '../../hooks/useAdminPendingCardios';
import '../../styles/admin-space.css';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const pendingCardios = useAdminPendingCardios();

  const badgeForPath = (to: string): number => {
    if (to === '/admin/validations' && pendingCardios > 0) return pendingCardios;
    return 0;
  };

  return (
    <AdminThemeProvider>
      <div className="admin-space min-h-screen bg-[#f1f5f9] flex flex-col">
        <header className="sticky top-0 z-50 flex flex-col bg-white border-b border-slate-200/90 shadow-sm">
          {/* Barre supérieure : identité + compte */}
          <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <AdminBrand onNavigateHome={() => navigate('/admin/dashboard')} />
            <AdminUserMenu />
          </div>

          {/* Rubriques principales */}
          <AdminTabNav badgeForPath={badgeForPath} />
        </header>

        {/* Zone de contenu des routes enfants */}
        <main
          id="admin-workspace-main"
          className="admin-main flex-1 flex flex-col min-w-0 overflow-x-hidden"
          role="main"
        >
          <div className="workspace-page flex-1 w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </AdminThemeProvider>
  );
};

export default AdminLayout;
