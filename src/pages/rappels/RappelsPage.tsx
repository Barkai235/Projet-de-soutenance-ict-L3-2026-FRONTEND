import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { rappelApi }   from '../../api/rappel.api';
import type { Rappel, Prise } from '../../types/medicament.types';
import RappelCard from '../../components/medicaments/RappelCard';
import Button     from '../../components/ui/Button';
import Alert      from '../../components/ui/Alert';
import TrashIcon  from '../../components/ui/TrashIcon';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { LISTE_BULK_SUPPRESSION_MIN } from '../../utils/listeBulkSeuil.utils';

const RappelsPage: React.FC = () => {
  const navigate = useNavigate();
  const [rappels,   setRappels]   = useState<Rappel[]>([]);
  const [journal,   setJournal]   = useState<Prise[]>([]);
  const [stats,     setStats]     = useState<{taux_observance: number; prises: number; oublies: number} | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const [resRappels, resJournal] = await Promise.all([
        rappelApi.lister(),
        rappelApi.journal(7),
      ]);
      setRappels(resRappels.data.data);
      setJournal(resJournal.data.data.prises);
      setStats(resJournal.data.data.stats);
    } catch {
      setError('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  }, []);

  useAutoRefresh(charger);

  const handleToggle = async (id: number) => {
    await rappelApi.toggleActif(id);
    charger();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer ce rappel ?')) return;
    await rappelApi.supprimer(id);
    charger();
  };

  const handleDeleteTous = async () => {
    if (rappels.length === 0) return;
    if (!confirm(`Supprimer les ${rappels.length} rappel(s) configuré(s) ? Le journal des prises sera aussi effacé pour ces rappels.`)) return;
    try {
      await rappelApi.supprimerTous();
      charger();
    } catch {
      setError('Erreur lors de la suppression groupée');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className="animate-spin w-8 h-8 border-4 border-emerald-600
                      border-t-transparent rounded-full"/>
    </div>
  );

  return (
    <div className="w-full space-y-6">
      <div className="rounded-2xl p-4 text-white shadow-sm bg-gradient-to-r from-emerald-600 to-teal-800 mb-2">
        <p className="text-xs uppercase tracking-widest font-semibold text-white/80">Prises médicamenteuses</p>
        <p className="text-sm mt-1 text-white/90">Configurez vos rappels et suivez votre observance.</p>
      </div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-slate-900">⏰ Mes rappels</h1>
        <div className="flex items-center gap-2 flex-wrap">
          {rappels.length >= LISTE_BULK_SUPPRESSION_MIN && (
            <Button variant="outline" onClick={handleDeleteTous} className="!text-red-600 !border-red-200 hover:!bg-red-50 inline-flex items-center gap-2">
              <TrashIcon className="w-4 h-4 shrink-0" />
              Tout supprimer
            </Button>
          )}
          <Button onClick={() => navigate('/rappels/nouveau')}>
            + Nouveau rappel
          </Button>
        </div>
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Stats observance */}
      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-emerald-100/80 shadow-sm p-4 text-center">
            <p className="text-3xl font-bold text-emerald-700">
              {stats.taux_observance ?? 0}%
            </p>
            <p className="text-xs text-slate-500 mt-1">Observance (30j)</p>
          </div>
          <div className="bg-white rounded-xl border border-emerald-100/80 shadow-sm p-4 text-center">
            <p className="text-3xl font-bold text-teal-700">{stats.prises ?? 0}</p>
            <p className="text-xs text-slate-500 mt-1">Prises</p>
          </div>
          <div className="bg-white rounded-xl border border-emerald-100/80 shadow-sm p-4 text-center">
            <p className="text-3xl font-bold text-red-500">{stats.oublies ?? 0}</p>
            <p className="text-xs text-slate-500 mt-1">Oubliés</p>
          </div>
        </div>
      )}

      {/* Liste des rappels */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-3">
          Mes rappels ({rappels.length})
        </h2>
        {rappels.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-emerald-200/80
                          p-12 text-center">
            <p className="text-4xl mb-3">⏰</p>
            <p className="text-gray-500">Aucun rappel configuré</p>
            <Button onClick={() => navigate('/rappels/nouveau')} className="mt-4">
              + Créer un rappel
            </Button>
          </div>
        ) : (
          <div className="grid gap-3">
            {rappels.map(r => (
              <RappelCard key={r.id} rappel={r}
                onToggle={handleToggle}
                onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* Journal des 7 derniers jours */}
      {journal.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-3">
            Journal des 7 derniers jours
          </h2>
          <div className="bg-white rounded-xl border border-emerald-100/80 shadow-sm divide-y divide-emerald-50/80">
            {journal.map(p => (
              <div key={p.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-800">{p.medicament_nom}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(p.date_prise).toLocaleDateString('fr-FR')} à {p.heure_rappel?.slice(0,5)}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium
                  ${p.statut === 'pris'    ? 'bg-green-100 text-green-800' :
                    p.statut === 'oublie'  ? 'bg-red-100 text-red-700'    :
                    'bg-yellow-100 text-yellow-800'}`}>
                  {p.statut}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RappelsPage;