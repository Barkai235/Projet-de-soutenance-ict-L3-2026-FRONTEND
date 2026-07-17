import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { patientsApi }    from '../../api/patients.api';
import { assignationApi } from '../../api/assignation.api';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { format } from 'date-fns';
import { fr }     from 'date-fns/locale';

interface Profil {
  id:                    number;
  nom:                   string;
  prenom:                string;
  email:                 string;
  telephone:             string;
  date_naissance:        string | null;
  numero_dossier:        string;
  groupe_sanguin:        string | null;
  taille_cm:             number | null;
  poids_kg:              number | null;
  antecedents_medicaux:  string | null;
  allergies:             string | null;
  niveau_risque:         string;
  date_prise_en_charge:  string;
  organes_cibles_atteints?:   string | null;
  type_hypertension?:         string | null;
  complications_cliniques?:   string | null;
  ta_cible_texte?:            string | null;
  enrichi_clinique_le?:       string | null;
}

interface Mesure {
  id:           number;
  systolique:   number;
  diastolique:  number;
  pouls:        number;
  statut:       string;
  contexte:     string | null;
  note:         string | null;
  date_mesure:  string;
}

interface Alerte {
  id:           number;
  type_alerte:  string;
  niveau:       string;
  resolu:       boolean;
  created_at:   string;
  systolique:   number;
  diastolique:  number;
}

interface Ordonnance {
  id:             number;
  date_emission:  string;
  statut:         string;
  instructions:   string | null;
  medecin_nom:    string;
  medecin_prenom: string;
}

interface RDV {
  id:           number;
  date_rdv:     string;
  type:         string;
  motif:        string;
  statut:       string;
  compte_rendu: string | null;
}

interface Dossier {
  profil:      Profil;
  mesures:     Mesure[];
  alertes:     Alerte[];
  ordonnances: Ordonnance[];
  rdvs:        RDV[];
}

const statutMesureBadge: Record<string, string> = {
  normal:            'bg-green-100 text-green-700',
  pre_hypertension:  'bg-yellow-100 text-yellow-700',
  hypertension_1:    'bg-orange-100 text-orange-700',
  hypertension_2:    'bg-red-100 text-red-700',
  crise:             'bg-red-200 text-red-800 font-bold',
};

const Tab: React.FC<{
  label: string; icon: string; active: boolean; badge?: number; onClick: () => void;
}> = ({ label, icon, active, badge, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
               transition-all
               ${active
                 ? 'bg-teal-600 text-white shadow-md'
                 : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}
  >
    <span>{icon}</span>
    <span>{label}</span>
    {badge !== undefined && badge > 0 && (
      <span className={`text-xs rounded-full px-1.5 py-0.5 font-bold
        ${active ? 'bg-white/25 text-white' : 'bg-red-100 text-red-700'}`}>
        {badge}
      </span>
    )}
  </button>
);

const DossierPatientPage: React.FC = () => {
  const { id }       = useParams<{ id: string }>();
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const [dossier,       setDossier]       = useState<Dossier | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState<string | null>(null);
  const [tab,           setTab]           = useState<'mesures' | 'alertes' | 'ordonnances' | 'rdvs'>('mesures');
  const [finSuiviOpen,  setFinSuiviOpen]  = useState(false);
  const [finSuiviMotif, setFinSuiviMotif] = useState('');
  const [finSuiviLoad,  setFinSuiviLoad]  = useState(false);
  const [clinique, setClinique] = useState({
    organes_cibles_atteints:   '',
    type_hypertension:         '',
    complications_cliniques:   '',
    ta_cible_texte:            '',
  });
  const [cliniqueSaving, setCliniqueSaving] = useState(false);
  const [cliniqueMsg, setCliniqueMsg] = useState<string | null>(null);

  const handleFinSuivi = async () => {
    if (!id) return;
    setFinSuiviLoad(true);
    try {
      await assignationApi.finSuivi(Number(id), { motif: finSuiviMotif });
      navigate('/patients');
    } catch {
      setError('Erreur lors de la fin de suivi');
    } finally {
      setFinSuiviLoad(false);
      setFinSuiviOpen(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    patientsApi.getDossier(Number(id))
      .then(r => {
        const d = r.data.data as Dossier;
        setDossier(d);
        const p = d.profil;
        setClinique({
          organes_cibles_atteints: p.organes_cibles_atteints ?? '',
          type_hypertension:       p.type_hypertension ?? '',
          complications_cliniques: p.complications_cliniques ?? '',
          ta_cible_texte:          p.ta_cible_texte ?? '',
        });
        setCliniqueMsg(null);
      })
      .catch(() => setError('Impossible de charger le dossier'))
      .finally(() => setLoading(false));
  }, [id, pathname]);

  const saveClinique = async () => {
    if (!id) return;
    setCliniqueSaving(true);
    setCliniqueMsg(null);
    try {
      const res = await patientsApi.updateDossierClinique(Number(id), {
        organes_cibles_atteints:   clinique.organes_cibles_atteints || null,
        type_hypertension:         clinique.type_hypertension || null,
        complications_cliniques:   clinique.complications_cliniques || null,
        ta_cible_texte:            clinique.ta_cible_texte || null,
      });
      const updated = res.data.data as Profil;
      setDossier(prev =>
        prev ? { ...prev, profil: { ...prev.profil, ...updated } } : prev
      );
      setCliniqueMsg('Enregistré. Visible par le patient dans son profil.');
    } catch {
      setCliniqueMsg('Erreur lors de l’enregistrement.');
    } finally {
      setCliniqueSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"/>
      </div>
    );
  }

  if (error || !dossier) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-10 text-center">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="text-gray-600 font-medium mb-4">{error ?? 'Dossier introuvable'}</p>
        <button
          onClick={() => navigate('/patients')}
          className="bg-teal-600 hover:bg-teal-700 text-white font-semibold
                     px-5 py-2.5 rounded-xl transition-colors"
        >
          Liste des patients
        </button>
      </div>
    );
  }

  const { profil, mesures, alertes, ordonnances, rdvs } = dossier;
  const alertesActives = alertes.filter(a => !a.resolu).length;

  return (
    <div className="space-y-5">

      <div className="workspace-header !justify-end">
        <button
          onClick={() => setFinSuiviOpen(true)}
          className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-red-200
                     text-red-600 hover:bg-red-50 transition-colors"
        >
          🔚 Fin de suivi
        </button>
      </div>

      {/* Modal fin de suivi */}
      {finSuiviOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
             style={{ background: 'rgba(15,23,42,.55)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-red-500 to-rose-600 p-5">
              <h2 className="text-white font-bold text-lg">Fin de suivi</h2>
              <p className="text-red-200 text-sm mt-1">
                {profil.prenom} {profil.nom} ne sera plus dans votre liste de patients.
              </p>
            </div>
            <div className="p-5 space-y-4">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Motif <span className="text-gray-400 font-normal">(optionnel)</span>
              </label>
              <select
                value={finSuiviMotif}
                onChange={e => setFinSuiviMotif(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm
                           focus:outline-none focus:ring-2 focus:ring-red-400 bg-white"
              >
                <option value="">— Sélectionner un motif</option>
                <option value="Fin de traitement">Fin de traitement</option>
                <option value="Transfert vers un autre spécialiste">Transfert vers un autre spécialiste</option>
                <option value="Quota dépassé">Quota dépassé</option>
                <option value="Demande du patient">Demande du patient</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
            <div className="border-t border-gray-100 px-5 py-4 flex gap-3">
              <button
                onClick={() => setFinSuiviOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200
                           text-gray-600 font-semibold text-sm hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleFinSuivi}
                disabled={finSuiviLoad}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700
                           text-white font-semibold text-sm disabled:opacity-50 transition-colors"
              >
                {finSuiviLoad ? 'En cours…' : 'Confirmer la fin de suivi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fiche identité */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="w-14 h-14 rounded-2xl bg-teal-600 flex items-center justify-center
                          text-white text-xl font-bold flex-shrink-0">
            {profil.prenom[0]}{profil.nom[0]}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900">
              {profil.prenom} {profil.nom}
            </h1>
            <p className="text-sm text-gray-500">
              Dossier #{profil.numero_dossier}
              {profil.date_naissance && (
                <> · Né(e) le {new Date(profil.date_naissance).toLocaleDateString('fr-FR')}</>
              )}
            </p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm">
              {profil.email     && <span className="text-gray-600">✉ {profil.email}</span>}
              {profil.telephone && <span className="text-gray-600">📞 {profil.telephone}</span>}
              {profil.groupe_sanguin && (
                <span className="px-2 py-0.5 bg-red-50 text-red-700 rounded-lg font-semibold text-xs">
                  {profil.groupe_sanguin}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`text-xs px-3 py-1.5 rounded-full font-semibold
              ${profil.niveau_risque === 'critique' ? 'bg-red-100 text-red-700' :
                profil.niveau_risque === 'eleve'    ? 'bg-orange-100 text-orange-700' :
                profil.niveau_risque === 'modere'   ? 'bg-yellow-100 text-yellow-700' :
                                                      'bg-green-100 text-green-700'}`}>
              Risque {profil.niveau_risque}
            </span>
            {alertesActives > 0 && (
              <span className="text-xs px-2.5 py-1 bg-red-100 text-red-700 rounded-full font-semibold">
                {alertesActives} alerte(s) active(s)
              </span>
            )}
          </div>
        </div>

        {/* Antécédents / allergies */}
        {(profil.antecedents_medicaux || profil.allergies) && (
          <div className="mt-4 pt-4 border-t border-gray-50 grid grid-cols-1 md:grid-cols-2 gap-3">
            {profil.antecedents_medicaux && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Antécédents médicaux</p>
                <p className="text-sm text-gray-700">{profil.antecedents_medicaux}</p>
              </div>
            )}
            {profil.allergies && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Allergies</p>
                <p className="text-sm text-orange-700 font-medium">{profil.allergies}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Synthèse clinique (visible côté patient en lecture seule) */}
      <div className="bg-white rounded-2xl border border-teal-100 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-gray-800">📝 Synthèse clinique</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Ces champs sont affichés au patient dans son profil. À usage professionnel.
            </p>
          </div>
          {profil.enrichi_clinique_le && (
            <span className="text-[11px] text-gray-400">
              Dernière mise à jour :{' '}
              {new Date(profil.enrichi_clinique_le).toLocaleString('fr-FR')}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="block text-xs font-semibold text-gray-600">
            Organes cibles / atteinte
            <textarea
              value={clinique.organes_cibles_atteints}
              onChange={e =>
                setClinique(c => ({ ...c, organes_cibles_atteints: e.target.value }))
              }
              rows={3}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </label>
          <label className="block text-xs font-semibold text-gray-600">
            Type d’hypertension
            <textarea
              value={clinique.type_hypertension}
              onChange={e =>
                setClinique(c => ({ ...c, type_hypertension: e.target.value }))
              }
              rows={3}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </label>
          <label className="block text-xs font-semibold text-gray-600 md:col-span-2">
            Complications cliniques
            <textarea
              value={clinique.complications_cliniques}
              onChange={e =>
                setClinique(c => ({ ...c, complications_cliniques: e.target.value }))
              }
              rows={3}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </label>
          <label className="block text-xs font-semibold text-gray-600 md:col-span-2">
            Objectif tensionnel (TA cible)
            <input
              type="text"
              value={clinique.ta_cible_texte}
              onChange={e =>
                setClinique(c => ({ ...c, ta_cible_texte: e.target.value }))
              }
              placeholder="ex. moins de 135/85 mmHg au domicile"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void saveClinique()}
            disabled={cliniqueSaving}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold
                       text-sm px-4 py-2.5 disabled:opacity-50 transition-colors"
          >
            {cliniqueSaving ? 'Enregistrement…' : 'Enregistrer la synthèse'}
          </button>
          {cliniqueMsg && (
            <span className="text-xs text-gray-600">{cliniqueMsg}</span>
          )}
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap gap-2">
        <Tab label="Mesures"     icon="🩺" active={tab === 'mesures'}     onClick={() => setTab('mesures')}     badge={mesures.length} />
        <Tab label="Alertes"     icon="🚨" active={tab === 'alertes'}     onClick={() => setTab('alertes')}     badge={alertesActives} />
        <Tab label="Ordonnances" icon="📋" active={tab === 'ordonnances'} onClick={() => setTab('ordonnances')} badge={ordonnances.length} />
        <Tab label="Consultations" icon="📅" active={tab === 'rdvs'}     onClick={() => setTab('rdvs')}         badge={rdvs.length} />
      </div>

      {/* ── Onglet Mesures ────────────────────────────────── */}
      {tab === 'mesures' && (
        <div className="space-y-4">

          {mesures.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-gray-200
                            p-12 text-center">
              <p className="text-4xl mb-3">📊</p>
              <p className="text-gray-500 font-semibold">Aucune mesure enregistrée</p>
              <p className="text-gray-400 text-sm mt-1">
                Le patient n'a pas encore envoyé de mesures
              </p>
            </div>
          ) : (
            <>
              {/* KPI résumé */}
              {(() => {
                const derniere = mesures[0];
                const sys30  = mesures.length > 0
                  ? Math.round(mesures.reduce((s, m) => s + m.systolique, 0)  / mesures.length)
                  : null;
                const dia30  = mesures.length > 0
                  ? Math.round(mesures.reduce((s, m) => s + m.diastolique, 0) / mesures.length)
                  : null;
                const critiques = mesures.filter(m =>
                  m.statut === 'crise' || m.statut === 'hypertension_2').length;
                return (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-teal-50 border border-teal-100 rounded-2xl p-4">
                      <p className="text-xs text-teal-600 font-semibold uppercase tracking-wide">
                        Dernière mesure
                      </p>
                      <p className="text-2xl font-black text-teal-800 mt-1">
                        {derniere.systolique}/{derniere.diastolique}
                      </p>
                      <p className="text-xs text-teal-500">mmHg</p>
                    </div>
                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                      <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">
                        Moyenne générale
                      </p>
                      <p className="text-2xl font-black text-gray-700 mt-1">
                        {sys30}/{dia30}
                      </p>
                      <p className="text-xs text-gray-400">mmHg</p>
                    </div>
                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                      <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">
                        Total mesures
                      </p>
                      <p className="text-2xl font-black text-gray-700 mt-1">{mesures.length}</p>
                      <p className="text-xs text-gray-400">enregistrées</p>
                    </div>
                    <div className={`border rounded-2xl p-4
                      ${critiques > 0
                        ? 'bg-red-50 border-red-200'
                        : 'bg-emerald-50 border-emerald-100'}`}>
                      <p className={`text-xs font-semibold uppercase tracking-wide
                        ${critiques > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                        Mesures critiques
                      </p>
                      <p className={`text-2xl font-black mt-1
                        ${critiques > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                        {critiques}
                      </p>
                      <p className={`text-xs ${critiques > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {critiques > 0 ? '⚠️ Attention requise' : '✓ Sous contrôle'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Graphique évolution */}
              {mesures.length >= 2 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="mb-4">
                    <h3 className="text-base font-bold text-gray-800">
                      📈 Évolution de la tension artérielle
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {mesures.length} mesures · du plus ancien au plus récent
                    </p>
                  </div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart
                      data={[...mesures].reverse().map(m => ({
                        date:  format(new Date(m.date_mesure), 'dd/MM', { locale: fr }),
                        sys:   m.systolique,
                        dia:   m.diastolique,
                        pouls: m.pouls ?? undefined,
                      }))}
                      margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                      <YAxis domain={[40, 220]}   tick={{ fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{ borderRadius: 10, fontSize: 12, border: '1px solid #e5e7eb' }}
                        formatter={(v: unknown, name: unknown) => [
                          `${v} ${name === 'pouls' ? 'bpm' : 'mmHg'}`,
                          name === 'sys' ? 'Systolique' : name === 'dia' ? 'Diastolique' : 'Pouls',
                        ]}
                      />
                      <Legend formatter={v =>
                        v === 'sys' ? 'Systolique' : v === 'dia' ? 'Diastolique' : 'Pouls'
                      } />
                      <ReferenceLine y={140} stroke="#f97316" strokeDasharray="4 4"
                        label={{ value: 'HTA 1', fontSize: 10, fill: '#f97316' }} />
                      <ReferenceLine y={160} stroke="#dc2626" strokeDasharray="4 4"
                        label={{ value: 'HTA 2', fontSize: 10, fill: '#dc2626' }} />
                      <Line type="monotone" dataKey="sys"   stroke="#7c3aed" strokeWidth={2} dot={{ r: 2.5 }} />
                      <Line type="monotone" dataKey="dia"   stroke="#16a34a" strokeWidth={2} dot={{ r: 2.5 }} />
                      <Line type="monotone" dataKey="pouls" stroke="#db2777" strokeWidth={1.5}
                        strokeDasharray="5 5" dot={{ r: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Liste détaillée */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-gray-50">
                  <h3 className="text-sm font-bold text-gray-700">
                    📋 Historique détaillé ({mesures.length})
                  </h3>
                </div>
                <div className="divide-y divide-gray-50">
                  {mesures.map(m => (
                    <div key={m.id}
                         className="flex items-center gap-4 px-5 py-3 hover:bg-teal-50/30 transition-colors">
                      {/* Valeurs */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900">
                          {m.systolique}/{m.diastolique}
                          <span className="text-xs font-normal text-gray-400 ml-1">mmHg</span>
                          {m.pouls && (
                            <span className="ml-3 text-xs text-gray-500">❤ {m.pouls} bpm</span>
                          )}
                        </p>
                        {m.contexte && (
                          <p className="text-xs text-gray-400 mt-0.5 capitalize">{m.contexte.replace('_', ' ')}</p>
                        )}
                        {m.note && (
                          <p className="text-xs text-gray-500 mt-0.5 italic line-clamp-1">{m.note}</p>
                        )}
                      </div>
                      {/* Statut */}
                      <span className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold flex-shrink-0
                        ${statutMesureBadge[m.statut] ?? 'bg-gray-100 text-gray-600'}`}>
                        {m.statut.replace(/_/g, ' ')}
                      </span>
                      {/* Date */}
                      <p className="text-xs text-gray-400 flex-shrink-0 text-right min-w-[80px]">
                        {format(new Date(m.date_mesure), 'dd MMM\nHH:mm', { locale: fr })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'alertes' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
          {alertes.length === 0 ? (
            <div className="text-center py-10 text-gray-400">Aucune alerte</div>
          ) : alertes.map(a => (
            <div key={a.id} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="text-sm font-semibold text-gray-800">{a.type_alerte.replace('_', ' ')}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {a.systolique}/{a.diastolique} mmHg ·{' '}
                  {new Date(a.created_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
                  ${a.niveau === 'critique' ? 'bg-red-100 text-red-700' :
                    a.niveau === 'eleve'    ? 'bg-orange-100 text-orange-700' :
                                             'bg-yellow-100 text-yellow-700'}`}>
                  {a.niveau}
                </span>
                {a.resolu && (
                  <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-semibold">
                    résolu
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'ordonnances' && (
        <div className="space-y-3">
          {ordonnances.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center text-gray-400">
              Aucune ordonnance
            </div>
          ) : ordonnances.map(o => (
            <div key={o.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Ordonnance du {new Date(o.date_emission).toLocaleDateString('fr-FR')}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Dr. {o.medecin_prenom} {o.medecin_nom}
                  </p>
                  {o.instructions && (
                    <p className="text-xs text-gray-500 mt-1">{o.instructions}</p>
                  )}
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
                  ${o.statut === 'active'   ? 'bg-green-100 text-green-700' :
                    o.statut === 'expiree'  ? 'bg-gray-100 text-gray-500'  :
                                             'bg-yellow-100 text-yellow-700'}`}>
                  {o.statut}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'rdvs' && (
        <div className="space-y-3">
          {rdvs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center text-gray-400">
              Aucune consultation
            </div>
          ) : rdvs.map(r => (
            <div key={r.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800">
                    {new Date(r.date_rdv).toLocaleString('fr-FR', {
                      weekday: 'long', day: 'numeric', month: 'long',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{r.type} · {r.motif}</p>
                  {r.compte_rendu && (
                    <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                      <p className="text-xs font-semibold text-gray-600 mb-0.5">Compte rendu</p>
                      <p className="text-xs text-gray-500">{r.compte_rendu}</p>
                    </div>
                  )}
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0
                  ${r.statut === 'confirme'  ? 'bg-green-100 text-green-700'  :
                    r.statut === 'termine'   ? 'bg-gray-100 text-gray-600'    :
                    r.statut === 'annule'    ? 'bg-red-100 text-red-700'      :
                                              'bg-yellow-100 text-yellow-700'}`}>
                  {r.statut.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DossierPatientPage;
