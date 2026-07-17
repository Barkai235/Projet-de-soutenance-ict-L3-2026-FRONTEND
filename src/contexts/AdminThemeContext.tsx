import React, { createContext, useContext } from 'react';

const AdminThemeContext = createContext(false);

export const AdminThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <AdminThemeContext.Provider value={true}>{children}</AdminThemeContext.Provider>
);

/** Vrai dans l’espace administrateur (layout dédié). */
export const useAdminTheme = (): boolean => useContext(AdminThemeContext);
