import React from 'react';
import { Navigate } from 'react-router-dom';

/** Ancienne route /disponibilites : les créneaux se gèrent dans « Modifier le profil ». */
const DisponibilitesPage: React.FC = () => (
  <Navigate to="/cardiologue/profil/modifier" replace />
);

export default DisponibilitesPage;
