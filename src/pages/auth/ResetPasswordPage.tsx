import React, { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import Input  from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert  from '../../components/ui/Alert';
import { extractResetTokenFromInput } from '../../utils/resetPasswordLink.utils';
import { useToast } from '../../contexts/ToastContext';

const ResetPasswordPage: React.FC = () => {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const queryToken = searchParams.get('token') || '';
  const [lienColle, setLienColle] = useState('');

  const token = useMemo(
    () => queryToken || extractResetTokenFromInput(lienColle) || '',
    [queryToken, lienColle]
  );

  const [form,    setForm]    = useState({ mot_de_passe: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Collez le lien reçu par e-mail (ou ouvrez le lien depuis votre boîte mail).');
      return;
    }
    if (form.mot_de_passe !== form.confirm) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (form.mot_de_passe.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await authApi.resetPassword(token, form.mot_de_passe);
      toast.success('Mot de passe réinitialisé. Vous pouvez vous connecter.');
      setSuccess(true);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(
        ax.response?.data?.message ??
          'Token invalide ou expiré. Demandez un nouveau lien depuis « Mot de passe oublié ».'
      );
    } finally {
      setLoading(false);
    }
  };

  // Succès
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100
                      flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="inline-flex items-center justify-center w-16 h-16
                          bg-green-100 rounded-full mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Mot de passe mis à jour !
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Votre mot de passe a été réinitialisé avec succès.
            Vous pouvez maintenant vous connecter.
          </p>
          <Link to="/login">
            <Button fullWidth>Se connecter</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100
                    flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14
                          bg-blue-600 rounded-2xl mb-3">
            <span className="text-white text-xl font-bold">H</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Nouveau mot de passe
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            Choisissez un mot de passe sécurisé (8 caractères minimum).
          </p>
        </div>

        {error && <Alert type="error" message={error} />}

        {queryToken && (
          <p className="text-center text-sm text-slate-600 mb-2">
            <a
              href={`hypertrack://reset-password?token=${encodeURIComponent(queryToken)}`}
              className="text-violet-600 font-semibold underline"
            >
              Ouvrir dans l’application HyperTrack
            </a>
            <span className="block text-xs text-slate-400 mt-1">
              Si l’app est installée sur ce téléphone, ce lien évite le navigateur.
            </span>
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {!queryToken && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lien reçu par e-mail
              </label>
              <textarea
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-800
                           placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[72px]"
                placeholder="Collez ici le lien complet (https://…/reset-password?token=…)"
                value={lienColle}
                onChange={(e) => setLienColle(e.target.value)}
              />
              <p className="text-xs text-gray-400 mt-1">
                Ou ouvrez directement le lien depuis le message reçu.
              </p>
            </div>
          )}
          <Input
            label="Nouveau mot de passe"
            name="mot_de_passe"
            type="password"
            placeholder="••••••••"
            value={form.mot_de_passe}
            onChange={(e) => setForm({ ...form, mot_de_passe: e.target.value })}
            required
          />
          <Input
            label="Confirmer le mot de passe"
            name="confirm"
            type="password"
            placeholder="••••••••"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            required
          />
          <Button type="submit" fullWidth loading={loading}>
            Réinitialiser le mot de passe
          </Button>
        </form>

        <div className="text-center mt-6">
          <Link to="/login" className="text-sm text-blue-600 hover:underline">
            ← Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;