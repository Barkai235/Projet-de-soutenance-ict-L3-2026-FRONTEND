import React, { useEffect, useState } from 'react';
import { useNavigate }   from 'react-router-dom';
import { medicamentApi } from '../../api/medicament.api';
import { rappelApi }     from '../../api/rappel.api';
import type { Medicament } from '../../types/medicament.types';
import MedicamentCard    from '../../components/medicaments/MedicamentCard';
import Input  from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert  from '../../components/ui/Alert';
import { useToast } from '../../contexts/ToastContext';

const JOURS = [
  { val: '1', label: 'Lun' },
  { val: '2', label: 'Mar' },
  { val: '3', label: 'Mer' },
  { val: '4', label: 'Jeu' },
  { val: '5', label: 'Ven' },
  { val: '6', label: 'Sam' },
  { val: '7', label: 'Dim' },
];

const NouveauRappelPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [medicaments,  setMedicaments]  = useState<Medicament[]>([]);
  const [search,       setSearch]       = useState('');
  const [medSelected,  setMedSelected]  = useState<Medicament | null>(null);
  const [heure,        setHeure]        = useState('08:00');
  const [jours,        setJours]        = useState<string[]>(['1','2','3','4','5','6','7']);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState<string | null>(null);

  useEffect(() => {
    medicamentApi.lister(search || undefined)
      .then(res => setMedicaments(res.data.data.medicaments));
  }, [search]);

  const toggleJour = (val: string) =>
    setJours(prev =>
      prev.includes(val) ? prev.filter(j => j !== val) : [...prev, val]
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medSelected) { setError('Sélectionnez un médicament'); return; }
    if (jours.length === 0) { setError('Sélectionnez au moins un jour'); return; }
    setLoading(true);
    setError(null);
    try {
      await rappelApi.creer({
        medicament_id: medSelected.id,
        heure_rappel:  heure,
        jours_semaine: jours.sort().join(','),
      });
      toast.success('Rappel créé avec succès.');
      navigate('/rappels');
    } catch {
      setError('Erreur lors de la création du rappel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Nouveau rappel</h1>

      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Heure */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            ⏰ Heure du rappel
          </h2>
          <Input label="Heure" type="time" value={heure}
            onChange={e => setHeure(e.target.value)} required />
        </div>

        {/* Jours */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            📅 Jours de la semaine
          </h2>
          <div className="flex gap-2 flex-wrap">
            {JOURS.map(j => (
              <button key={j.val} type="button"
                onClick={() => toggleJour(j.val)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${jours.includes(j.val)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {j.label}
              </button>
            ))}
          </div>
        </div>

        {/* Médicament sélectionné */}
        {medSelected && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4
                          flex items-center justify-between">
            <div>
              <p className="font-semibold text-emerald-900">{medSelected.nom}</p>
              <p className="text-xs text-emerald-700">{medSelected.dosage}</p>
            </div>
            <button type="button" onClick={() => setMedSelected(null)}
                    className="text-emerald-600 hover:text-emerald-800 text-sm">
              Changer
            </button>
          </div>
        )}

        {/* Catalogue */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            💊 Choisir le médicament
          </h2>
          <Input placeholder="Rechercher..." value={search}
            onChange={e => setSearch(e.target.value)} />
          <div className="mt-3 grid grid-cols-2 gap-2 max-h-56 overflow-y-auto">
            {medicaments.map(m => (
              <MedicamentCard key={m.id} medicament={m}
                selected={medSelected?.id === m.id}
                onSelect={setMedSelected} />
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Button type="button" variant="secondary"
                  onClick={() => navigate('/rappels')}>
            Annuler
          </Button>
          <Button type="submit" fullWidth loading={loading}>
            Créer le rappel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NouveauRappelPage;