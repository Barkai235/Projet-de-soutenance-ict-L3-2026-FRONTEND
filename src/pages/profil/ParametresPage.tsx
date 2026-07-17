import React, { useEffect, useState } from 'react';
import { useNavigate }    from 'react-router-dom';
import { profilApi }      from '../../api/profil.api';
import { useAuthStore }   from '../../store/auth.store';
import type { Parametres }     from '../../types/profil.types';
import ParametreItem      from '../../components/profil/ParametreItem';
import Button             from '../../components/ui/Button';
import Alert              from '../../components/ui/Alert';
import { applyTheme }     from '../../utils/theme';
import type { Theme }          from '../../utils/theme';
import { useLang }        from '../../contexts/LangContext';
import type { Lang }           from '../../contexts/LangContext';
import { useToast }       from '../../contexts/ToastContext';

const VERSION = '1.0.0';

const Toggle: React.FC<{
  checked: boolean;
  onChange: (v: boolean) => void;
  accent?: 'blue' | 'emerald';
}> = ({ checked, onChange, accent = 'blue' }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 items-center rounded-full
      transition-colors focus:outline-none
      ${checked ? (accent === 'emerald' ? 'bg-emerald-600' : 'bg-blue-600') : 'bg-gray-300'}`}
  >
    <span className={`inline-block h-4 w-4 transform rounded-full
      bg-white shadow transition-transform
      ${checked ? 'translate-x-6' : 'translate-x-1'}`}/>
  </button>
);

const ParametresPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { lang, setLang, t } = useLang();
  const role = useAuthStore(s => s.user?.role);
  const isPatient = role === 'patient';
  const ringFocus = isPatient ? 'focus:ring-emerald-500' : 'focus:ring-blue-500';
  const logout = useAuthStore(s => s.logout);
  const [params,  setParams]  = useState<Parametres | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [confirmDesactiver, setConfirmDesactiver] = useState(false);
  const [desactiverLoad, setDesactiverLoad] = useState(false);

  useEffect(() => {
    profilApi.getProfil().then(res => {
      const p = res.data.data;
      setParams({
        langue:        p.langue        ?? 'fr',
        theme:         p.theme         ?? 'systeme',
        notif_push:    Boolean(p.notif_push),
        notif_email:   Boolean(p.notif_email),
        notif_sms:     Boolean(p.notif_sms),
        rappel_mesure: Boolean(p.rappel_mesure),
        heure_rappel:  p.heure_rappel  ?? '08:00',
      });
    }).finally(() => setLoading(false));
  }, []);

  const update = (key: keyof Parametres, val: unknown) =>
    setParams(prev => prev ? { ...prev, [key]: val } : prev);

  const handleSave = async () => {
    if (!params) return;
    setSaving(true);
    setError(null);
    try {
      await profilApi.updateParametres(params);

      // Appliquer le thème immédiatement
      applyTheme(params.theme as Theme);

      // Appliquer la langue immédiatement
      setLang(params.langue as Lang);

      toast.success(t('saved'));
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError(t('save_error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDesactiverCompte = async () => {
    setDesactiverLoad(true);
    setError(null);
    try {
      await profilApi.desactiverCompte();
      toast.success(
        lang === 'en' ? 'Account deactivated' : 'Compte désactivé'
      );
      logout();
      navigate('/', { replace: true });
    } catch {
      setError(
        lang === 'en'
          ? 'Could not deactivate account'
          : 'Impossible de désactiver le compte'
      );
    } finally {
      setDesactiverLoad(false);
      setConfirmDesactiver(false);
    }
  };

  if (loading || !params) return (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className={`animate-spin w-8 h-8 border-4 border-t-transparent rounded-full ${
        isPatient ? 'border-emerald-600' : 'border-blue-600'
      }`}/>
    </div>
  );

  return (
    <div className={isPatient ? 'w-full space-y-5' : 'max-w-2xl mx-auto p-6 space-y-5'}>
      <h1 className="text-2xl font-bold text-gray-900">⚙️ {t('settings')}</h1>

      {success && <Alert type="success" message={t('saved')} />}
      {error   && <Alert type="error"   message={error} />}

      {/* Apparence */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-base font-semibold text-gray-800 mb-2">
          🎨 {t('appearance')}
        </h2>

        <ParametreItem icone="🌐" label={t('language')}
          description={t('language_desc')}>
          <select value={params.langue}
            onChange={e => update('langue', e.target.value)}
            className={`rounded-lg border border-gray-300 px-3 py-1.5
                       text-sm focus:outline-none focus:ring-2 ${ringFocus}`}>
            <option value="fr">🇫🇷 Français</option>
            <option value="en">🇬🇧 English</option>
          </select>
        </ParametreItem>

        <ParametreItem icone="🌙" label={t('theme')}
          description={t('theme_desc')}>
          <select value={params.theme}
            onChange={e => update('theme', e.target.value)}
            className={`rounded-lg border border-gray-300 px-3 py-1.5
                       text-sm focus:outline-none focus:ring-2 ${ringFocus}`}>
            <option value="clair">{t('theme_clair')}</option>
            <option value="sombre">{t('theme_sombre')}</option>
            <option value="systeme">{t('theme_systeme')}</option>
          </select>
        </ParametreItem>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-base font-semibold text-gray-800 mb-2">
          🔔 {t('notifications')}
        </h2>

        <ParametreItem icone="📱" label={t('push_notif')}
          description={t('push_notif_desc')}>
          <Toggle checked={params.notif_push}
            onChange={v => update('notif_push', v)}
            accent={isPatient ? 'emerald' : 'blue'} />
        </ParametreItem>

        <ParametreItem icone="📧" label={t('email_notif')}
          description={t('email_notif_desc')}>
          <Toggle checked={params.notif_email}
            onChange={v => update('notif_email', v)}
            accent={isPatient ? 'emerald' : 'blue'} />
        </ParametreItem>

        <ParametreItem icone="💬" label={t('sms_notif')}
          description={t('sms_notif_desc')}>
          <Toggle checked={params.notif_sms}
            onChange={v => update('notif_sms', v)}
            accent={isPatient ? 'emerald' : 'blue'} />
        </ParametreItem>

        <ParametreItem icone="⏰" label={t('daily_reminder')}
          description={t('daily_reminder_desc')}>
          <Toggle checked={params.rappel_mesure}
            onChange={v => update('rappel_mesure', v)}
            accent={isPatient ? 'emerald' : 'blue'} />
        </ParametreItem>

        {params.rappel_mesure && (
          <ParametreItem icone="🕐" label={t('reminder_time')}
            description={t('reminder_time_desc')}>
            <input type="time" value={params.heure_rappel.slice(0, 5)}
              onChange={e => update('heure_rappel', e.target.value)}
              className={`rounded-lg border border-gray-300 px-3 py-1.5
                         text-sm focus:outline-none focus:ring-2 ${ringFocus}`}/>
          </ParametreItem>
        )}
      </div>

      {role === 'patient' && (
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-5 space-y-3">
          <h2 className="text-base font-semibold text-red-900">
            {lang === 'en' ? 'Danger zone' : 'Zone sensible'}
          </h2>
          <p className="text-sm text-gray-600">
            {lang === 'en'
              ? 'Deactivating your account will prevent any future login. This action is intended if you no longer wish to use HyperTrack.'
              : 'La désactivation empêche toute nouvelle connexion. À utiliser si vous ne souhaitez plus utiliser HyperTrack.'}
          </p>
          {!confirmDesactiver ? (
            <button
              type="button"
              onClick={() => setConfirmDesactiver(true)}
              className="rounded-xl border border-red-300 text-red-700 font-semibold px-4 py-2.5 text-sm
                         hover:bg-red-50 transition-colors"
            >
              {lang === 'en' ? 'Deactivate my account' : 'Désactiver mon compte'}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmDesactiver(false)}
                className="rounded-xl border border-gray-200 text-gray-700 font-semibold px-4 py-2.5 text-sm
                           hover:bg-gray-50"
              >
                {lang === 'en' ? 'Cancel' : 'Annuler'}
              </button>
              <button
                type="button"
                onClick={() => void handleDesactiverCompte()}
                disabled={desactiverLoad}
                className="rounded-xl bg-red-600 text-white font-semibold px-4 py-2.5 text-sm
                           hover:bg-red-700 disabled:opacity-50"
              >
                {desactiverLoad
                  ? lang === 'en'
                    ? 'Working…'
                    : 'En cours…'
                  : lang === 'en'
                    ? 'Confirm deactivation'
                    : 'Confirmer la désactivation'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* À propos */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-base font-semibold text-gray-800 mb-2">
          ℹ️ {t('about')}
        </h2>
        <ParametreItem icone="🏥" label="HyperTrack"
          description={lang === 'en' ? 'Medical monitoring platform' : 'Plateforme de suivi médical'}>
          <span className="text-xs text-gray-400 font-medium">
            v{VERSION}
          </span>
        </ParametreItem>
        <ParametreItem icone="🎓" label={lang === 'en' ? 'Academic project' : 'Projet académique'}
          description={lang === 'en' ? 'Bachelor 3 Software Engineering — ICT4D' : 'Licence 3 Génie Logiciel — ICT4D'}>
          <span className="text-xs text-gray-400">2024</span>
        </ParametreItem>
        <ParametreItem icone="📧" label="Support"
          description={lang === 'en' ? 'Contact and assistance' : 'Contact et assistance'}>
          <a href="mailto:support@hypertrack.com"
             className={`text-xs hover:underline ${isPatient ? 'text-emerald-700' : 'text-blue-600'}`}>
            support@hypertrack.com
          </a>
        </ParametreItem>
        <ParametreItem icone="🔒"
          label={lang === 'en' ? 'Privacy' : 'Confidentialité'}
          description={lang === 'en' ? 'Medical data protection' : 'Protection des données médicales'}>
          <span className="text-xs text-green-600 font-medium">
            ✓ {lang === 'en' ? 'Compliant' : 'Conforme'}
          </span>
        </ParametreItem>
      </div>

      <Button fullWidth loading={saving} onClick={handleSave}>
        💾 {t('save')}
      </Button>
    </div>
  );
};

export default ParametresPage;
