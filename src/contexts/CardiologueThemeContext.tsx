import React, { createContext, useContext } from 'react';

const CardiologueThemeContext = createContext(false);

export const CardiologueThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <CardiologueThemeContext.Provider value={true}>{children}</CardiologueThemeContext.Provider>
);

/** Vrai lorsque l’utilisateur est dans l’espace cardiologue (layout dédié). */
export const useCardiologueTheme = (): boolean => useContext(CardiologueThemeContext);
