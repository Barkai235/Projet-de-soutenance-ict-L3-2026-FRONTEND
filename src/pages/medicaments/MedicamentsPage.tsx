import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { medicamentApi } from '../../api/medicament.api';
import type { Medicament } from '../../types/medicament.types';
import MedicamentCard    from '../../components/medicaments/MedicamentCard';
import Input             from '../../components/ui/Input';

const MedicamentsPage: React.FC = () => {
  const { pathname } = useLocation();
  const [medicaments, setMedicaments] = useState<Medicament[]>([]);
  const [classes,     setClasses]     = useState<string[]>([]);
  const [search,      setSearch]      = useState('');
  const [filtreClasse,setFiltreClasse]= useState('');
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    medicamentApi.lister(search || undefined)
      .then(res => {
        setMedicaments(res.data.data.medicaments);
        setClasses(res.data.data.classes);
      })
      .finally(() => setLoading(false));
  }, [search, pathname]);

  const filtres = filtreClasse
    ? medicaments.filter(m => m.classe === filtreClasse)
    : medicaments;

  return (
    <div className="w-full space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">💊 Catalogue des médicaments</h1>

      {/* Filtres */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <Input placeholder="Rechercher un médicament..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={filtreClasse} onChange={e => setFiltreClasse(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-emerald-500">
          <option value="">Toutes les classes</option>
          {classes.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600
                          border-t-transparent rounded-full"/>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500">{filtres.length} médicament(s)</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtres.map(m => (
              <MedicamentCard key={m.id} medicament={m} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MedicamentsPage;