import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getProfilBasePath } from '../../utils/profilRoutes.utils';
import { profilApi }   from '../../api/profil.api';
import Input   from '../../components/ui/Input';
import Button  from '../../components/ui/Button';
import Alert   from '../../components/ui/Alert';
import { useToast } from '../../contexts/ToastContext';
import { useAuthStore } from '../../store/auth.store';

const ChangerMotDePassePage: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const profilBase = getProfilBasePath(pathname);
  const toast = useToast();
  const isPatient = useAuthStore(s => s.user?.role) === 'patient';
  const [form, setForm] = useState({
    ancien:   '',
    nouveau:  '',
    confirm:  '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.nouveau !== form.confirm) {
      setError('Les nouveaux mots de passe ne correspondent pas.');
      return;
    }
    if (form.nouveau.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await profilApi.changerMotDePasse(form.ancien, form.nouveau);
      toast.success('Mot de passe modifié avec succès.');
      setSuccess(true);
      setForm({ ancien: '', nouveau: '', confirm: '' });
      setTimeout(() => navigate(profilBase), 2000);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? 'Erreur lors du changement';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={isPatient ? 'w-full space-y-6' : 'max-w-lg mx-auto p-6'}>
      <h1 className={`text-2xl font-bold text-slate-900 ${isPatient ? '' : 'mb-6'}`}>
        Changer le mot de passe
      </h1>

      {success && (
        <Alert type="success"
          message="Mot de passe modifié avec succès ! Redirection..." />
      )}
      {error && <Alert type="error" message={error} />}

      <div className="bg-white rounded-2xl border border-gray-100
                      shadow-sm p-6 mt-4">

        {/* Règles */}
        <div className={`rounded-xl p-4 mb-6 border ${
          isPatient
            ? 'bg-emerald-50 border-emerald-100'
            : 'bg-blue-50 border-blue-100'
        }`}>
          <p className={`text-sm font-semibold mb-2 ${
            isPatient ? 'text-emerald-900' : 'text-blue-800'
          }`}>
            🔐 Règles de sécurité
          </p>
          <ul className={`text-xs space-y-1 list-disc pl-4 ${
            isPatient ? 'text-emerald-800' : 'text-blue-700'
          }`}>
            <li>Minimum 8 caractères</li>
            <li>Mélanger majuscules, minuscules et chiffres</li>
            <li>Éviter les mots de passe évidents</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Mot de passe actuel"
            name="ancien"
            type="password"
            placeholder="••••••••"
            value={form.ancien}
            onChange={handleChange}
            required
          />
          <Input
            label="Nouveau mot de passe"
            name="nouveau"
            type="password"
            placeholder="••••••••"
            value={form.nouveau}
            onChange={handleChange}
            required
          />
          <Input
            label="Confirmer le nouveau mot de passe"
            name="confirm"
            type="password"
            placeholder="••••••••"
            value={form.confirm}
            onChange={handleChange}
            required
          />

          {/* Indicateur force */}
          {form.nouveau && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">Force du mot de passe</span>
                <span className={
                  form.nouveau.length >= 12 ? 'text-green-600 font-bold' :
                  form.nouveau.length >= 8  ? 'text-yellow-600 font-bold' :
                  'text-red-500 font-bold'
                }>
                  {form.nouveau.length >= 12 ? 'Fort' :
                   form.nouveau.length >= 8  ? 'Moyen' : 'Faible'}
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all
                    ${form.nouveau.length >= 12 ? 'bg-green-500 w-full' :
                      form.nouveau.length >= 8  ? 'bg-yellow-500 w-2/3' :
                      'bg-red-500 w-1/3'}`}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary"
                    onClick={() => navigate(profilBase)}>
              Annuler
            </Button>
            <Button type="submit" fullWidth loading={loading}>
              Changer le mot de passe
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangerMotDePassePage;