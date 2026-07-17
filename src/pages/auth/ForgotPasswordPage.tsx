import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';

const ForgotPasswordPage: React.FC = () => {
  const [email,    setEmail]   = useState('');
  const [loading,  setLoading] = useState(false);
  const [message,  setMessage] = useState<string | null>(null);
  const [error,    setError]   = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await authApi.forgotPassword(em);
      const payload = res.data as { data?: { message?: string }; message?: string };
      const msg =
        payload.data?.message ??
        payload.message ??
        'Si cet e-mail est enregistré, vous recevrez les instructions.';
      setMessage(msg);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message ?? 'Impossible d’envoyer l’e-mail. Réessayez plus tard.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Mot de passe oublié</h1>
          <p className="text-gray-500 text-sm mt-2">
            Entrez votre email pour recevoir les instructions de réinitialisation.
          </p>
        </div>

        {message && <Alert type="success" message={message} />}
        {error   && <Alert type="error"   message={error}   />}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            placeholder="votre@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" fullWidth loading={loading}>
            Envoyer les instructions
          </Button>
        </form>

        <div className="text-center mt-6 space-y-2">
          <p>
            <Link to="/reset-password" className="text-sm text-violet-600 hover:underline font-semibold">
              J’ai déjà reçu un lien → définir un nouveau mot de passe
            </Link>
          </p>
          <Link to="/login" className="text-sm text-blue-600 hover:underline block">
            ← Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;