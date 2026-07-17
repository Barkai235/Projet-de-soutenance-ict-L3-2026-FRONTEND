import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  fr: {
    // Paramètres
    settings:           'Paramètres',
    appearance:         'Apparence',
    language:           'Langue',
    language_desc:      "Langue de l'interface",
    theme:              'Thème',
    theme_desc:         "Mode d'affichage",
    notifications:      'Notifications',
    push_notif:         'Notifications push',
    push_notif_desc:    "Alertes sur l'application mobile",
    email_notif:        'Notifications email',
    email_notif_desc:   'Recevoir les alertes par email',
    sms_notif:          'Notifications SMS',
    sms_notif_desc:     'Recevoir les alertes critiques par SMS',
    daily_reminder:     'Rappel mesure quotidienne',
    daily_reminder_desc:'Rappel pour prendre votre tension',
    reminder_time:      'Heure du rappel',
    reminder_time_desc: 'Heure de rappel de mesure',
    save:               'Sauvegarder les paramètres',
    saved:              'Paramètres sauvegardés !',
    save_error:         'Erreur lors de la sauvegarde',
    about:              'À propos',
    theme_clair:        '☀️ Clair',
    theme_sombre:       '🌙 Sombre',
    theme_systeme:      '⚙️ Système',
    // Navigation
    dashboard:          'Tableau de bord',
    mesures:            'Mes mesures',
    mesures_med:        'Mesures patients',
    ordonnances:        'Ordonnances',
    medicaments:        'Médicaments',
    messages:           'Messages',
    notifications_nav:  'Notifications',
    my_profile:         'Mon profil',
    logout:             'Déconnexion',
  },
  en: {
    // Paramètres
    settings:           'Settings',
    appearance:         'Appearance',
    language:           'Language',
    language_desc:      'Interface language',
    theme:              'Theme',
    theme_desc:         'Display mode',
    notifications:      'Notifications',
    push_notif:         'Push notifications',
    push_notif_desc:    'Alerts on mobile app',
    email_notif:        'Email notifications',
    email_notif_desc:   'Receive alerts by email',
    sms_notif:          'SMS notifications',
    sms_notif_desc:     'Receive critical alerts by SMS',
    daily_reminder:     'Daily measure reminder',
    daily_reminder_desc:'Reminder to take your blood pressure',
    reminder_time:      'Reminder time',
    reminder_time_desc: 'Measure reminder time',
    save:               'Save settings',
    saved:              'Settings saved!',
    save_error:         'Error while saving',
    about:              'About',
    theme_clair:        '☀️ Light',
    theme_sombre:       '🌙 Dark',
    theme_systeme:      '⚙️ System',
    // Navigation
    dashboard:          'Dashboard',
    mesures:            'My measurements',
    mesures_med:        'Patient measurements',
    ordonnances:        'Prescriptions',
    medicaments:        'Medications',
    messages:           'Messages',
    notifications_nav:  'Notifications',
    my_profile:         'My profile',
    logout:             'Logout',
  },
} as const;

type LangKey = keyof typeof translations.fr;
export type Lang = 'fr' | 'en';

interface LangContextType {
  lang:    Lang;
  setLang: (lang: Lang) => void;
  t:       (key: LangKey) => string;
}

const LangContext = createContext<LangContextType>({
  lang:    'fr',
  setLang: () => {},
  t:       (key) => key as string,
});

export const LangProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(
    () => (localStorage.getItem('hypertrack-lang') as Lang) ?? 'fr'
  );

  const setLang = (newLang: Lang) => {
    setLangState(newLang);
    localStorage.setItem('hypertrack-lang', newLang);
    document.documentElement.lang = newLang;
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: LangKey): string =>
    (translations[lang][key] ?? translations.fr[key] ?? key) as string;

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => useContext(LangContext);
