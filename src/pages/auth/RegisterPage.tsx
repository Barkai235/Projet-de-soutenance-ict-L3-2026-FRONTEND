import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';

const ROLES = [
  { value: 'patient',     label: 'Patient' },
  { value: 'cardiologue', label: 'Cardiologue' },
];

const RegisterPage: React.FC = () => {
  const { register, loading, error } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', mot_de_passe: '',
    telephone: '', date_naissance: '', sexe: '', role: 'patient',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await register(form);
    if (r === 'ok') toast.success('Inscription réussie.');
    else if (r === 'pending') toast.success('Compte créé. Consultez vos e-mails.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-3">
            <span className="text-white text-xl font-bold">H</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Créer un compte</h1>
          <p className="text-gray-500 text-sm mt-1">Rejoignez la plateforme HyperTrack</p>
        </div>

        {error && <Alert type="error" message={error} />}

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Nom" name="nom" placeholder="Doe" value={form.nom} onChange={handleChange} required />
            <Input label="Prénom" name="prenom" placeholder="John" value={form.prenom} onChange={handleChange} required />
          </div>

          <Input label="Email" name="email" type="email" placeholder="john@email.com" value={form.email} onChange={handleChange} required />
          <Input label="Mot de passe" name="mot_de_passe" type="password" placeholder="8 caractères min." value={form.mot_de_passe} onChange={handleChange} required />
          <Input label="Téléphone" name="telephone" type="tel" placeholder="+237 6XX XXX XXX" value={form.telephone} onChange={handleChange} />

          <div className="grid grid-cols-2 gap-3">
            <Input label="Date de naissance" name="date_naissance" type="date" value={form.date_naissance} onChange={handleChange} />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Sexe</label>
              <select name="sexe" value={form.sexe} onChange={handleChange}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">— Choisir —</option>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Rôle</label>
            <select name="role" value={form.role} onChange={handleChange}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>

          <Button type="submit" fullWidth loading={loading} className="mt-2">
            Créer mon compte
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Déjà un compte ?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;