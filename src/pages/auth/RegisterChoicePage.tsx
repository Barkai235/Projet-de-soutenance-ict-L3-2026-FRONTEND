import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

const RegisterChoicePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900
                    flex items-center justify-center p-4">
      {/* Décor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl"/>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl"/>
      </div>

      <div className="relative w-full max-w-3xl">
        <div className="mb-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            ← Présentation du projet
          </Link>
        </div>

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16
                          bg-gradient-to-br from-blue-500 to-blue-700
                          rounded-2xl mb-4 shadow-lg shadow-blue-900/40">
            <span className="text-white text-2xl font-black">H</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">HyperTrack</h1>
          <p className="text-slate-400 mt-2">Créer votre compte — choisissez votre profil</p>
        </div>

        {/* Cards de choix */}
        <div className="grid sm:grid-cols-2 gap-5">

          {/* Patient */}
          <button
            onClick={() => navigate('/register/patient')}
            className="group bg-white/5 hover:bg-white/10 border border-white/10
                       hover:border-blue-400/50 rounded-3xl p-8 text-left
                       transition-all duration-200 hover:-translate-y-1
                       hover:shadow-2xl hover:shadow-blue-900/30"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-500/20 border border-blue-400/30
                            flex items-center justify-center text-3xl mb-5 group-hover:scale-110
                            transition-transform">
              🩺
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Je suis patient</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Inscrivez-vous pour suivre votre tension artérielle, recevoir des alertes
              et être suivi par un cardiologue.
            </p>
            <ul className="mt-4 space-y-1.5">
              {['Activation immédiate','Suivi personnalisé','Alertes en temps réel'].map(f => (
                <li key={f} className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0"/>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center gap-2 text-blue-400 font-semibold text-sm
                            group-hover:gap-3 transition-all">
              Créer mon compte patient <span>→</span>
            </div>
          </button>

          {/* Cardiologue */}
          <button
            onClick={() => navigate('/register/cardiologue')}
            className="group bg-white/5 hover:bg-white/10 border border-white/10
                       hover:border-violet-400/50 rounded-3xl p-8 text-left
                       transition-all duration-200 hover:-translate-y-1
                       hover:shadow-2xl hover:shadow-violet-900/30"
          >
            <div className="w-14 h-14 rounded-2xl bg-violet-500/20 border border-violet-400/30
                            flex items-center justify-center text-3xl mb-5 group-hover:scale-110
                            transition-transform">
              🫀
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Je suis cardiologue</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Soumettez votre dossier professionnel pour rejoindre la plateforme
              et suivre vos patients à distance.
            </p>
            <ul className="mt-4 space-y-1.5">
              {['Validation par l\'admin','Consultations vidéo','Ordonnances numériques'].map(f => (
                <li key={f} className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0"/>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center gap-2 text-violet-400 font-semibold text-sm
                            group-hover:gap-3 transition-all">
              Soumettre mon dossier <span>→</span>
            </div>
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-500 text-sm mt-8">
          Déjà un compte ?{' '}
          <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold hover:underline">
            Se connecter
          </Link>
        </p>
        <p className="text-center text-slate-600 text-xs mt-6">
          © 2025 HyperTrack · Surveillance tensionnelle médicale
        </p>
      </div>
    </div>
  );
};

export default RegisterChoicePage;
