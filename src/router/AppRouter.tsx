import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';

// Layout
import AppLayout              from '../components/layout/AppLayout';
import ErrorBoundary          from '../components/ui/ErrorBoundary';

// Accueil public (avant connexion)
import AccueilPublicPage          from '../pages/public/AccueilPublicPage';

// Auth
import LoginPage                  from '../pages/auth/LoginPage';
import RegisterPage               from '../pages/auth/RegisterPage';
import RegisterChoicePage         from '../pages/auth/RegisterChoicePage';
import RegisterPatientPage        from '../pages/auth/RegisterPatientPage';
import RegisterCardiologuePage    from '../pages/auth/RegisterCardiologuePage';
import ForgotPasswordPage         from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage          from '../pages/auth/ResetPasswordPage';

// App principal
import DashboardPage          from '../pages/dashboard/DashboardPage';
import MesuresPage            from '../pages/mesures/MesuresPage';
import AjouterMesurePage      from '../pages/mesures/AjouterMesurePage';
import DetailMesurePage       from '../pages/mesures/DetailMesurePage';
import OrdonnancesPage        from '../pages/ordonnances/OrdonnancesPage';
import NouvelleOrdonnancePage from '../pages/ordonnances/NouvelleOrdonnancePage';
import DetailOrdonnancePage   from '../pages/ordonnances/DetailOrdonnancePage';
import RappelsPage            from '../pages/rappels/RappelsPage';
import NouveauRappelPage      from '../pages/rappels/NouveauRappelPage';
import MessagesPage           from '../pages/messages/MessagesPage';
import AccessDeniedPage       from '../pages/AccessDeniedPage';
// Profil
import ProfilPage             from '../pages/profil/ProfilPage';
import ModifierProfilPage     from '../pages/profil/ModifierProfilPage';
import ChangerMotDePassePage  from '../pages/profil/ChangerMotDePassePage';
import ParametresPage         from '../pages/profil/ParametresPage';

// Télémédecine
import RendezVousPage         from '../pages/telemedecine/RendezVousPage';
import VideoCallPage          from '../pages/telemedecine/VideoCallPage';

// Cardiologue
import PatientsPage           from '../pages/cardiologue/PatientsPage';
import DossierPatientPage     from '../pages/cardiologue/DossierPatientPage';
import ConsultationsPage      from '../pages/cardiologue/ConsultationsPage';
import DisponibilitesPage     from '../pages/cardiologue/DisponibilitesPage';
import DemandesPage           from '../pages/cardiologue/DemandesPage';

// Patient
import TrouverCardiologuePage from '../pages/patient/TrouverCardiologuePage';
import MesDemandesPage        from '../pages/patient/MesDemandesPage';
import PatientPlusPage        from '../pages/patient/PatientPlusPage';
import RapportsPatientPage    from '../pages/patient/RapportsPatientPage';
import PatientAssistantPage   from '../pages/patient/PatientAssistantPage';

// Localisation
import CarteWebPage           from '../pages/localisation/CarteWebPage';

import NotificationsPage    from '../pages/notifications/NotificationsPage';

// Admin
import AdminLayout            from '../pages/admin/AdminLayout';
import AdminDashboardPage     from '../pages/admin/AdminDashboardPage';
import UtilisateursPage       from '../pages/admin/UtilisateursPage';
import ValidationsPage        from '../pages/admin/ValidationsPage';
import AlertesAdminPage       from '../pages/admin/AlertesAdminPage';
import StatsAdminPage         from '../pages/admin/StatsAdminPage';
// Profil partagé (réutilisé dans l'admin layout)
import ProfilPageShared          from '../pages/profil/ProfilPage';
import ModifierProfilPageShared  from '../pages/profil/ModifierProfilPage';
import ChangerMdpPageShared      from '../pages/profil/ChangerMotDePassePage';
import ParametresPageShared      from '../pages/profil/ParametresPage';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (user?.role !== 'administrateur') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

const RoleRoute: React.FC<{ children: React.ReactNode; allowedRoles: string[] }> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (!user || !allowedRoles.includes(user.role)) return <Navigate to="/acces-refuse" replace />;
  return <>{children}</>;
};

const PatientRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <RoleRoute allowedRoles={['patient']}>{children}</RoleRoute>
);

const CardiologueRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <RoleRoute allowedRoles={['cardiologue']}>{children}</RoleRoute>
);

const P = (C: React.FC) => (
  <PrivateRoute>
    <AppLayout>
      <ErrorBoundary>
        <C />
      </ErrorBoundary>
    </AppLayout>
  </PrivateRoute>
);
const A = (C: React.FC) => <AdminRoute><C /></AdminRoute>;
const PP = (C: React.FC) => (
  <PatientRoute>
    <AppLayout>
      <ErrorBoundary>
        <C />
      </ErrorBoundary>
    </AppLayout>
  </PatientRoute>
);
const PC = (C: React.FC) => (
  <CardiologueRoute>
    <AppLayout>
      <ErrorBoundary>
        <C />
      </ErrorBoundary>
    </AppLayout>
  </CardiologueRoute>
);

/** Messagerie : patient ↔ cardiologue assigné uniquement */
const PatCardio = (C: React.FC) => (
  <RoleRoute allowedRoles={['patient', 'cardiologue']}>
    <AppLayout>
      <ErrorBoundary>
        <C />
      </ErrorBoundary>
    </AppLayout>
  </RoleRoute>
);

/** Carte des centres de santé — réservée aux patients */
const CartePatientSeulement: React.FC = () => (
  <PatientRoute>
    <AppLayout>
      <ErrorBoundary>
        <CarteWebPage />
      </ErrorBoundary>
    </AppLayout>
  </PatientRoute>
);

const AppRouter: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<AccueilPublicPage />} />

      {/* Auth */}
      <Route path="/login"                   element={<LoginPage />} />
      <Route path="/register"                element={<RegisterChoicePage />} />
      <Route path="/register/patient"        element={<RegisterPatientPage />} />
      <Route path="/register/cardiologue"    element={<RegisterCardiologuePage />} />
      <Route path="/register/legacy"         element={<RegisterPage />} />
      <Route path="/forgot-password"         element={<ForgotPasswordPage />} />
      <Route path="/reset-password"          element={<ResetPasswordPage />} />
      <Route path="/acces-refuse"            element={<AccessDeniedPage />} />

      {/* App */}
      <Route path="/dashboard"            element={P(DashboardPage)} />
      <Route path="/mesures"              element={P(MesuresPage)} />
      <Route path="/mesures/ajouter"      element={PP(AjouterMesurePage)} />
      <Route path="/mesures/:id"          element={P(DetailMesurePage)} />
      <Route path="/ordonnances"          element={P(OrdonnancesPage)} />
      <Route path="/ordonnances/nouvelle" element={PC(NouvelleOrdonnancePage)} />
      <Route path="/ordonnances/:id"      element={P(DetailOrdonnancePage)} />
      <Route path="/rappels"              element={PP(RappelsPage)} />
      <Route path="/rappels/nouveau"      element={PP(NouveauRappelPage)} />
      <Route path="/medicaments"          element={<Navigate to="/rappels" replace />} />
      <Route path="/messages"             element={PatCardio(MessagesPage)} />
      <Route path="/notifications"        element={PP(NotificationsPage)} />
      <Route path="/rapports"             element={PP(RapportsPatientPage)} />
      <Route path="/assistant"            element={PP(PatientAssistantPage)} />
      <Route path="/plus"                 element={PP(PatientPlusPage)} />
      {/* Anciens hubs regroupés — redirections pour favoris / liens en dur */}
      <Route path="/sante"                element={<Navigate to="/mesures" replace />} />
      <Route path="/profil"               element={P(ProfilPage)} />
      <Route path="/profil/modifier"      element={P(ModifierProfilPage)} />
      <Route path="/profil/mot-de-passe"  element={P(ChangerMotDePassePage)} />
      <Route path="/profil/parametres"    element={P(ParametresPage)} />

      {/* Profil dans l’espace cardiologue (même pages, navigation cohérente avec le layout) */}
      <Route
        path="/cardiologue"
        element={
          <CardiologueRoute>
            <AppLayout>
              <ErrorBoundary>
                <Outlet />
              </ErrorBoundary>
            </AppLayout>
          </CardiologueRoute>
        }
      >
        <Route path="profil" element={<ProfilPage />} />
        <Route path="profil/modifier" element={<ModifierProfilPage />} />
        <Route path="profil/mot-de-passe" element={<ChangerMotDePassePage />} />
        <Route path="profil/parametres" element={<ParametresPage />} />
      </Route>

      {/* Télémédecine / Rendez-vous */}
      <Route path="/rendez-vous"           element={P(RendezVousPage)} />
      <Route path="/rendez-vous/:id/appel" element={<PrivateRoute><VideoCallPage /></PrivateRoute>} />

      {/* Cardiologue */}
      <Route path="/patients"             element={PC(PatientsPage)} />
      <Route path="/patients/:id"         element={PC(DossierPatientPage)} />
      <Route path="/consultations"        element={PC(ConsultationsPage)} />
      <Route path="/disponibilites"       element={PC(DisponibilitesPage)} />
      <Route path="/demandes"             element={PC(DemandesPage)} />

      {/* Patient — assignation */}
      <Route path="/trouver-cardiologue"  element={PP(TrouverCardiologuePage)} />
      <Route path="/mes-demandes"         element={PP(MesDemandesPage)} />

      <Route path="/carte" element={<CartePatientSeulement />} />

      {/* Administration */}
      <Route path="/admin" element={A(AdminLayout)}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard"          element={<AdminDashboardPage />} />
        <Route path="validations"        element={<ValidationsPage />} />
        <Route path="utilisateurs"       element={<UtilisateursPage />} />
        <Route path="alertes"            element={<AlertesAdminPage />} />
        <Route path="stats"              element={<StatsAdminPage />} />
        <Route path="medicaments"        element={<Navigate to="/admin/dashboard" replace />} />
        {/* Profil dans le layout admin */}
        <Route path="profil"                  element={<ProfilPageShared />} />
        <Route path="profil/modifier"         element={<ModifierProfilPageShared />} />
        <Route path="profil/mot-de-passe"     element={<ChangerMdpPageShared />} />
        <Route path="profil/parametres"       element={<ParametresPageShared />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;
