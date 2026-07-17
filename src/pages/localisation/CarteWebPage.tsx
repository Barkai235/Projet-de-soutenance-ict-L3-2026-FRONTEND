import React, { useEffect, useState } from 'react';
import { localisationApi } from '../../api/localisation.api';
import type { CentreSante } from '../../types/avance.types';
import { useAuthStore } from '../../store/auth.store';

const CarteWebPage: React.FC = () => {
  const role = useAuthStore((s) => s.user?.role);
  const isPatient = role === 'patient';
  const [centres,   setCentres]   = useState<CentreSante[]>([]);
  const [selected,  setSelected]  = useState<CentreSante | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [userLat,   setUserLat]   = useState<number | null>(null);
  const [_userLng,  setUserLng]   = useState<number | null>(null);
  const [filtre,    setFiltre]    = useState('');

  useEffect(() => {
    // Géolocalisation navigateur
    navigator.geolocation?.getCurrentPosition(
      pos => {
        setUserLat(pos.coords.latitude);
        setUserLng(pos.coords.longitude);
        // Charger centres proches
        localisationApi
          .getCentresProches(pos.coords.latitude, pos.coords.longitude, 50)
          .then(res => setCentres(res.data.data))
          .finally(() => setLoading(false));
      },
      () => {
        // Pas de géoloc → charger tous
        localisationApi.getCentres()
          .then(res => setCentres(res.data.data))
          .finally(() => setLoading(false));
      }
    );
  }, []);

  const filtres = filtre
    ? centres.filter(c =>
        c.nom.toLowerCase().includes(filtre.toLowerCase()) ||
        c.type.toLowerCase().includes(filtre.toLowerCase()) ||
        c.services.some(s => s.toLowerCase().includes(filtre.toLowerCase()))
      )
    : centres;

  const pal = isPatient
    ? {
        ring: 'focus:ring-emerald-500',
        spin: 'border-emerald-600',
        sel: 'bg-emerald-50 border-r-2 border-emerald-600',
        dist: 'text-emerald-700',
        tag: 'bg-emerald-50 text-emerald-800',
        head: 'bg-gradient-to-r from-emerald-600 to-teal-800',
        type: 'text-emerald-100',
        addr: 'text-emerald-50',
        dist2: 'text-emerald-100',
        horBlock: 'bg-emerald-50',
        horText: 'text-emerald-900',
        svc: 'bg-emerald-100 text-emerald-900',
        btn: 'bg-emerald-600 hover:bg-emerald-700',
        telBlock: 'bg-emerald-50',
        telLink: 'text-emerald-800',
      }
    : {
          ring: 'focus:ring-blue-500',
          spin: 'border-blue-600',
          sel: 'bg-blue-50 border-r-2 border-blue-600',
          dist: 'text-blue-600',
          tag: 'bg-blue-50 text-blue-700',
          head: 'bg-gradient-to-r from-blue-600 to-blue-700',
          type: 'text-blue-200',
          addr: 'text-blue-100',
          dist2: 'text-blue-200',
          horBlock: 'bg-blue-50',
          horText: 'text-blue-700',
          svc: 'bg-blue-100 text-blue-800',
          btn: 'bg-blue-600 hover:bg-blue-700',
          telBlock: 'bg-green-50',
          telLink: 'text-green-700',
        };

  return (
    <div className="flex flex-col max-w-7xl mx-auto min-h-0 flex-1">
      <div
        className={`flex min-h-0 flex-1 border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-sm ${
          isPatient ? 'h-[min(75vh,720px)]' : 'h-screen'
        }`}
      >

      {/* Panneau gauche */}
      <div className="w-96 flex-shrink-0 border-r border-gray-100
                      flex flex-col bg-white min-h-0">
        <div className="p-4 border-b border-gray-100">
          <h1 className="text-lg font-bold text-gray-900 mb-3">
            Liste des centres
          </h1>
          <input
            placeholder="Rechercher par nom, type, service..."
            value={filtre}
            onChange={e => setFiltre(e.target.value)}
            className={`w-full rounded-lg border border-gray-300 px-3 py-2
                       text-sm focus:outline-none focus:ring-2 ${pal.ring}`}
          />
          {userLat && (
            <p className="text-xs text-green-600 font-medium mt-2">
              📍 Position détectée — {filtres.length} centre(s)
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className={`animate-spin w-6 h-6 border-4 border-t-transparent rounded-full ${pal.spin}`}/>
            </div>
          ) : filtres.map(c => (
            <div
              key={c.id}
              onClick={() => setSelected(c)}
              className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors
                ${selected?.id === c.id ? pal.sel : ''}`}
            >
              <div className="flex justify-between items-start">
                <p className="text-sm font-semibold text-gray-900 flex-1 pr-2">
                  {c.nom}
                </p>
                {c.distance !== undefined && (
                  <span className={`text-xs font-semibold flex-shrink-0 ${pal.dist}`}>
                    {c.distance} km
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">{c.type}</p>
              <div className="flex gap-1 mt-1.5 flex-wrap">
                {c.services.slice(0, 2).map(s => (
                  <span key={s}
                        className={`text-xs px-1.5 py-0.5 rounded-full ${pal.tag}`}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Panneau droit — détail */}
      <div className="flex-1 bg-gray-50 overflow-auto p-6">
        {selected ? (
          <div className="max-w-lg space-y-5">
            {/* En-tête */}
            <div className={`${pal.head} rounded-2xl p-6 text-white`}>
              <p className={`${pal.type} text-xs font-semibold uppercase tracking-wide`}>
                {selected.type}
              </p>
              <h2 className="text-xl font-bold mt-1">{selected.nom}</h2>
              <p className={`${pal.addr} text-sm mt-2`}>
                📍 {selected.adresse}
              </p>
              {selected.distance !== undefined && (
                <p className={`${pal.dist2} text-xs mt-1`}>
                  À {selected.distance} km de votre position
                </p>
              )}
            </div>

            {/* Infos */}
            <div className="bg-white rounded-2xl border border-gray-100
                            shadow-sm p-5 space-y-4">
              <div className={`flex items-center gap-3 p-3 ${pal.telBlock} rounded-xl`}>
                <span className="text-xl">📞</span>
                <div>
                  <p className="text-xs text-gray-400">Téléphone</p>
                  <a href={`tel:${selected.telephone}`}
                     className={`text-sm font-semibold ${pal.telLink}`}>
                    {selected.telephone}
                  </a>
                </div>
              </div>

              <div className={`flex items-center gap-3 p-3 ${pal.horBlock} rounded-xl`}>
                <span className="text-xl">🕐</span>
                <div>
                  <p className="text-xs text-gray-400">Horaires</p>
                  <p className={`text-sm font-semibold ${pal.horText}`}>
                    {selected.horaires}
                  </p>
                </div>
              </div>

              {/* Services */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">
                  Services disponibles
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.services.map(s => (
                    <span key={s}
                          className={`text-xs px-3 py-1 rounded-full font-medium ${pal.svc}`}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Lien Maps */}
              <a
                href={`https://maps.google.com/?q=${selected.latitude},${selected.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`block w-full text-center py-3 text-white rounded-xl font-medium text-sm transition-colors ${pal.btn}`}
              >
                🗺️ Ouvrir dans Google Maps
              </a>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center
                          h-full text-center">
            <p className="text-5xl mb-4">🗺️</p>
            <p className="text-xl font-bold text-gray-700">
              Trouvez un centre de santé
            </p>
            <p className="text-gray-400 text-sm mt-2">
              Sélectionnez un centre dans la liste
              pour voir ses informations.
            </p>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default CarteWebPage;