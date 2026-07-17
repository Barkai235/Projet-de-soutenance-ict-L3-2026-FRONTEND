import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore }     from '../../store/auth.store';
import { dashboardApi }     from '../../api/dashboard.api';
import DashboardPatient     from './DashboardPatient';
import DashboardAdmin       from './DashboardAdmin';
import DashboardCardiologue from './DashboardCardiologue';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';

/* ─── Actions rapides par rôle ────────────────────────── */
const quickActions: Record<string, { icon: string; label: string; to: string }[]> = {
  patient: [
    { icon: '🩺', label: 'Nouvelle mesure', to: '/mesures/ajouter' },
    { icon: '⏰', label: 'Rappels', to: '/rappels' },
    { icon: '📋', label: 'Ordonnances', to: '/ordonnances' },
    { icon: '💬', label: 'Messages', to: '/messages' },
    { icon: '➕', label: 'Plus', to: '/plus' },
  ],
  cardiologue: [
    { icon: '👥', label: 'Mes patients',     to: '/patients'        },
    { icon: '📅', label: 'Consultations',    to: '/consultations'   },
    { icon: '📋', label: 'Ordonnances',      to: '/ordonnances'     },
    { icon: '💬', label: 'Messages',         to: '/messages'        },
  ],
  administrateur: [
    { icon: '👥', label: 'Utilisateurs',     to: '/admin/utilisateurs' },
    { icon: '🚨', label: 'Alertes',           to: '/admin/alertes'      },
    { icon: '📊', label: 'Statistiques',      to: '/admin/stats'        },
  ],
};

/* Modules visibles par rôle */
const allModules = [
  // Cardiologue
  { icon: '👥', title: 'Patients',       desc: 'Dossiers & suivi',               to: '/patients',       bg: 'from-teal-600 to-teal-800',      roles: ['cardiologue'] },
  { icon: '📅', title: 'Consultations',  desc: 'RDV & téléconsultations',        to: '/consultations',  bg: 'from-teal-500 to-cyan-700',      roles: ['cardiologue'] },
  { icon: '📋', title: 'Ordonnances',    desc: 'Créez vos prescriptions',        to: '/ordonnances',    bg: 'from-teal-700 to-slate-800',     roles: ['cardiologue'] },
  { icon: '💬', title: 'Messages',       desc: 'Communiquez avec vos patients',  to: '/messages',       bg: 'from-emerald-600 to-teal-700',   roles: ['cardiologue'] },
];

const Spinner: React.FC<{ role?: string }> = ({ role }) => {
  const ring =
    role === 'administrateur'
      ? 'border-rose-600'
      : role === 'cardiologue'
        ? 'border-teal-600'
        : 'border-blue-600';
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className={`w-12 h-12 border-4 ${ring} border-t-transparent rounded-full animate-spin`} />
      <p className="text-slate-500 text-sm font-medium">Chargement du tableau de bord…</p>
    </div>
  );
};

const themeByRole: Record<string, {
  hero: string;
  softText: string;
  chip: string;
  action: string;
  dot: string;
}> = {
  patient: {
    hero: 'from-sky-600 via-blue-600 to-indigo-700',
    softText: 'text-blue-100',
    chip: 'bg-white/20',
    action: 'bg-white/20 hover:bg-white/30',
    dot: 'bg-emerald-400',
  },
  cardiologue: {
    hero: 'from-slate-800 via-slate-800 to-teal-900',
    softText: 'text-teal-100/90',
    chip: 'bg-white/15',
    action: 'bg-white/15 hover:bg-white/25 border border-white/20',
    dot: 'bg-emerald-400',
  },
  administrateur: {
    hero: 'from-rose-700 via-slate-900 to-slate-950',
    softText: 'text-rose-100/90',
    chip: 'bg-white/15 ring-1 ring-white/20',
    action: 'bg-white/15 hover:bg-white/25 border border-white/25',
    dot: 'bg-amber-300',
  },
};

const DashboardPage: React.FC = () => {
  const { user }  = useAuthStore();
  const navigate  = useNavigate();
  const { pathname } = useLocation();
  const role      = user?.role ?? '';

  const [data,    setData]    = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(false);

  /* Le cardiologue n'a pas besoin du dashboard API */
  const isAutonome = role === 'cardiologue';

  useEffect(() => {
    if (!user || isAutonome) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);

    const fetcher =
      role === 'administrateur' ? dashboardApi.admin() : dashboardApi.patient();

    fetcher
      .then(res => setData(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [user, role, isAutonome, pathname]);

  const actions  = quickActions[role] ?? quickActions.patient;
  const modules  = allModules.filter(m => m.roles.includes(role));
  const theme    = themeByRole[role] ?? themeByRole.patient;
  const now      = new Date();
  const greeting =
    now.getHours() < 12 ? 'Bonjour'   :
    now.getHours() < 18 ? 'Bon après-midi' : 'Bonsoir';

  const isPatient = role === 'patient';

  return (
    <div className="space-y-8">

      {/* ── Hero Banner (hors patient / hors cardiologue : l’accueil cardio a CardiologueSectionHero) ── */}
      {!isPatient && role !== 'cardiologue' && role !== 'administrateur' && (
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${theme.hero}
                      p-7 shadow-xl ${role === 'cardiologue' ? 'shadow-slate-900/20' : 'shadow-violet-200'}`}>
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full
                        -translate-y-1/2 translate-x-1/4 pointer-events-none"/>
        <div className="absolute bottom-0 left-32 w-48 h-48 bg-white/5 rounded-full
                        translate-y-1/2 pointer-events-none"/>

        <div className="relative flex items-start justify-between flex-wrap gap-5">
          <div>
            <p className={`${theme.softText} text-sm font-medium mb-1`}>
              {now.toLocaleDateString('fr-FR', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
              })}
            </p>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              {greeting}, {user?.prenom} 👋
            </h1>
            <p className={`${theme.softText} mt-2 text-sm max-w-lg`}>
              Bienvenue sur votre espace{' '}
              <span className="text-white font-semibold">HyperTrack</span>.
            </p>
            <div className={`mt-4 inline-flex items-center gap-2 ${theme.chip} text-white
                            text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-sm`}>
              <span className={`w-2 h-2 ${theme.dot} rounded-full animate-pulse`}/>
              <span className="capitalize">{role}</span>
            </div>
          </div>

          {/* Actions rapides */}
          <div className="flex flex-wrap gap-2">
            {actions.map(a => (
              <button
                key={a.to}
                onClick={() => navigate(a.to)}
                className={`flex items-center gap-2 ${theme.action} text-white
                  text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-150
                  backdrop-blur-sm border border-white/20`}
              >
                <span className="text-base">{a.icon}</span>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* ── Contenu rôle-spécifique ──────────────────────── */}
      {loading ? (
        <Spinner role={role} />
      ) : error ? (
        <div className="bg-white rounded-2xl border border-red-100 p-10 text-center shadow-sm">
          <span className="text-5xl block mb-4">⚠️</span>
          <p className="text-slate-600 font-medium mb-4">
            Impossible de charger le tableau de bord
          </p>
          <button
            onClick={() => window.location.reload()}
            className={`font-semibold px-5 py-2.5 rounded-xl transition-colors text-white ${
              role === 'cardiologue'
                ? 'bg-teal-600 hover:bg-teal-700'
                : role === 'administrateur'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            Réessayer
          </button>
        </div>
      ) : (
        <>
          {role === 'patient' && data && (
            <DashboardPatient
              stats={         data.stats as never}
              moyennes30j={   data.moyennes30j as never}
              moyennes7j={    data.moyennes7j as never}
              rappelsDuJour={ data.rappelsDuJour as never}
              alertes={       data.alertes as never}
            />
          )}

          {/* Cardiologue — autonome */}
          {role === 'cardiologue' && (
            <>
              <CardiologueSectionHero
                variant="accueil"
                lead={`${now.toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })} · ${greeting}, ${user?.prenom ?? ''}`}
              />
              <DashboardCardiologue />
            </>
          )}

          {/* Admin */}
          {role === 'administrateur' && data && (
            <DashboardAdmin
              stats={            data.stats as never}
              activiteGlobale={  data.activiteGlobale as never}
              repartitionRoles={ data.repartitionRoles as never}
              inscriptions6mois={(data as { inscriptions6mois?: never }).inscriptions6mois}
            />
          )}
        </>
      )}

      {/* ── Modules disponibles (hors patient : navigation en barre supérieure) ── */}
      {modules.length > 0 && !loading && role !== 'cardiologue' && !isPatient && role !== 'administrateur' && (
        <section>
          <h2 className="text-lg font-bold text-slate-800 mb-4">Espaces de travail</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {modules.map(m => (
              <button
                key={m.to}
                onClick={() => navigate(m.to)}
                className="group flex flex-col items-center gap-3 bg-white hover:shadow-lg
                  rounded-2xl border border-slate-100 p-5 text-center transition-all
                  duration-200 hover:-translate-y-1 cursor-pointer"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${m.bg}
                  flex items-center justify-center shadow-md
                  group-hover:shadow-lg transition-shadow`}>
                  <span className="text-2xl">{m.icon}</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{m.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 leading-tight">{m.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default DashboardPage;
