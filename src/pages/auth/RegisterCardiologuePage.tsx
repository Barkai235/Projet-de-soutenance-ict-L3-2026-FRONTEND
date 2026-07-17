import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';

/* ── Types ────────────────────────────────────────────────── */
type F = {
  // Étape 1 — Compte
  nom: string; prenom: string; email: string; telephone: string;
  mot_de_passe: string; confirm_mdp: string;
  // Étape 2 — Identité
  date_naissance: string; sexe: string; nationalite: string;
  ville: string; adresse_pro: string;
  // Étape 3 — Professionnel
  specialite: string; titre: string;
  annees_experience: string; structure_nom: string; structure_type: string;
  departement: string; langues: string; biography: string;
  // Étape 4 — Justificatifs (confirmation UI uniquement)
  doc_diplome: boolean; doc_specialite: boolean;
  doc_ordre: boolean; doc_identite: boolean;
  // Étape 5 — Disponibilités
  jours: Record<string, boolean>;
  heure_debut: string; heure_fin: string;
  duree_consultation: string; max_patients_jour: string; quota_patients: string;
};

const JOURS_LIST = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

const INIT: F = {
  nom: '', prenom: '', email: '', telephone: '',
  mot_de_passe: '', confirm_mdp: '',
  date_naissance: '', sexe: '', nationalite: '', ville: '', adresse_pro: '',
  specialite: '', titre: '',
  annees_experience: '', structure_nom: '', structure_type: '',
  departement: '', langues: '', biography: '',
  doc_diplome: false, doc_specialite: false, doc_ordre: false, doc_identite: false,
  jours: Object.fromEntries(JOURS_LIST.map(j => [j, false])),
  heure_debut: '08:00', heure_fin: '17:00',
  duree_consultation: '30', max_patients_jour: '10', quota_patients: '50',
};

const STEPS = [
  { title: 'Compte',         desc: 'Identifiants de connexion' },
  { title: 'Identité',       desc: 'Informations personnelles' },
  { title: 'Professionnel',  desc: 'Qualifications et structure d\'exercice' },
  { title: 'Justificatifs',  desc: 'Documents requis pour la validation' },
  { title: 'Disponibilités', desc: 'Créneaux et capacité de consultation' },
];

/* ── Sous-composants ──────────────────────────────────────── */
const Sel = ({
  label, name, value, onChange, children, req = false,
}: {
  label: string; name: string; value: string; req?: boolean;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-semibold text-slate-700">
      {label}{req && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    <select
      name={name} value={value} onChange={onChange}
      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5
                 text-sm text-slate-800 focus:outline-none focus:ring-2
                 focus:ring-violet-500/40 focus:border-violet-500
                 hover:border-slate-400 transition-all"
    >
      {children}
    </select>
  </div>
);

const TA = ({
  label, name, value, onChange, placeholder, hint,
}: {
  label: string; name: string; value: string; placeholder?: string; hint?: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-semibold text-slate-700">{label}</label>
    <textarea
      name={name} value={value} onChange={onChange}
      placeholder={placeholder} rows={3}
      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5
                 text-sm text-slate-800 placeholder-slate-400 focus:outline-none
                 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500
                 hover:border-slate-400 transition-all resize-none"
    />
    {hint && <p className="text-xs text-slate-400">{hint}</p>}
  </div>
);

/* ── Page principale ──────────────────────────────────────── */
const RegisterCardiologuePage: React.FC = () => {
  const { register, loading, error, pending, pendingMessage } = useAuth();
  const toast = useToast();
  const [step, setStep]       = useState(0);
  const [form, setForm]       = useState<F>(INIT);
  const [stepErr, setStepErr] = useState<string | null>(null);

  const chg = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setForm(f => ({
      ...f,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
    setStepErr(null);
  };

  const toggleJour = (jour: string) => {
    setForm(f => ({ ...f, jours: { ...f.jours, [jour]: !f.jours[jour] } }));
    setStepErr(null);
  };

  const validate = (): string | null => {
    if (step === 0) {
      if (!form.nom.trim())    return 'Le nom est requis';
      if (!form.prenom.trim()) return 'Le prénom est requis';
      if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) return 'Adresse email invalide';
      if (!form.telephone.trim()) return 'Le numéro de téléphone est requis';
      if (form.mot_de_passe.length < 8)           return 'Mot de passe : 8 caractères minimum';
      if (!/[A-Z]/.test(form.mot_de_passe))        return 'Mot de passe : au moins une majuscule';
      if (!/[0-9]/.test(form.mot_de_passe))        return 'Mot de passe : au moins un chiffre';
      if (form.mot_de_passe !== form.confirm_mdp)  return 'Les mots de passe ne correspondent pas';
    }
    if (step === 1) {
      if (!form.date_naissance)     return 'La date de naissance est requise';
      if (!form.sexe)               return 'Le sexe est requis';
      if (!form.nationalite.trim()) return 'La nationalité est requise';
      if (!form.ville.trim())       return 'La ville de résidence est requise';
      if (!form.adresse_pro.trim()) return 'L\'adresse professionnelle est requise';
    }
    if (step === 2) {
      if (!form.specialite)              return 'La spécialité est requise';
      if (!form.titre)                   return 'Le titre est requis';
      if (!form.annees_experience)       return 'Les années d\'expérience sont requises';
      if (!form.structure_nom.trim())    return 'Le nom de la structure est requis';
      if (!form.structure_type)          return 'Le type de structure est requis';
      if (!form.departement.trim())      return 'Le département / service est requis';
      if (!form.langues.trim())          return 'Les langues parlées sont requises';
    }
    if (step === 3) {
      if (!form.doc_diplome)    return 'Veuillez confirmer la disponibilité de votre diplôme de médecine';
      if (!form.doc_specialite) return 'Veuillez confirmer votre diplôme de spécialité en cardiologie';
      if (!form.doc_ordre)      return 'Veuillez confirmer votre certificat de l\'Ordre des Médecins';
      if (!form.doc_identite)   return 'Veuillez confirmer la disponibilité de votre pièce d\'identité';
    }
    if (step === 4) {
      const joursActifs = JOURS_LIST.filter(j => form.jours[j]);
      if (joursActifs.length === 0)       return 'Sélectionnez au moins un jour de consultation';
      if (!form.heure_debut)              return 'L\'heure de début est requise';
      if (!form.heure_fin)                return 'L\'heure de fin est requise';
      if (form.heure_debut >= form.heure_fin) return 'L\'heure de fin doit être après l\'heure de début';
      if (!form.duree_consultation)       return 'La durée par consultation est requise';
      if (!form.max_patients_jour)        return 'Le nombre maximum de patients par jour est requis';
      if (!form.quota_patients)           return 'Le quota de patients en suivi est requis';
    }
    return null;
  };

  const next = () => {
    const err = validate();
    if (err) { setStepErr(err); return; }
    setStepErr(null);
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prev = () => {
    setStepErr(null);
    setStep(s => s - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    /* Entrée dans un champ déclenche quand même submit (spec HTML) même sans bouton submit :
       sans ce garde-fou, l’inscription pouvait partir depuis une étape intermédiaire. */
    if (step < STEPS.length - 1) {
      next();
      return;
    }
    const err = validate();
    if (err) { setStepErr(err); return; }
    const joursActifs = JOURS_LIST.filter(j => form.jours[j]).join(',');
    const r = await register({
      nom: form.nom, prenom: form.prenom, email: form.email,
      telephone: form.telephone, mot_de_passe: form.mot_de_passe,
      role: 'cardiologue',
      date_naissance: form.date_naissance || undefined,
      sexe:           form.sexe           || undefined,
      nationalite:    form.nationalite    || undefined,
      ville:          form.ville          || undefined,
      adresse:        form.adresse_pro    || undefined,
      specialite:     form.specialite,
      titre:          form.titre,
      annees_experience: form.annees_experience ? Number(form.annees_experience) : undefined,
      structure_nom:  form.structure_nom,
      structure_type: form.structure_type,
      departement:    form.departement,
      langues:        form.langues,
      biography:      form.biography      || undefined,
      jours_consultation: joursActifs,
      heure_debut:    form.heure_debut,
      heure_fin:      form.heure_fin,
      duree_consultation: form.duree_consultation ? Number(form.duree_consultation) : undefined,
      max_patients_jour:  form.max_patients_jour  ? Number(form.max_patients_jour)  : undefined,
      quota_patients:     form.quota_patients     ? Number(form.quota_patients)     : undefined,
    });
    if (r === 'ok') toast.success('Inscription réussie. Bienvenue sur HyperTrack.');
    else if (r === 'pending') toast.success('Dossier enregistré. Consultez vos e-mails pour la validation.');
  };

  /* ── Succès ──────────────────────────────────────────────── */
  if (pending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900
                      flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
            📋
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-3">Dossier soumis avec succès</h2>
          <p className="text-slate-500 text-sm leading-relaxed">{pendingMessage}</p>
          <div className="mt-5 bg-amber-50 rounded-xl p-4 text-sm text-amber-700">
            Vérifiez votre boîte email pour les prochaines étapes de validation.
          </div>
          <Link to="/login"
            className="mt-6 inline-block bg-violet-600 text-white px-6 py-2.5 rounded-xl
                       font-semibold text-sm hover:bg-violet-700 transition-colors">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900
                    flex items-start justify-center p-4 py-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-2xl">
        {/* En-tête */}
        <div className="text-center mb-6">
          <Link to="/register">
            <div className="inline-flex items-center justify-center w-12 h-12
                            bg-gradient-to-br from-violet-500 to-violet-700 rounded-2xl mb-3
                            shadow-lg shadow-violet-900/40">
              <span className="text-white text-xl font-black">H</span>
            </div>
          </Link>
          <h1 className="text-2xl font-extrabold text-white">Inscription cardiologue</h1>
          <p className="text-slate-400 text-sm mt-1">Soumettez votre dossier professionnel</p>
        </div>

        {/* Barre de progression */}
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 mb-4 border border-white/10">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => (
              <React.Fragment key={i}>
                <div className="flex flex-col items-center gap-1 min-w-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center
                                  text-xs font-bold transition-all flex-shrink-0 ${
                    i < step   ? 'bg-violet-500 text-white' :
                    i === step ? 'bg-violet-600 text-white ring-4 ring-violet-500/30' :
                                 'bg-white/10 text-slate-400'
                  }`}>
                    {i < step ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs font-medium hidden lg:block truncate ${
                    i === step ? 'text-violet-400' : 'text-slate-500'
                  }`}>{s.title}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 rounded transition-all ${
                    i < step ? 'bg-violet-500' : 'bg-white/10'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Carte */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-slate-900/40 p-8">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600 mb-1">
              Étape {step + 1} sur {STEPS.length}
            </p>
            <h2 className="text-xl font-bold text-slate-900">{STEPS[step].title}</h2>
            <p className="text-slate-500 text-sm">{STEPS[step].desc}</p>
          </div>

          {(stepErr || error) && (
            <div className="mb-4">
              <Alert type="error" message={stepErr || error!} onClose={() => setStepErr(null)} />
            </div>
          )}

          <form onSubmit={submit} noValidate>

            {/* ── Étape 1 : Compte ─────────────────────────── */}
            {step === 0 && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Nom de famille *" name="nom" placeholder="Doe"
                    value={form.nom} onChange={chg} />
                  <Input label="Prénom *" name="prenom" placeholder="John"
                    value={form.prenom} onChange={chg} />
                </div>
                <Input label="Adresse email professionnelle *" name="email" type="email"
                  placeholder="dr.john@hopital.cm"
                  hint="De préférence votre email institutionnel"
                  value={form.email} onChange={chg} />
                <Input label="Numéro de téléphone *" name="telephone" type="tel"
                  placeholder="+237 6XX XXX XXX"
                  value={form.telephone} onChange={chg} />
                <Input label="Mot de passe *" name="mot_de_passe" type="password"
                  placeholder="Minimum 8 caractères"
                  hint="Au moins 8 caractères, une majuscule et un chiffre"
                  value={form.mot_de_passe} onChange={chg} />
                <Input label="Confirmation du mot de passe *" name="confirm_mdp" type="password"
                  placeholder="Répétez le mot de passe"
                  value={form.confirm_mdp} onChange={chg} />
              </div>
            )}

            {/* ── Étape 2 : Identité ───────────────────────── */}
            {step === 1 && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Date de naissance *" name="date_naissance" type="date"
                    value={form.date_naissance} onChange={chg} />
                  <Sel label="Sexe *" name="sexe" value={form.sexe} onChange={chg} req>
                    <option value="">— Choisir —</option>
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                  </Sel>
                </div>
                <Input label="Nationalité *" name="nationalite" placeholder="Camerounaise"
                  value={form.nationalite} onChange={chg} />
                <Input label="Ville de résidence *" name="ville" placeholder="Yaoundé"
                  value={form.ville} onChange={chg} />
                <Input label="Adresse professionnelle *" name="adresse_pro"
                  placeholder="Av. de l'Indépendance, Yaoundé"
                  hint="Adresse de votre structure d'exercice"
                  value={form.adresse_pro} onChange={chg} />
              </div>
            )}

            {/* ── Étape 3 : Professionnel ──────────────────── */}
            {step === 2 && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Sel label="Spécialité *" name="specialite" value={form.specialite}
                    onChange={chg} req>
                    <option value="">— Choisir —</option>
                    <option value="Cardiologie générale">Cardiologie générale</option>
                    <option value="Cardiologie interventionnelle">Cardiologie interventionnelle</option>
                    <option value="Électrophysiologie">Électrophysiologie</option>
                    <option value="Insuffisance cardiaque">Insuffisance cardiaque</option>
                  </Sel>
                  <Sel label="Titre / Grade *" name="titre" value={form.titre}
                    onChange={chg} req>
                    <option value="">— Choisir —</option>
                    <option value="Docteur en médecine">Docteur en médecine</option>
                    <option value="Spécialiste">Spécialiste</option>
                    <option value="Chef de service">Chef de service</option>
                    <option value="Professeur">Professeur</option>
                  </Sel>
                </div>
                <Input label="Années d'expérience *" name="annees_experience" type="number"
                  placeholder="10" min={0} max={60}
                  value={form.annees_experience} onChange={chg} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Nom de la structure *" name="structure_nom"
                    placeholder="Hôpital Central de Yaoundé"
                    value={form.structure_nom} onChange={chg} />
                  <Sel label="Type de structure *" name="structure_type"
                    value={form.structure_type} onChange={chg} req>
                    <option value="">— Choisir —</option>
                    <option value="Hôpital public">Hôpital public</option>
                    <option value="Clinique privée">Clinique privée</option>
                    <option value="Cabinet libéral">Cabinet libéral</option>
                    <option value="Centre de santé">Centre de santé</option>
                  </Sel>
                </div>
                <Input label="Département / Service *" name="departement"
                  placeholder="Service de cardiologie"
                  value={form.departement} onChange={chg} />
                <Input label="Langues parlées en consultation *" name="langues"
                  placeholder="Français, Anglais"
                  hint="Séparées par des virgules"
                  value={form.langues} onChange={chg} />
                <TA label="Biographie professionnelle" name="biography"
                  value={form.biography} onChange={chg}
                  placeholder="Brève présentation visible par vos patients..."
                  hint="Optionnel — affiché sur votre profil public" />
              </div>
            )}

            {/* ── Étape 4 : Justificatifs ──────────────────── */}
            {step === 3 && (
              <div className="flex flex-col gap-5">
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
                  <p className="font-semibold mb-1">Documents requis pour la validation</p>
                  <p>Confirmez que vous disposez des documents ci-dessous. L'administrateur vous contactera pour les vérifier lors de l'entretien de validation.</p>
                </div>

                {[
                  { key: 'doc_diplome',    label: 'Diplôme de médecine' },
                  { key: 'doc_specialite', label: 'Diplôme de spécialité en cardiologie' },
                  { key: 'doc_ordre',      label: 'Certificat d\'inscription à l\'Ordre des Médecins (en cours de validité)' },
                  { key: 'doc_identite',   label: 'Pièce d\'identité nationale, passeport ou permis de conduire' },
                ].map(({ key, label }) => (
                  <label key={key}
                    className="flex items-start gap-3 cursor-pointer bg-slate-50 rounded-xl p-4
                               border border-slate-200 hover:border-violet-300 transition-colors">
                    <input
                      type="checkbox" name={key}
                      checked={form[key as keyof F] as boolean}
                      onChange={chg}
                      className="mt-0.5 w-4 h-4 rounded border-slate-300 text-violet-600
                                 focus:ring-violet-500 cursor-pointer flex-shrink-0"
                    />
                    <div>
                      <span className="text-sm font-medium text-slate-700">{label}</span>
                      <span className="ml-2 text-xs text-red-500 font-semibold">obligatoire</span>
                    </div>
                  </label>
                ))}

                <div className="border-t border-slate-200 pt-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Document optionnel
                  </p>
                  <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-3
                                  border border-dashed border-slate-300">
                    <div className="w-4 h-4 rounded border-2 border-slate-300 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-500">
                      Attestation de travail de la structure d'exercice
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ── Étape 5 : Disponibilités ─────────────────── */}
            {step === 4 && (
              <div className="flex flex-col gap-5">
                {/* Jours */}
                <div>
                  <label className="text-sm font-semibold text-slate-700 block mb-2">
                    Jours de consultation <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {JOURS_LIST.map(jour => (
                      <button key={jour} type="button" onClick={() => toggleJour(jour)}
                        className={`px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
                          form.jours[jour]
                            ? 'bg-violet-600 text-white border-violet-600'
                            : 'bg-white text-slate-600 border-slate-300 hover:border-violet-400'
                        }`}>
                        {jour.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Heure de début *" name="heure_debut" type="time"
                    value={form.heure_debut} onChange={chg} />
                  <Input label="Heure de fin *" name="heure_fin" type="time"
                    value={form.heure_fin} onChange={chg} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Sel label="Durée par consultation *" name="duree_consultation"
                    value={form.duree_consultation} onChange={chg} req>
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes</option>
                  </Sel>
                  <Input label="Patients max. par jour *" name="max_patients_jour"
                    type="number" placeholder="10" min={1} max={100}
                    value={form.max_patients_jour} onChange={chg} />
                </div>

                <Input label="Quota patients en suivi simultané *" name="quota_patients"
                  type="number" placeholder="50" min={1}
                  hint="Quand ce quota est atteint, votre statut passe automatiquement à « complet »"
                  value={form.quota_patients} onChange={chg} />

                {/* Récapitulatif */}
                <div className="border border-slate-200 rounded-2xl p-5 mt-2">
                  <h3 className="text-sm font-bold text-slate-700 mb-3">Récapitulatif du dossier</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Rôle</span>
                      <span className="font-medium text-violet-600">Cardiologue</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Nom</span>
                      <span className="font-medium">{form.prenom} {form.nom}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Spécialité</span>
                      <span className="font-medium">{form.specialite || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Structure</span>
                      <span className="font-medium">{form.structure_nom || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Activation</span>
                      <span className="font-medium text-amber-600">Après validation admin</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Navigation ───────────────────────────────── */}
            <div className="flex gap-3 mt-8">
              {step > 0 && (
                <Button type="button" variant="outline" onClick={prev} size="lg">
                  ← Précédent
                </Button>
              )}
              {step < STEPS.length - 1 ? (
                <Button type="button" fullWidth size="lg" onClick={next}
                  className="bg-violet-600 hover:bg-violet-700 text-white">
                  Suivant →
                </Button>
              ) : (
                <Button type="submit" fullWidth size="lg" loading={loading}
                  className="bg-violet-600 hover:bg-violet-700 text-white">
                  Soumettre mon dossier
                </Button>
              )}
            </div>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-violet-600 font-semibold hover:underline">Se connecter</Link>
            {' '}·{' '}
            <Link to="/register" className="text-slate-400 hover:text-slate-600 text-xs">Changer de profil</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterCardiologuePage;
