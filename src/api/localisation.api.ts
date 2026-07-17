import api from './auth.api';

export const localisationApi = {
  getCentres: () =>
    api.get('/localisation'),
  getCentresProches: (lat: number, lng: number, rayon = 20) =>
    api.get('/localisation/proches', { params: { lat, lng, rayon } }),
};