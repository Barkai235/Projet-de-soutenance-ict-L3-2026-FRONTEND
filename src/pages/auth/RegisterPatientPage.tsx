import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';

/* ── Types ────────────────────────────────────────────────── */
type F = {
  nom: string; prenom: string; email: string; telephone: string;
  mot_de_passe: string; confirm_mdp: string;
  date_naissance: string; sexe: string; nationalite: string;
  ville: string; quartier: string; situation_maritale: string;
  adresse: string;
  groupe_sanguin: string; taille_cm: string; poids_kg: string;
  antecedents_medicaux: string;
  antecedents_familiaux: string;
  traitements_cours: string;
  allergies: string;
  activite_physique: string; tabac: string; alcool: string;
  contact_urgence_nom: string;
  contact_urgence_lien: string;
  contact_urgence_tel: string;
};

const INIT: F = {
  nom: '', prenom: '', email: '', telephone: '',
  mot_de_passe: '', confirm_mdp: '',
  date_naissance: '', sexe: '', nationalite: '', ville: '',
  quartier: '', situation_maritale: '', adresse: '',
  groupe_sanguin: '', taille_cm: '', poids_kg: '',
  antecedents_medicaux: '',
  antecedents_familiaux: '', traitements_cours: '', allergies: '',
  activite_physique: '', tabac: '', alcool: '',
  contact_urgence_nom: '', contact_urgence_lien: '', contact_urgence_tel: '',
};

const STEPS = [
  { title: 'Compte',   desc: 'Identifiants de connexion et sécurité' },
  { title: 'Identité', desc: 'Informations personnelles' },
  { title: 'Médical',  desc: 'Dossier médical initial — tous les champs sont optionnels' },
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
                 focus:ring-blue-500/40 focus:border-blue-500 hover:border-slate-400 transition-all"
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
                 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500
                 hover:border-slate-400 transition-all resize-none"
    />
    {hint && <p className="text-xs text-slate-400">{hint}</p>}
  </div>
);

/* ── Page principale ──────────────────────────────────────── */
const RegisterPatientPage: React.FC = () => {
  const { register, loading, error, pending, pendingMessage } = useAuth();
  const toast = useToast();
  const [step, setStep]       = useState(0);
  const [form, setForm]       = useState<F>(INIT);
  const [stepErr, setStepErr] = useState<string | null>(null);
  const formCardRef = useRef<HTMLDivElement>(null);

  const chg = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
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
    }
    return null;
  };

  const scrollStepIntoView = () => {
    requestAnimationFrame(() => {
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const next = () => {
    const err = validate();
    if (err) { setStepErr(err); return; }
    setStepErr(null);
    setStep(s => s + 1);
    scrollStepIntoView();
  };

  const prev = () => {
    setStepErr(null);
    setStep(s => s - 1);
    scrollStepIntoView();
  };

  const confirmRegister = async () => {
    if (step !== STEPS.length - 1) return;
    const r = await register({
      nom: form.nom, prenom: form.prenom, email: form.email,
      telephone: form.telephone, mot_de_passe: form.mot_de_passe,
      role: 'patient',
      date_naissance:     form.date_naissance     || undefined,
      sexe:               form.sexe               || undefined,
      nationalite:        form.nationalite         || undefined,
      ville:              form.ville               || undefined,
      quartier:           form.quartier            || undefined,
      situation_maritale: form.situation_maritale  || undefined,
      adresse:            form.adresse.trim()      || undefined,
      groupe_sanguin:     form.groupe_sanguin      || undefined,
      taille_cm:          form.taille_cm  ? Number(form.taille_cm)  : undefined,
      poids_kg:           form.poids_kg   ? Number(form.poids_kg)   : undefined,
      antecedents_medicaux: form.antecedents_medicaux || undefined,
      antecedents_familiaux: form.antecedents_familiaux.trim() || undefined,
      traitements_cours:  form.traitements_cours.trim() || undefined,
      allergies:          form.allergies.trim()    || undefined,
      activite_physique:  form.activite_physique   || undefined,
      tabac:              form.tabac               || undefined,
      alcool:             form.alcool              || undefined,
      contact_urgence_nom:  form.contact_urgence_nom.trim()  || undefined,
      contact_urgence_lien: form.contact_urgence_lien.trim() || undefined,
      contact_urgence_tel:  form.contact_urgence_tel.trim()  || undefined,
    });
    if (r === 'ok') toast.success('Inscription réussie. Bienvenue sur HyperTrack.');
    else if (r === 'pending') toast.success('Compte créé. Consultez vos e-mails pour la suite.');
  };

  /** Pas de <form> HTML : la soumission implicite (Entrée) ne peut plus créer le compte par accident. */
  const onFieldsKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter') return;
    if (e.target instanceof HTMLTextAreaElement) return;
    if (e.target instanceof HTMLButtonElement) return;
    if (step < STEPS.length - 1) {
      e.preventDefault();
      next();
      return;
    }
    e.preventDefault();
    void confirmRegister();
  };

  if (pending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900
                      flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">✓</div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Compte créé !</h2>
          <p className="text-slate-500 text-sm">{pendingMessage}</p>
          <Link to="/login" className="mt-6 inline-block text-blue-600 font-semibold hover:underline text-sm">
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900
                    flex items-start justify-center p-4 py-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-2xl">
        {/* En-tête */}
        <div className="text-center mb-6">
          <Link to="/register">
            <div className="inline-flex items-center justify-center w-12 h-12
                            bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl mb-3
                            shadow-lg shadow-blue-900/40">
              <span className="text-white text-xl font-black">H</span>
            </div>
          </Link>
          <h1 className="text-2xl font-extrabold text-white">Inscription patient</h1>
          <p className="text-slate-400 text-sm mt-1">Créez votre dossier HyperTrack</p>
        </div>

        {/* Barre de progression */}
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 mb-4 border border-white/10">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => (
              <React.Fragment key={i}>
                <div className="flex flex-col items-center gap-1 min-w-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center
                                  text-xs font-bold transition-all flex-shrink-0 ${
                    i < step   ? 'bg-blue-500 text-white' :
                    i === step ? 'bg-blue-600 text-white ring-4 ring-blue-500/30' :
                                 'bg-white/10 text-slate-400'
                  }`}>
                    {i < step ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block truncate ${
                    i === step ? 'text-blue-400' : 'text-slate-500'
                  }`}>{s.title}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 rounded transition-all ${
                    i < step ? 'bg-blue-500' : 'bg-white/10'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Carte */}
        <div
          ref={formCardRef}
          className="bg-white rounded-3xl shadow-2xl shadow-slate-900/40 p-8 scroll-mt-4"
        >
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">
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

          <div onKeyDown={onFieldsKeyDown}>

            {/* ── Étape 1 : Compte ─────────────────────────── */}
            {step === 0 && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Nom de famille *" name="nom" placeholder="Doe"
                    value={form.nom} onChange={chg} />
                  <Input label="Prénom *" name="prenom" placeholder="John"
                    value={form.prenom} onChange={chg} />
                </div>
                <Input label="Adresse email *" name="email" type="email"
                  placeholder="john@exemple.com"
                  hint="Utilisée pour la connexion et les notifications"
                  value={form.email} onChange={chg} />
                <Input label="Numéro de téléphone *" name="telephone" type="tel"
                  placeholder="+237 6XX XXX XXX"
                  hint="Format camerounais +237"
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
                <Input label="Quartier" name="quartier" placeholder="Bastos"
                  value={form.quartier} onChange={chg} />
                <Sel label="Situation maritale" name="situation_maritale"
                  value={form.situation_maritale} onChange={chg}>
                  <option value="">— Choisir —</option>
                  <option value="celibataire">Célibataire</option>
                  <option value="marie">Marié(e)</option>
                  <option value="divorce">Divorcé(e)</option>
                  <option value="veuf">Veuf / Veuve</option>
                </Sel>
              </div>
            )}

            {/* ── Étape 3 : Médical ────────────────────────── */}
            {step === 2 && (
              <div className="flex flex-col gap-4">
                <div className="bg-blue-50 rounded-xl px-4 py-3 text-sm text-blue-700">
                  Tous les champs ci-dessous sont optionnels — vous pourrez les compléter plus tard depuis votre profil.
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Sel label="Groupe sanguin" name="groupe_sanguin"
                    value={form.groupe_sanguin} onChange={chg}>
                    <option value="">— Inconnu —</option>
                    <option value="A+">A+</option><option value="A-">A-</option>
                    <option value="B+">B+</option><option value="B-">B-</option>
                    <option value="AB+">AB+</option><option value="AB-">AB-</option>
                    <option value="O+">O+</option><option value="O-">O-</option>
                  </Sel>
                  <Input label="Taille (cm)" name="taille_cm" type="number"
                    placeholder="170" min={50} max={250}
                    value={form.taille_cm} onChange={chg} />
                  <Input label="Poids (kg)" name="poids_kg" type="number"
                    placeholder="70" min={10} max={500}
                    hint="IMC calculé automatiquement"
                    value={form.poids_kg} onChange={chg} />
                </div>
                <TA label="Antécédents médicaux personnels" name="antecedents_medicaux"
                  value={form.antecedents_medicaux} onChange={chg}
                  placeholder="Maladies chroniques, chirurgies, hospitalisations passées..."
                  hint="Maladies chroniques, chirurgies, hospitalisations passées" />
                <TA label="Antécédents familiaux (optionnel)" name="antecedents_familiaux"
                  value={form.antecedents_familiaux} onChange={chg}
                  placeholder="HTA, diabète, maladies cardiovasculaires en famille…" />
                <TA label="Traitements en cours (optionnel)" name="traitements_cours"
                  value={form.traitements_cours} onChange={chg}
                  placeholder="Médicaments pris régulièrement…" />
                <TA label="Allergies connues (optionnel)" name="allergies"
                  value={form.allergies} onChange={chg}
                  placeholder="Médicaments, aliments, latex…" />
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Personne à prévenir en urgence (optionnel)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input label="Nom" name="contact_urgence_nom" placeholder="Nom du contact"
                    value={form.contact_urgence_nom} onChange={chg} />
                  <Input label="Lien" name="contact_urgence_lien" placeholder="Conjoint, parent…"
                    value={form.contact_urgence_lien} onChange={chg} />
                  <Input label="Téléphone" name="contact_urgence_tel" type="tel"
                    placeholder="+237…" value={form.contact_urgence_tel} onChange={chg} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Sel label="Activité physique" name="activite_physique"
                    value={form.activite_physique} onChange={chg}>
                    <option value="">— Choisir —</option>
                    <option value="sedentaire">Sédentaire</option>
                    <option value="leger">Légèrement actif</option>
                    <option value="modere">Modérément actif</option>
                    <option value="tres_actif">Très actif</option>
                  </Sel>
                  <Sel label="Tabac" name="tabac" value={form.tabac} onChange={chg}>
                    <option value="">— Choisir —</option>
                    <option value="non_fumeur">Non-fumeur</option>
                    <option value="ancien_fumeur">Ancien fumeur</option>
                    <option value="fumeur">Fumeur actif</option>
                  </Sel>
                  <Sel label="Alcool" name="alcool" value={form.alcool} onChange={chg}>
                    <option value="">— Choisir —</option>
                    <option value="jamais">Jamais</option>
                    <option value="occasionnel">Occasionnel</option>
                    <option value="regulier">Régulier</option>
                  </Sel>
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
                <Button type="button" fullWidth size="lg" onClick={next}>
                  Suivant →
                </Button>
              ) : (
                <Button
                  type="button"
                  fullWidth
                  size="lg"
                  loading={loading}
                  onClick={() => void confirmRegister()}
                >
                  Créer mon compte patient
                </Button>
              )}
            </div>
          </div>

          <p className="text-center text-sm text-slate-500 mt-6">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-blue-600 font-semibold hover:underline">Se connecter</Link>
            {' '}·{' '}
            <Link to="/register" className="text-slate-400 hover:text-slate-600 text-xs">Changer de profil</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPatientPage;
