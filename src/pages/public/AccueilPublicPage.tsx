import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

/**
 * Page d’accueil avant connexion : présentation du projet et accès vers connexion / inscription.
 */
const AccueilPublicPage: React.FC = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  if (isAuthenticated && !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-slate-400">
        <div
          className="h-9 w-9 rounded-full border-2 border-emerald-500/30 border-t-emerald-400 animate-spin"
          aria-hidden
        />
        <p className="text-sm font-medium tracking-wide">Chargement de votre session…</p>
      </div>
    );
  }

  if (isAuthenticated && user) {
    if (user.role === 'administrateur') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (user.role === 'cardiologue') {
      return <Navigate to="/consultations" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  const features = [
    {
      icon: '🩺',
      title: 'Surveillance tensionnelle',
      text: 'Enregistrement des mesures, historique et alertes pour un suivi continu à domicile.',
      accent: 'from-sky-500/20 to-blue-600/10 ring-sky-400/20',
    },
    {
      icon: '🫀',
      title: 'Lien patient — cardiologue',
      text: 'Demande de suivi, messagerie sécurisée et rendez-vous (visio, téléphone ou cabinet).',
      accent: 'from-emerald-500/20 to-teal-600/10 ring-emerald-400/25',
    },
    {
      icon: '📋',
      title: 'Parcours de soin',
      text: 'Rappels de traitement, ordonnances et notifications pour rester informé.',
      accent: 'from-violet-500/15 to-indigo-600/10 ring-violet-400/20',
    },
    {
      icon: '🔒',
      title: 'Espaces dédiés',
      text: 'Espace patient, espace professionnel et administration : chacun accède à ses outils.',
      accent: 'from-amber-500/15 to-orange-600/10 ring-amber-400/20',
    },
  ];

  return (
    <div className="min-h-screen bg-[#070b14] text-white selection:bg-emerald-500/30 selection:text-emerald-50">
      {/* Fond : dégradé + grille + halos */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-[#0a1628] to-slate-950" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: `linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
              linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 0%, black 20%, transparent 70%)',
          }}
        />
        <div className="absolute -top-32 right-[10%] h-[420px] w-[420px] rounded-full bg-blue-600/20 blur-[100px]" />
        <div className="absolute bottom-0 left-[-10%] h-[380px] w-[480px] rounded-full bg-emerald-600/15 blur-[90px]" />
        <div className="absolute top-[40%] left-1/2 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[80px]" />
      </div>

      <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#070b14]/75 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="group flex items-center gap-3 rounded-xl pr-2 outline-none ring-offset-2 ring-offset-[#070b14] focus-visible:ring-2 focus-visible:ring-emerald-400/60">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 shadow-lg shadow-blue-900/50 ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-[1.03]">
              <span className="text-lg font-black tracking-tight text-white">H</span>
              <span className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/20 to-transparent" />
            </div>
            <div className="min-w-0 text-left">
              <p className="truncate text-[15px] font-black tracking-tight text-white">HyperTrack</p>
              <p className="truncate text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
                Tension & télémédecine
              </p>
            </div>
          </Link>

          <nav className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-[13px] font-semibold text-slate-200 shadow-sm transition-all duration-200 hover:border-white/20 hover:bg-white/[0.08] hover:text-white sm:px-4"
            >
              Connexion
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-3.5 py-2 text-[13px] font-bold text-white shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-400/30 transition-all duration-200 hover:from-emerald-400 hover:to-teal-500 hover:shadow-emerald-900/50 sm:px-4"
            >
              Créer un compte
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:pt-16">
        {/* Hero : 2 colonnes sur lg */}
        <section className="mb-20 grid items-center gap-12 lg:mb-28 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="text-center lg:text-left">
            <div className="mb-5 inline-flex flex-col items-center gap-2 lg:items-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-200/95">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                Plateforme de soutenance
              </span>
              <span className="hidden h-px w-16 bg-gradient-to-r from-emerald-400/60 to-transparent lg:block" />
            </div>

            <h1 className="text-balance text-3xl font-black leading-[1.12] tracking-tight text-white sm:text-4xl md:text-5xl lg:text-[2.65rem] lg:leading-[1.1]">
              Un suivi cardiaque{' '}
              <span className="bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                plus fluide
              </span>
              , entre{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-200 bg-clip-text text-transparent">
                patients
              </span>{' '}
              et{' '}
              <span className="bg-gradient-to-r from-blue-300 via-indigo-200 to-violet-200 bg-clip-text text-transparent">
                cardiologues
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-slate-400 lg:mx-0 lg:text-[17px]">
              HyperTrack regroupe tension, rappels, échanges et rendez-vous dans une interface claire. Choisissez votre
              parcours ci-dessous pour vous connecter ou créer un compte adapté à votre rôle.
            </p>

            <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center lg:mx-0 lg:justify-start">
              <Link
                to="/login"
                className="group inline-flex min-h-[3.25rem] flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-7 text-[15px] font-bold text-slate-900 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.45)] ring-1 ring-white/60 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50 sm:flex-initial"
              >
                Se connecter
                <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden>
                  →
                </span>
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-[3.25rem] flex-1 flex-col items-center justify-center rounded-2xl border border-white/18 bg-white/[0.04] px-7 py-2.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/35 hover:bg-emerald-500/[0.07] sm:flex-initial sm:min-w-[200px]"
              >
                <span className="text-[15px] font-bold text-white">Créer un compte</span>
                <span className="mt-0.5 text-[11px] font-medium text-slate-400">Patient ou cardiologue</span>
              </Link>
            </div>

            <p className="mx-auto mt-6 max-w-md text-center text-[13px] leading-relaxed text-slate-500 lg:mx-0 lg:text-left">
              Déjà inscrit ? <span className="text-slate-400">Connexion en haut à droite.</span> Nouveau ?{' '}
              <span className="text-slate-400">L’inscription vous fait choisir votre profil.</span>
            </p>
          </div>

          {/* Panneau décoratif type « aperçu produit » */}
          <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-emerald-500/10 via-transparent to-blue-600/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-slate-900/90 to-slate-950/95 p-1 shadow-2xl shadow-black/50 ring-1 ring-white/[0.06]">
              <div className="rounded-[1.4rem] bg-slate-950/80 p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Aperçu
                  </span>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Dernière mesure', val: '128 / 82', tone: 'text-emerald-300' },
                    { label: 'Prochain RDV', val: 'Visio — Dr. Martin', tone: 'text-sky-300' },
                    { label: 'Messages', val: '1 non lu', tone: 'text-amber-300' },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5"
                    >
                      <span className="text-[12px] font-medium text-slate-500">{row.label}</span>
                      <span className={`text-right text-[12px] font-bold ${row.tone}`}>{row.val}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-600">
                  Illustration du type d’informations regroupées dans l’espace connecté.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Fonctionnalités */}
        <section className="mb-20 lg:mb-24">
          <div className="mb-8 text-center lg:mb-10">
            <h2 className="text-lg font-bold text-white sm:text-xl">Ce que propose HyperTrack</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              Quatre piliers pour un prototype cohérent avec le backend et l’application mobile.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            {features.map((f, i) => (
              <article
                key={f.title}
                className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br ${f.accent} p-px transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.45)]`}
              >
                <div className="relative h-full rounded-[15px] bg-slate-950/80 p-6 backdrop-blur-sm">
                  <span className="absolute right-4 top-4 font-mono text-[10px] font-bold text-slate-600">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.06] text-2xl ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-105">
                    {f.icon}
                  </div>
                  <h3 className="mb-2 text-[17px] font-bold tracking-tight text-white">{f.title}</h3>
                  <p className="text-[13px] leading-relaxed text-slate-400">{f.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="relative overflow-hidden rounded-[1.75rem] border border-white/10 p-[1px]">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/25 via-blue-500/20 to-violet-500/25 opacity-80" />
          <div className="relative rounded-[1.7rem] bg-slate-950/95 px-6 py-10 text-center sm:px-10 sm:py-12">
            <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">Prêt à entrer dans l’espace ?</h2>
            <p className="mx-auto mt-3 max-w-lg text-pretty text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              La connexion ouvre votre tableau de bord. L’inscription enchaîne sur le bon formulaire selon que vous
              soyez patient ou cardiologue.
            </p>
            <div className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                to="/login"
                className="inline-flex min-h-[2.85rem] flex-1 items-center justify-center rounded-xl bg-white px-6 text-sm font-bold text-slate-900 shadow-lg transition-all duration-200 hover:bg-slate-100 sm:flex-initial sm:min-w-[140px]"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-[2.85rem] flex-1 items-center justify-center rounded-xl border border-white/20 bg-white/[0.05] px-6 text-sm font-bold text-white transition-all duration-200 hover:bg-white/[0.1] sm:flex-initial sm:min-w-[140px]"
              >
                Inscription
              </Link>
              <Link
                to="/forgot-password"
                className="inline-flex min-h-[2.85rem] flex-1 items-center justify-center rounded-xl text-sm font-semibold text-slate-500 transition-colors hover:text-slate-300 sm:flex-initial"
              >
                Mot de passe oublié ?
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] bg-[#050810]/80 py-10 text-center">
        <p className="mx-auto max-w-2xl px-4 text-[11px] leading-relaxed text-slate-600 sm:text-xs">
          <span className="font-semibold text-slate-500">HyperTrack</span> — projet de soutenance (2026). Données de
          démonstration possibles.{' '}
          <span className="text-slate-500">Interface éducative, pas un dispositif médical certifié.</span>
        </p>
      </footer>
    </div>
  );
};

export default AccueilPublicPage;
