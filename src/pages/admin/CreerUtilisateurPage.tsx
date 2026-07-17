import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi }    from '../../api/admin.api';
import Input   from '../../components/ui/Input';
import Button  from '../../components/ui/Button';
import Alert   from '../../components/ui/Alert';
import { useToast } from '../../contexts/ToastContext';

const ROLES = [
  { value: 'patient',       label: 'Patient' },
  { value: 'cardiologue',   label: 'Cardiologue' },
  { value: 'administrateur',label: 'Administrateur' },
];

const CreerUtilisateurPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '',
    mot_de_passe: '', telephone: '',
    date_naissance: '', sexe: '', role: 'patient',
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await adminApi.creerUtilisateur(form);
      toast.success('Compte utilisateur créé avec succès.');
      setSuccess(true);
      setTimeout(() => navigate('/admin/utilisateurs'), 1500);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? 'Erreur lors de la création';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">
        Créer un compte utilisateur
      </h1>

      {success && (
        <Alert type="success" message="Compte créé avec succès ! Redirection..." />
      )}
      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl border border-gray-100
                        shadow-sm p-6 space-y-4">

          {/* Identité */}
          <h2 className="text-lg font-semibold text-gray-800">
            👤 Identité
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nom *" name="nom"
              value={form.nom} onChange={handleChange} required />
            <Input label="Prénom *" name="prenom"
              value={form.prenom} onChange={handleChange} required />
          </div>
          <Input label="Email *" name="email" type="email"
            value={form.email} onChange={handleChange} required />
          <Input label="Mot de passe *" name="mot_de_passe" type="password"
            placeholder="8 caractères minimum"
            value={form.mot_de_passe} onChange={handleChange} required />
          <Input label="Téléphone" name="telephone" type="tel"
            value={form.telephone} onChange={handleChange} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Date de naissance" name="date_naissance" type="date"
              value={form.date_naissance} onChange={handleChange} />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Sexe</label>
              <select name="sexe" value={form.sexe} onChange={handleChange}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">—</option>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
          </div>

          {/* Rôle */}
          <div className="flex flex-col gap-1 pt-2 border-t border-gray-100">
            <label className="text-sm font-medium text-gray-700">
              Rôle *
            </label>
            <select name="role" value={form.role} onChange={handleChange}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500">
              {ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-3">
            <Button type="button" variant="secondary"
                    onClick={() => navigate('/admin/utilisateurs')}>
              Annuler
            </Button>
            <Button type="submit" fullWidth loading={loading}>
              Créer le compte
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreerUtilisateurPage;