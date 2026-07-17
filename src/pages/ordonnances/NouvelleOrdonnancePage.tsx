import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { medicamentApi } from '../../api/medicament.api';
import { ordonnanceApi } from '../../api/ordonnance.api';
import { patientsApi }   from '../../api/patients.api';
import type { Medicament, LigneOrdonnance } from '../../types/medicament.types';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';
import { SuiviWorkflowBanner } from '../../components/ui/SuiviWorkflowBanner';
import { useToast } from '../../contexts/ToastContext';

interface LigneForm extends LigneOrdonnance { medicament_nom: string; }

interface PatientOption {
  id:             number;
  nom:            string;
  prenom:         string;
  numero_dossier: string;
}

const AVATAR_COLORS = [
  'bg-teal-500', 'bg-emerald-600', 'bg-cyan-600', 'bg-sky-500',
  'bg-teal-600', 'bg-slate-500', 'bg-emerald-500',
];
const avatarColor = (name: string) =>
  AVATAR_COLORS[(name.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

const NouvelleOrdonnancePage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [medicaments,    setMedicaments]    = useState<Medicament[]>([]);
  const [classes,        setClasses]        = useState<string[]>([]);
  const [patients,       setPatients]       = useState<PatientOption[]>([]);
  const [search,         setSearch]         = useState('');
  const [searchPat,      setSearchPat]      = useState('');
  const [filtreClasse,   setFiltreClasse]   = useState('');
  const [lignes,         setLignes]         = useState<LigneForm[]>([]);
  const [patientChoisi,  setPatientChoisi]  = useState<PatientOption | null>(null);
  const [showPicker,     setShowPicker]     = useState(false);
  const [dateEmission,   setDateEmission]   = useState(new Date().toISOString().slice(0, 10));
  const [dateExpiration, setDateExpiration] = useState('');
  const [instructions,   setInstructions]  = useState('');
  const [loading,        setLoading]        = useState(false);
  const [error,          setError]          = useState<string | null>(null);

  useEffect(() => {
    medicamentApi.lister(search || undefined)
      .then(res => {
        setMedicaments(res.data.data.medicaments);
        setClasses(res.data.data.classes ?? []);
      });
  }, [search]);

  useEffect(() => {
    patientsApi.lister()
      .then(r => setPatients(r.data.data ?? []))
      .catch(() => {});
  }, []);

  const ajouterMedicament = (med: Medicament) => {
    if (lignes.find(l => l.medicament_id === med.id)) return;
    setLignes(prev => [...prev, {
      medicament_id:  med.id,
      medicament_nom: med.nom,
      dose:           med.dosage ?? '',
      frequence:      '',
      duree:          '',
      instructions:   '',
    }]);
  };

  const retirerMedicament = (med_id: number) =>
    setLignes(prev => prev.filter(l => l.medicament_id !== med_id));

  const majLigne = (med_id: number, champ: keyof LigneForm, val: string) =>
    setLignes(prev => prev.map(l =>
      l.medicament_id === med_id ? { ...l, [champ]: val } : l
    ));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientChoisi) { setError('Veuillez sélectionner un patient'); return; }
    if (lignes.length === 0) { setError('Ajoutez au moins un médicament'); return; }
    setLoading(true);
    setError(null);
    try {
      await ordonnanceApi.creer({
        patient_id:      patientChoisi.id,
        date_emission:   dateEmission,
        instructions,
        lignes: lignes.map(({ medicament_id, dose, frequence, duree, instructions: ins }) =>
          ({ medicament_id, dose, frequence, duree, instructions: ins })
        ),
      });
      toast.success('Ordonnance créée avec succès.');
      navigate('/ordonnances');
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Erreur lors de la création';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const patientsFiltres = searchPat
    ? patients.filter(p =>
        `${p.prenom} ${p.nom} ${p.numero_dossier}`
          .toLowerCase().includes(searchPat.toLowerCase())
      )
    : patients;

  const medsFiltres = filtreClasse
    ? medicaments.filter(m => m.classe === filtreClasse)
    : medicaments;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <CardiologueSectionHero variant="ordonnances" compact />

      <SuiviWorkflowBanner variant="cardio-ordonnances" />

      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Nouvelle ordonnance</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Liste des patients assignés à votre suivi. À l’enregistrement, le patient est notifié et retrouve l’ordonnance dans son espace.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* ── Section patient ───────────────────────────── */}
        <div className="bg-white rounded-2xl border border-teal-100 shadow-sm p-5">
          <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-teal-100 flex items-center justify-center
                             text-xs font-black text-teal-700">1</span>
            Patient
          </h2>

          {patientChoisi ? (
            <div className="flex items-center gap-3 p-3 bg-teal-50 rounded-xl border border-teal-200">
              <div className={`w-10 h-10 rounded-xl ${avatarColor(patientChoisi.nom)} flex items-center
                              justify-center text-white font-bold text-sm flex-shrink-0`}>
                {patientChoisi.prenom.charAt(0).toUpperCase()}{patientChoisi.nom.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 capitalize">
                  {patientChoisi.prenom.toLowerCase()} {patientChoisi.nom.toUpperCase()}
                </p>
                <p className="text-xs text-gray-500 font-mono">#{patientChoisi.numero_dossier}</p>
              </div>
              <button
                type="button"
                onClick={() => { setPatientChoisi(null); setShowPicker(false); }}
                className="text-xs text-teal-600 hover:text-teal-800 font-semibold
                           bg-white border border-teal-200 px-3 py-1.5 rounded-lg"
              >
                Changer
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowPicker(v => !v)}
              className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-dashed
                         border-teal-200 text-teal-500 hover:border-teal-400 hover:bg-teal-50
                         transition-all"
            >
              <span className="text-2xl">👤</span>
              <span className="font-semibold text-sm">Sélectionner un patient…</span>
            </button>
          )}

          {/* Picker inline */}
          {showPicker && !patientChoisi && (
            <div className="mt-3 border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="px-3 py-2 border-b border-gray-100 bg-gray-50">
                <input
                  autoFocus
                  type="text"
                  value={searchPat}
                  onChange={e => setSearchPat(e.target.value)}
                  placeholder="🔍  Rechercher par nom ou dossier…"
                  className="w-full bg-transparent text-sm outline-none placeholder-gray-400"
                />
              </div>
              <div className="max-h-56 overflow-y-auto">
                {patientsFiltres.length === 0 ? (
                  <p className="text-center py-6 text-sm text-gray-400">Aucun patient trouvé</p>
                ) : patientsFiltres.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => { setPatientChoisi(p); setShowPicker(false); setSearchPat(''); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-teal-50
                               transition-colors text-left"
                  >
                    <div className={`w-8 h-8 rounded-lg ${avatarColor(p.nom)} flex items-center
                                    justify-center text-white font-bold text-xs flex-shrink-0`}>
                      {p.prenom.charAt(0).toUpperCase()}{p.nom.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 capitalize">
                        {p.prenom.toLowerCase()} {p.nom.toUpperCase()}
                      </p>
                      <p className="text-xs text-gray-400 font-mono">#{p.numero_dossier}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Section émission & instructions ─────────── */}
        <div className="bg-white rounded-2xl border border-teal-100 shadow-sm p-5">
          <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-teal-100 flex items-center justify-center
                             text-xs font-black text-teal-700">2</span>
            Émission &amp; instructions
          </h2>

          <div className="max-w-xs flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Date d&apos;émission <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={dateEmission}
              onChange={e => setDateEmission(e.target.value)}
              required
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>

          <div className="flex flex-col gap-1 mt-4">
            <label className="text-sm font-semibold text-gray-700">Instructions générales</label>
            <textarea
              rows={2}
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              placeholder="Instructions pour le patient…"
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-400 resize-none"
            />
          </div>
        </div>

        {/* ── Section médicaments sélectionnés ──────────── */}
        {lignes.length > 0 && (
          <div className="bg-white rounded-2xl border border-teal-100 shadow-sm p-5">
            <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-teal-100 flex items-center justify-center
                               text-xs font-black text-teal-700">3</span>
              Médicaments prescrits
              <span className="ml-1 text-xs px-2 py-0.5 bg-teal-100 text-teal-700
                               rounded-full font-bold">{lignes.length}</span>
            </h2>

            <div className="space-y-3">
              {lignes.map(l => (
                <div key={l.medicament_id}
                     className="bg-teal-50 border border-teal-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💊</span>
                      <p className="font-bold text-teal-800 text-sm">{l.medicament_nom}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => retirerMedicament(l.medicament_id)}
                      className="text-red-400 hover:text-red-600 hover:bg-red-50
                                 w-7 h-7 rounded-lg flex items-center justify-center
                                 transition-colors text-sm"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { key: 'dose',      label: 'Dose',      placeholder: 'ex: 1 cp'      },
                      { key: 'frequence', label: 'Fréquence', placeholder: 'ex: 2×/jour'   },
                      { key: 'duree',     label: 'Durée',     placeholder: 'ex: 30 jours'  },
                    ].map(f => (
                      <div key={f.key} className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-teal-700">{f.label}</label>
                        <input
                          type="text"
                          value={l[f.key as keyof LigneForm] as string}
                          onChange={e => majLigne(l.medicament_id, f.key as keyof LigneForm, e.target.value)}
                          placeholder={f.placeholder}
                          className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm
                                     focus:outline-none focus:ring-2 focus:ring-teal-400"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Catalogue médicaments ─────────────────────── */}
        <div className="bg-white rounded-2xl border border-teal-100 shadow-sm p-5">
          <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-teal-100 flex items-center justify-center
                             text-xs font-black text-teal-700">{lignes.length > 0 ? 4 : 3}</span>
            Ajouter des médicaments
          </h2>

          <div className="flex gap-3 mb-4 flex-wrap">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="🔍  Rechercher un médicament…"
              className="flex-1 min-w-[200px] rounded-xl border border-gray-200 px-3.5 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-400 bg-gray-50"
            />
            <select
              value={filtreClasse}
              onChange={e => setFiltreClasse(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-400 bg-gray-50"
            >
              <option value="">Toutes les classes</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
            {medsFiltres.map(m => {
              const selected = !!lignes.find(l => l.medicament_id === m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => selected ? retirerMedicament(m.id) : ajouterMedicament(m)}
                  className={`flex items-start gap-2 p-3 rounded-xl border text-left
                              transition-all
                    ${selected
                      ? 'border-teal-400 bg-teal-50 ring-2 ring-teal-200'
                      : 'border-gray-100 hover:border-teal-200 hover:bg-gray-50'}`}
                >
                  <span className="text-base flex-shrink-0 mt-0.5">
                    {selected ? '✅' : '💊'}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">{m.nom}</p>
                    {m.dosage && (
                      <p className="text-xs text-gray-400 mt-0.5">{m.dosage}</p>
                    )}
                    {m.classe && (
                      <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5
                                       rounded font-medium mt-1 inline-block">
                        {m.classe}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pb-4">
          <button
            type="button"
            onClick={() => navigate('/ordonnances')}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold
                       py-3 rounded-xl transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading || !patientChoisi || lignes.length === 0}
            className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:opacity-50
                       text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {loading ? 'Création…' : 'Créer l\'ordonnance'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NouvelleOrdonnancePage;
