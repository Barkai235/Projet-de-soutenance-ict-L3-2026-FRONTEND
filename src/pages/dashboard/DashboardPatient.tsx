import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import type { StatsPatient, MoyenneJour, RappelDuJour, AlerteActive }
  from '../../types/dashboard.types';
import StatCard           from '../../components/dashboard/StatCard';
import AlerteCard         from '../../components/dashboard/AlerteCard';
import StatutBadge        from '../../components/mesures/StatutBadge';
import type { StatutTension }  from '../../types/mesure.types';
import { rapportApi }     from '../../api/rapport.api';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { format } from 'date-fns';
import { fr }     from 'date-fns/locale';

interface Props {
  stats:         StatsPatient;
  moyennes30j:   MoyenneJour[];
  moyennes7j:    MoyenneJour[];
  rappelsDuJour: RappelDuJour[];
  alertes:       AlerteActive[];
}

const DashboardPatient: React.FC<Props> = ({
  stats, moyennes30j, rappelsDuJour, alertes,
}) => {
  const navigate = useNavigate();
  const prenom = useAuthStore(s => s.user?.prenom) ?? '';
  const nom    = useAuthStore(s => s.user?.nom) ?? '';

  const now = new Date();
  const salut =
    now.getHours() < 12 ? 'Bonjour' : now.getHours() < 18 ? 'Bon après-midi' : 'Bonsoir';

  const chartData = moyennes30j.map(m => ({
    jour:  format(new Date(m.jour), 'dd/MM', { locale: fr }),
    sys:   m.moy_sys,
    dia:   m.moy_dia,
    pouls: m.moy_pouls,
  }));

  return (
    <div className="space-y-6">
      {/* En-tête personnalisé */}
      <div
        className="relative overflow-hidden rounded-3xl border border-emerald-200/60 bg-gradient-to-br
                   from-emerald-600 via-teal-600 to-teal-800 px-5 py-6 sm:px-7 sm:py-7 shadow-lg shadow-emerald-900/20"
      >
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-20 left-1/4 h-40 w-40 rounded-full bg-teal-400/10 pointer-events-none" />
        <div className="relative">
          <p className="text-teal-100/90 text-sm font-medium">
            {now.toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {salut}, {prenom || nom || 'à vous'}
          </h1>
          <p className="mt-2 text-sm text-teal-100/95 max-w-xl leading-relaxed">
            Voici votre suivi du jour : tension, rappels et messages. Comme sur l’app mobile, le{' '}
            <strong className="text-white">menu à gauche</strong> propose Accueil, Tension, Rappels, Ordonnances,
            Messages puis <strong className="text-white">Plus</strong> (suivi cardiologue, rendez-vous, alertes,
            rapport, profil). Carte des centres et aide restent accessibles depuis Plus. Pour supprimer des éléments,
            ouvrez la rubrique concernée et utilisez <strong className="text-white">Supprimer</strong> ou la poubelle.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('/mesures/ajouter')}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-emerald-800 px-4 py-2.5 text-sm font-bold
                         shadow-md hover:bg-teal-50 transition-colors"
            >
              <span aria-hidden>🩺</span>
              Enregistrer une mesure
            </button>
            <button
              type="button"
              onClick={() => navigate('/mesures')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-4 py-2.5 text-sm font-semibold
                         text-white hover:bg-white/15 transition-colors backdrop-blur-sm"
            >
              Voir mes mesures
            </button>
          </div>
        </div>
      </div>

      {alertes.length > 0 && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => navigate('/notifications')}
            className="text-base font-bold text-red-700 flex items-center gap-2 hover:underline w-full text-left"
          >
            🚨 Alertes actives ({alertes.length})
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {alertes.map(a => (
              <AlerteCard key={a.id} alerte={a} type="patient" />
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          titre="Dernière tension" icone="🩺"
          valeur={stats.derniere_systolique
            ? `${stats.derniere_systolique}/${stats.derniere_diastolique}`
            : '—'}
          sousTitre="mmHg"
          couleur={
            stats.dernier_statut === 'crise'           ? 'purple' :
            stats.dernier_statut === 'hypertension_2'  ? 'red'    :
            stats.dernier_statut === 'hypertension_1'  ? 'orange' :
            stats.dernier_statut === 'pre_hypertension'? 'orange' : 'green'
          }
          onClick={() => navigate('/mesures')}
        />
        <StatCard
          titre="Mesures ce mois" icone="📊"
          valeur={stats.mesures_30j}
          sousTitre={`Total : ${stats.total_mesures}`}
          couleur="blue"
          onClick={() => navigate('/mesures')}
        />
        <StatCard
          titre="Observance" icone="💊"
          valeur={`${stats.taux_observance ?? 0}%`}
          sousTitre="30 derniers jours"
          couleur={
            (stats.taux_observance ?? 0) >= 80 ? 'green' :
            (stats.taux_observance ?? 0) >= 50 ? 'orange' : 'red'
          }
          onClick={() => navigate('/rappels')}
        />
        <StatCard
          titre="Messages non lus" icone="💬"
          valeur={stats.messages_non_lus}
          sousTitre={`${stats.notifications_non_lues} notif(s)`}
          couleur={stats.messages_non_lus > 0 ? 'orange' : 'gray'}
          onClick={() => navigate('/messages')}
        />
      </div>

      {chartData.length >= 2 && (
        <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-5">
          <h2 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
            <span className="text-emerald-600">📈</span> Votre courbe sur 30 jours
          </h2>
          <p className="text-xs text-slate-500 mb-4">Moyennes quotidiennes de vos enregistrements</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}
              margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="jour" tick={{ fontSize: 11 }} />
              <YAxis domain={[40, 220]} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: '1px solid #e5e7eb' }}
                formatter={(v: unknown, name: unknown) => [
                  `${v} ${name === 'pouls' ? 'bpm' : 'mmHg'}`,
                  name === 'sys' ? 'Systolique' :
                  name === 'dia' ? 'Diastolique' : 'Pouls',
                ]}
              />
              <Legend
                formatter={v =>
                  v === 'sys' ? 'Systolique' :
                  v === 'dia' ? 'Diastolique' : 'Pouls'}
              />
              <ReferenceLine y={140} stroke="#ea580c" strokeDasharray="4 4" />
              <ReferenceLine y={160} stroke="#dc2626" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="sys" stroke="#2563eb"
                    strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="dia" stroke="#16a34a"
                    strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="pouls" stroke="#db2777"
                    strokeWidth={2} strokeDasharray="5 5" dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-5">
          <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="text-emerald-600">⏰</span> Rappels du jour ({rappelsDuJour.length})
          </h2>
          {rappelsDuJour.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">
              Aucun rappel aujourd&apos;hui
            </p>
          ) : (
            <div className="space-y-3">
              {rappelsDuJour.map(r => (
                <div key={r.id}
                     className="flex items-center gap-3 p-3 bg-emerald-50/80
                                rounded-xl border border-emerald-100">
                  <div className="bg-emerald-600 text-white rounded-lg px-2 py-1
                                  text-sm font-bold min-w-[52px] text-center">
                    {r.heure_rappel?.slice(0, 5)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {r.medicament_nom}
                    </p>
                    <p className="text-xs text-emerald-700 font-medium">{r.dosage}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => navigate('/rappels')}
            className="mt-4 w-full text-sm text-emerald-700 hover:underline
                       font-semibold text-center"
          >
            Gérer mes rappels →
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-5">
          <h2 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
            <span className="text-emerald-600">📤</span> Exporter mon suivi
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            Générez un document récapitulatif (mesures, alertes, rappels…) à partager avec un soignant.
            L’export PDF est aussi accessible via l’entrée <strong className="text-emerald-800">Rapport</strong> du menu.
          </p>

          {stats.dernier_statut && (
            <div className="mb-4 p-3 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-400 mb-1">Statut actuel</p>
              <StatutBadge
                statut={stats.dernier_statut as StatutTension}
              />
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => rapportApi.previsualiser()}
              className="flex-1 py-2.5 border border-emerald-300 text-emerald-800
                         rounded-xl text-sm font-semibold hover:bg-emerald-50 transition"
            >
              Aperçu
            </button>
            <button
              type="button"
              onClick={() => rapportApi.exporterRapport()}
              className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl
                         text-sm font-semibold hover:bg-emerald-700 transition"
            >
              Télécharger
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPatient;
