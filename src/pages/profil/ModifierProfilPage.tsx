import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getProfilBasePath } from '../../utils/profilRoutes.utils';
import { profilApi }         from '../../api/profil.api';
import type { ProfilComplet, UpdateProfilForm } from '../../types/profil.types';
import { useAuthStore }      from '../../store/auth.store';
import Input   from '../../components/ui/Input';
import Button  from '../../components/ui/Button';
import Alert   from '../../components/ui/Alert';
import { useToast } from '../../contexts/ToastContext';
const sliceTime = (t?: string | null) =>
  t && String(t).length >= 5 ? String(t).slice(0, 5) : '';

const STRUCTURE_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: '— Non renseigné —' },
  { value: 'hopital_public', label: 'Hôpital public' },
  { value: 'clinique_privee', label: 'Clinique privée' },
  { value: 'cabinet_liberal', label: 'Cabinet libéral' },
  { value: 'centre_sante', label: 'Centre de santé' },
];

const ModifierProfilPage: React.FC = () => {
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const profilBase   = getProfilBasePath(pathname);
  const toast        = useToast();
  const { updateUser } = useAuthStore();
  const role = useAuthStore((s) => s.user?.role);
  const [profil,  setProfil]  = useState<ProfilComplet | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [form,    setForm]    = useState<UpdateProfilForm>({
    nom: '', prenom: '', telephone: '', date_naissance: '',
    sexe: '', adresse: '', nationalite: '', ville: '', quartier: '', situation_maritale: '',
    groupe_sanguin: '', taille_cm: '', poids_kg: '',
    antecedents_medicaux: '', antecedents_familiaux: '', traitements_cours: '',
    allergies: '', activite_physique: '', tabac: '', alcool: '',
    contact_urgence_nom: '', contact_urgence_lien: '', contact_urgence_tel: '',
    specialite: '', ordre_medical: '', titre: '', annees_experience: '',
    biography: '', langues: '', hopital_lieu: '', cabinet_ville: '',
    structure_nom: '', structure_type: '', departement: '',
    jours_consultation: '', heure_debut: '', heure_fin: '',
    duree_consultation: '', max_patients_jour: '', accepte_video: true,
    tarif_fcfa: '',
    quota_patients: '',
    accepte_nouvelles_demandes: true,
  });

  useEffect(() => {
    profilApi.getProfil().then(res => {
      const p: ProfilComplet = res.data.data;
      setProfil(p);
      setForm({
        nom:               p.nom            ?? '',
        prenom:            p.prenom         ?? '',
        telephone:         p.telephone      ?? '',
        date_naissance:    p.date_naissance
          ? p.date_naissance.slice(0, 10)   : '',
        sexe:              p.sexe           ?? '',
        adresse:           p.adresse        ?? '',
        nationalite:       p.nationalite    ?? '',
        ville:             p.ville          ?? '',
        quartier:          p.quartier       ?? '',
        situation_maritale: p.situation_maritale ?? '',
        groupe_sanguin:    p.groupe_sanguin  ?? '',
        taille_cm:         p.taille_cm?.toString() ?? '',
        poids_kg:          p.poids_kg?.toString()  ?? '',
        antecedents_medicaux: p.antecedents_medicaux ?? '',
        antecedents_familiaux: p.antecedents_familiaux ?? '',
        traitements_cours: p.traitements_cours ?? '',
        allergies:         p.allergies      ?? '',
        activite_physique: p.activite_physique ?? '',
        tabac:               p.tabac          ?? '',
        alcool:              p.alcool         ?? '',
        contact_urgence_nom:  p.contact_urgence_nom  ?? '',
        contact_urgence_lien: p.contact_urgence_lien ?? '',
        contact_urgence_tel:  p.contact_urgence_tel  ?? '',
        specialite:          p.specialite     ?? '',
        ordre_medical:       p.ordre_medical  ?? '',
        titre:               p.titre          ?? '',
        annees_experience:   p.annees_experience != null ? String(p.annees_experience) : '',
        biography:           p.biography      ?? '',
        langues:             p.langues        ?? '',
        hopital_lieu:        p.hopital_lieu   ?? '',
        cabinet_ville:       p.cabinet_ville  ?? '',
        structure_nom:       p.structure_nom  ?? '',
        structure_type:      p.structure_type ?? '',
        departement:         p.departement    ?? '',
        jours_consultation:  p.jours_consultation ?? '',
        heure_debut:         sliceTime(p.heure_debut),
        heure_fin:           sliceTime(p.heure_fin),
        duree_consultation:  p.duree_consultation != null ? String(p.duree_consultation) : '',
        max_patients_jour:   p.max_patients_jour != null ? String(p.max_patients_jour) : '',
        accepte_video:       p.accepte_video !== false,
        tarif_fcfa:          p.tarif_fcfa != null && p.tarif_fcfa !== undefined ? String(p.tarif_fcfa) : '',
        quota_patients:      p.quota_patients != null ? String(p.quota_patients) : '',
        accepte_nouvelles_demandes: p.accepte_nouvelles_demandes !== false,
      });
    }).finally(() => setLoading(false));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await profilApi.updateProfil(form);
      updateUser({ nom: form.nom, prenom: form.prenom });
      toast.success('Profil mis à jour avec succès.');
      setSuccess(true);
      setTimeout(() => navigate(profilBase), 1500);
    } catch {
      setError('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className={`animate-spin w-8 h-8 border-4 border-t-transparent rounded-full ${
        role === 'cardiologue' ? 'border-teal-600' :
        role === 'administrateur' ? 'border-rose-600' :
        role === 'patient' ? 'border-emerald-600' : 'border-blue-600'
      }`}/>
    </div>
  );

  return (
    <div
      className={
        role === 'patient'
          ? 'w-full space-y-6'
          : role === 'cardiologue'
            ? 'max-w-4xl mx-auto p-6 space-y-6'
            : 'max-w-2xl mx-auto p-6'
      }
    >
      <h1 className={`text-2xl font-bold text-slate-900 ${role === 'patient' ? '' : 'mb-6'}`}>
        Modifier le profil
      </h1>

      {success && <Alert type="success" message="Profil mis à jour !" />}
      {error   && <Alert type="error"   message={error} />}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Infos générales */}
        <div className="bg-white rounded-2xl border border-gray-100
                        shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">
            👤 Informations générales
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nom *" name="nom" value={form.nom}
              onChange={handleChange} required />
            <Input label="Prénom *" name="prenom" value={form.prenom}
              onChange={handleChange} required />
          </div>
          <Input label="Téléphone" name="telephone" type="tel"
            value={form.telephone} onChange={handleChange}
            placeholder="+237 6XX XXX XXX" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Date de naissance" name="date_naissance"
              type="date" value={form.date_naissance}
              onChange={handleChange} />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Sexe</label>
              <select name="sexe" value={form.sexe}
                onChange={handleChange}
                className="rounded-lg border border-gray-300 px-3 py-2
                           text-sm focus:outline-none focus:ring-2
                           focus:ring-blue-500">
                <option value="">— Choisir —</option>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nationalité" name="nationalite" value={form.nationalite ?? ''}
              onChange={handleChange} />
            <Input label="Ville" name="ville" value={form.ville ?? ''}
              onChange={handleChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Quartier" name="quartier" value={form.quartier ?? ''}
              onChange={handleChange} />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Situation maritale</label>
              <select name="situation_maritale" value={form.situation_maritale ?? ''}
                onChange={handleChange}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">—</option>
                <option value="celibataire">Célibataire</option>
                <option value="marie">Marié(e)</option>
                <option value="divorce">Divorcé(e)</option>
                <option value="veuf">Veuf / Veuve</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Adresse</label>
            <textarea name="adresse" rows={2} value={form.adresse}
              onChange={handleChange}
              placeholder="Votre adresse complète..."
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500
                         resize-none"/>
          </div>
        </div>

        {/* Informations médicales (patient uniquement) */}
        {profil?.role_nom === 'patient' && (
          <div className="bg-white rounded-2xl border border-gray-100
                          shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">
              🏥 Informations médicales
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Groupe sanguin
                </label>
                <select name="groupe_sanguin" value={form.groupe_sanguin}
                  onChange={handleChange}
                  className="rounded-lg border border-gray-300 px-3 py-2
                             text-sm focus:outline-none focus:ring-2
                             focus:ring-blue-500">
                  <option value="">—</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <Input label="Taille (cm)" name="taille_cm" type="number"
                placeholder="ex: 175" value={form.taille_cm}
                onChange={handleChange} />
              <Input label="Poids (kg)" name="poids_kg" type="number"
                placeholder="ex: 70" value={form.poids_kg}
                onChange={handleChange} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Allergies connues
              </label>
              <textarea name="allergies" rows={2} value={form.allergies}
                onChange={handleChange}
                placeholder="Ex: Pénicilline, Aspirine..."
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500
                           resize-none"/>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Antécédents médicaux
              </label>
              <textarea name="antecedents_medicaux" rows={3}
                value={form.antecedents_medicaux}
                onChange={handleChange}
                placeholder="Ex: Diabète type 2, Insuffisance rénale..."
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500
                           resize-none"/>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Antécédents familiaux</label>
              <textarea name="antecedents_familiaux" rows={2}
                value={form.antecedents_familiaux ?? ''} onChange={handleChange}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"/>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Traitements en cours</label>
              <textarea name="traitements_cours" rows={2}
                value={form.traitements_cours ?? ''} onChange={handleChange}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"/>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Activité physique</label>
                <select name="activite_physique" value={form.activite_physique ?? ''}
                  onChange={handleChange}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                             focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">—</option>
                  <option value="sedentaire">Sédentaire</option>
                  <option value="leger">Légèrement actif</option>
                  <option value="modere">Modérément actif</option>
                  <option value="tres_actif">Très actif</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Tabac</label>
                <select name="tabac" value={form.tabac ?? ''} onChange={handleChange}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                             focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">—</option>
                  <option value="non_fumeur">Non-fumeur</option>
                  <option value="ancien_fumeur">Ancien fumeur</option>
                  <option value="fumeur">Fumeur</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Alcool</label>
                <select name="alcool" value={form.alcool ?? ''} onChange={handleChange}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                             focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">—</option>
                  <option value="jamais">Jamais</option>
                  <option value="occasionnel">Occasionnel</option>
                  <option value="regulier">Régulier</option>
                </select>
              </div>
            </div>
            <p className="text-xs font-semibold text-gray-500">Contact d&apos;urgence</p>
            <div className="grid grid-cols-3 gap-3">
              <Input label="Nom" name="contact_urgence_nom" value={form.contact_urgence_nom ?? ''}
                onChange={handleChange} />
              <Input label="Lien" name="contact_urgence_lien" value={form.contact_urgence_lien ?? ''}
                onChange={handleChange} />
              <Input label="Téléphone" name="contact_urgence_tel" type="tel"
                value={form.contact_urgence_tel ?? ''} onChange={handleChange} />
            </div>
          </div>
        )}

        {profil?.role_nom === 'cardiologue' && (
          <div className="bg-white rounded-2xl border border-teal-100 shadow-sm p-6 space-y-5">
            <div className="rounded-xl bg-teal-50 border border-teal-100 px-4 py-3 text-sm text-teal-900 leading-relaxed">
              <strong className="font-semibold">Fiche visible par les patients</strong>
              {' — '}
              Ces champs correspondent à la fiche affichée lors d’une demande de suivi (web et mobile). Après
              enregistrement, l’application patient se met à jour automatiquement (rafraîchissement en arrière-plan).
            </div>
            <h2 className="text-lg font-semibold text-gray-800">🩺 Parcours & présentation</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Spécialité affichée" name="specialite" value={form.specialite ?? ''}
                onChange={handleChange} />
              <Input label="Titre professionnel" name="titre" value={form.titre ?? ''} onChange={handleChange} />
              <Input label="Ordre / inscription" name="ordre_medical" value={form.ordre_medical ?? ''}
                onChange={handleChange} />
              <Input label="Années d’expérience" name="annees_experience" type="number" min={0} max={70}
                value={form.annees_experience ?? ''} onChange={handleChange} />
              <Input label="Langues" name="langues" value={form.langues ?? ''} onChange={handleChange} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Biographie (aperçu patient)</label>
              <textarea name="biography" rows={4} value={form.biography ?? ''}
                onChange={handleChange}
                placeholder="Présentation courte pour les patients…"
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm resize-none
                           focus:outline-none focus:ring-2 focus:ring-teal-500/50"/>
            </div>

            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide pt-1">Structure & lieu</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">Type de structure</label>
                <select name="structure_type" value={form.structure_type ?? ''} onChange={handleChange}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                             focus:outline-none focus:ring-2 focus:ring-teal-500/50">
                  {STRUCTURE_TYPE_OPTIONS.map(o => (
                    <option key={o.value || 'none'} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <Input label="Nom de la structure" name="structure_nom" value={form.structure_nom ?? ''}
                onChange={handleChange} />
              <Input label="Département / service" name="departement" value={form.departement ?? ''}
                onChange={handleChange} />
              <Input label="Adresse / lieu d’exercice (affiché patients)" name="hopital_lieu"
                value={form.hopital_lieu ?? ''} onChange={handleChange} />
              <Input label="Ville cabinet / exercice" name="cabinet_ville" value={form.cabinet_ville ?? ''}
                onChange={handleChange} />
            </div>

            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Consultations (résumé)</h3>
            <p className="text-xs text-gray-500 -mt-2">
              Indicatif pour les patients (jours et plages horaires).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Jours (texte libre, ex. Lun–Ven)" name="jours_consultation"
                value={form.jours_consultation ?? ''} onChange={handleChange} />
              <div className="grid grid-cols-2 gap-2">
                <Input label="Heure début" name="heure_debut" type="time" step={300}
                  value={form.heure_debut ?? ''} onChange={handleChange} />
                <Input label="Heure fin" name="heure_fin" type="time" step={300}
                  value={form.heure_fin ?? ''} onChange={handleChange} />
              </div>
              <Input label="Durée consultation (min)" name="duree_consultation" type="number" min={5} max={240}
                value={form.duree_consultation ?? ''} onChange={handleChange} />
              <Input label="Patients max / jour" name="max_patients_jour" type="number" min={1} max={200}
                value={form.max_patients_jour ?? ''} onChange={handleChange} />
            </div>

            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Plateforme & capacité</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center gap-3 cursor-pointer sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.accepte_video === true}
                  onChange={e => setForm(f => ({ ...f, accepte_video: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="text-sm text-gray-700">Proposer la téléconsultation vidéo aux patients</span>
              </label>
              <Input label="Honoraires indicatifs (FCFA, optionnel)" name="tarif_fcfa" type="number" min={0}
                value={form.tarif_fcfa ?? ''} onChange={handleChange} placeholder="ex : 25000" />
              <Input
                label="Quota max. de patients suivis"
                name="quota_patients"
                type="number"
                min={1}
                max={500}
                value={form.quota_patients ?? ''}
                onChange={handleChange}
                placeholder="ex : 50"
              />
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.accepte_nouvelles_demandes !== false}
                onChange={e =>
                  setForm(f => ({ ...f, accepte_nouvelles_demandes: e.target.checked }))
                }
                className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
              <span className="text-sm text-gray-700">
                Accepter de nouvelles demandes de suivi (visible pour les patients)
              </span>
            </label>
          </div>
        )}

        <div className="flex gap-3">
          <Button type="button" variant="secondary"
                  onClick={() => navigate(profilBase)}>
            Annuler
          </Button>
          <Button type="submit" fullWidth loading={saving}>
            Enregistrer les modifications
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ModifierProfilPage;