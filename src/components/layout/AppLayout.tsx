import React from 'react';
import CardiologueLayout from './CardiologueLayout';
import PatientWorkspaceLayout from './PatientWorkspaceLayout';
import { useAuthStore } from '../../store/auth.store';
import { useMarkNavNotificationsOnRoute } from '../../hooks/useMarkNavNotificationsOnRoute';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const role = useAuthStore((s) => s.user?.role);
  useMarkNavNotificationsOnRoute(role);

  if (role === 'cardiologue') {
    return <CardiologueLayout>{children}</CardiologueLayout>;
  }

  return <PatientWorkspaceLayout>{children}</PatientWorkspaceLayout>;
};

export default AppLayout;
