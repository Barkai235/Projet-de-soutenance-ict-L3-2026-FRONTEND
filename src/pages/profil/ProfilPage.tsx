import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation }   from 'react-router-dom';
import { getProfilBasePath } from '../../utils/profilRoutes.utils';
import { profilApi }     from '../../api/profil.api';
import type { ProfilComplet } from '../../types/profil.types';
import AvatarUpload      from '../../components/profil/AvatarUpload';
import { format }        from 'date-fns';
import { fr }            from 'date-fns/locale';

/* ── Helpers ────────────────────────────────────────────── */
const InfoCell: React.FC<{
  label: string;
  value?: string | number | null;
  accent?: string;
}> = ({ label, value, accent = 'bg-gray-50' }) => (
  <div className={`${accent} rounded-xl p-3.5`}>
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">{label}</p>
    <p className="text-sm font-semibold text-gray-800">
      {value !== undefined && value !== null && value !== '' ? String(value) : '—'}
    </p>
  </div>
);

const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}> = ({ title, children, action }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-base font-bold text-gray-800">{title}</h2>
      {action}
    </div>
    {children}
  </div>
);

/* ── Mappings d'affichage (valeurs ENUM → libellés) ─────── */
const situationLabel: Record<string, string> = {
  celibataire: 'Célibataire', marie: 'Marié(e)', divorce: 'Divorcé(e)', veuf: 'Veuf / Veuve',
};
const activiteLabel: Record<string, string> = {
  sedentaire: 'Sédentaire', leger: 'Légèrement actif',
  modere: 'Modérément actif', tres_actif: 'Très actif',
};
const tabacLabel: Record<string, string> = {
  non_fumeur: 'Non-fumeur', ancien_fumeur: 'Ancien fumeur', fumeur: 'Fumeur actif',
};
const alcoolLabel: Record<string, string> = {
  jamais: 'Jamais', occasionnel: 'Occasionnel', regulier: 'Régulier',
};
const structureTypeLabel: Record<string, string> = {
  hopital_public: 'Hôpital public',
  clinique_privee: 'Clinique privée',
  cabinet_liberal: 'Cabinet libéral',
  centre_sante: 'Centre de santé',
};

/* ── Page ────────────────────────────────────────────────── */
const ProfilPage: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const profilBase = getProfilBasePath(pathname);
  const [profil,  setProfil]  = useState<ProfilComplet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    profilApi.getProfil()
      .then(res => setProfil(res.data.data))
      .catch(() => setError('Impossible de charger le profil'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full"/>
    </div>
  );

  if (!profil || error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
      {error ?? 'Erreur de chargement du profil'}
    </div>
  );

  const isPatient       = profil.role_nom === 'patient';
  const isCardiologue   = profil.role_nom === 'cardiologue';
  const isAdministrateur = profil.role_nom === 'administrateur';

  const dateInscription = format(new Date(profil.created_at), 'dd MMMM yyyy', { locale: fr });

  /* Couleur du rôle */
  const roleCls =
    isCardiologue ? 'text-teal-800 bg-teal-50 border border-teal-200' :
    isPatient     ? 'text-emerald-800 bg-emerald-50 border border-emerald-200' :
    isAdministrateur
      ? 'text-rose-800 bg-rose-50 border border-rose-200'
      : 'text-slate-700 bg-slate-100 border border-slate-200';

  const editBtn = (
    <button
      onClick={() => navigate(`${profilBase}/modifier`)}
      className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
        isCardiologue
          ? 'text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100'
          : isAdministrateur
            ? 'text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100'
            : 'text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100'
      }`}
    >
      ✏️ Modifier
    </button>
  );

  return (
    <div className={isPatient ? 'w-full space-y-5' : 'max-w-3xl mx-auto space-y-5'}>

      {/* ── Bandeau identité ─────────────────────────────── */}
      <div className={`relative rounded-2xl p-5 overflow-hidden
        ${isCardiologue
          ? 'bg-gradient-to-r from-teal-700 to-emerald-900'
          : isPatient
            ? 'bg-gradient-to-r from-emerald-600 to-teal-800'
            : isAdministrateur
              ? 'bg-gradient-to-r from-rose-600 to-slate-800'
              : 'bg-gradient-to-r from-slate-600 to-slate-800'}`}>
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/5 rounded-full"/>
        <div className="relative flex items-center gap-5">
          <AvatarUpload
            variant={isCardiologue ? 'cardiologue' : 'default'}
            photoUrl={profil.photo_profil}
            nom={profil.nom}
            prenom={profil.prenom}
            onUpdated={url => setProfil(prev => prev ? { ...prev, photo_profil: url } : prev)}
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-white text-xl font-black leading-tight">
              {profil.prenom} {profil.nom}
            </h1>
            <span className={`inline-block mt-1 text-xs font-bold px-2.5 py-1 rounded-full capitalize ${roleCls}`}>
              {profil.role_nom}
            </span>
            <p className="text-white/70 text-sm mt-1">{profil.email}</p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              {profil.email_verifie && (
                <span className="text-white/80 text-xs flex items-center gap-1">
                  ✅ Email vérifié
                </span>
              )}
              <span className="text-white/60 text-xs">
                Membre depuis {dateInscription}
              </span>
              {profil.derniere_connexion && (
                <span className="text-white/60 text-xs">
                  Connecté le {format(new Date(profil.derniere_connexion), 'dd/MM/yyyy à HH:mm', { locale: fr })}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Informations générales ─────────────────────── */}
      <Section title="📋 Informations générales" action={editBtn}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <InfoCell label="Téléphone"       value={profil.telephone} />
          <InfoCell label="Date de naissance"
            value={profil.date_naissance
              ? format(new Date(profil.date_naissance), 'dd/MM/yyyy')
              : null} />
          <InfoCell label="Sexe"            value={profil.sexe} />
          <InfoCell label="Nationalité"     value={profil.nationalite} />
          <InfoCell label="Situation maritale" value={profil.situation_maritale ? (situationLabel[profil.situation_maritale] ?? profil.situation_maritale) : null} />
          <InfoCell label="Adresse"         value={profil.adresse} />
          <InfoCell label="Ville"           value={profil.ville} />
          <InfoCell label="Quartier"        value={profil.quartier} />
        </div>
      </Section>

      {/* ── Section Patient — Dossier médical ────────── */}
      {isPatient && (
        <>
          <Section title="🏥 Dossier médical">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <InfoCell label="N° Dossier"     value={profil.numero_dossier}  accent="bg-emerald-50/80" />
              <InfoCell label="Groupe sanguin" value={profil.groupe_sanguin}  accent="bg-emerald-50/80" />
              <InfoCell label="Taille"
                value={profil.taille_cm ? `${profil.taille_cm} cm` : null}
                accent="bg-emerald-50/80" />
              <InfoCell label="Poids"
                value={profil.poids_kg ? `${profil.poids_kg} kg` : null}
                accent="bg-emerald-50/80" />
              <InfoCell label="Niveau de risque"
                value={profil.niveau_risque?.replace(/_/g, ' ')}
                accent="bg-emerald-50/80" />
            </div>

            {profil.antecedents_medicaux && (
              <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-xs font-bold text-amber-700 mb-1">📜 Antécédents médicaux</p>
                <p className="text-sm text-amber-800">{profil.antecedents_medicaux}</p>
              </div>
            )}
            {profil.antecedents_familiaux && (
              <div className="mt-3 bg-amber-50/80 border border-amber-100 rounded-xl p-4">
                <p className="text-xs font-bold text-amber-700 mb-1">👨‍👩‍👧 Antécédents familiaux</p>
                <p className="text-sm text-amber-900">{profil.antecedents_familiaux}</p>
              </div>
            )}
            {profil.traitements_cours && (
              <div className="mt-3 bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-xs font-bold text-blue-700 mb-1">💊 Traitements en cours</p>
                <p className="text-sm text-blue-900">{profil.traitements_cours}</p>
              </div>
            )}
            {profil.allergies && (
              <div className="mt-3 bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-xs font-bold text-red-700 mb-1">⚠️ Allergies connues</p>
                <p className="text-sm text-red-800">{profil.allergies}</p>
              </div>
            )}

            {(profil.organes_cibles_atteints ||
              profil.type_hypertension ||
              profil.complications_cliniques ||
              profil.ta_cible_texte) && (
              <div className="mt-4 border border-teal-200 bg-teal-50/60 rounded-xl p-4 space-y-3">
                <p className="text-xs font-bold text-teal-900 uppercase tracking-wide">
                  Synthèse cardiologue
                </p>
                <p className="text-[11px] text-teal-800/80">
                  Renseignée par votre cardiologue — lecture seule.
                  {profil.enrichi_clinique_le && (
                    <>
                      {' '}
                      Mise à jour le{' '}
                      {format(new Date(profil.enrichi_clinique_le), 'dd/MM/yyyy à HH:mm', {
                        locale: fr,
                      })}
                      .
                    </>
                  )}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {profil.ta_cible_texte && (
                    <InfoCell
                      label="Objectif tensionnel"
                      value={profil.ta_cible_texte}
                      accent="bg-white/80"
                    />
                  )}
                  {profil.type_hypertension && (
                    <InfoCell
                      label="Type d’hypertension"
                      value={profil.type_hypertension}
                      accent="bg-white/80"
                    />
                  )}
                </div>
                {profil.organes_cibles_atteints && (
                  <div className="rounded-lg bg-white/80 p-3 text-sm text-slate-800">
                    <p className="text-xs font-semibold text-slate-500 mb-1">Organes cibles</p>
                    {profil.organes_cibles_atteints}
                  </div>
                )}
                {profil.complications_cliniques && (
                  <div className="rounded-lg bg-white/80 p-3 text-sm text-slate-800">
                    <p className="text-xs font-semibold text-slate-500 mb-1">Complications</p>
                    {profil.complications_cliniques}
                  </div>
                )}
              </div>
            )}

            {(profil.contact_urgence_nom || profil.contact_urgence_tel) && (
              <div className="mt-4 border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">Contact d&apos;urgence</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                  <p><span className="text-slate-400">Nom :</span> {profil.contact_urgence_nom ?? '—'}</p>
                  <p><span className="text-slate-400">Lien :</span> {profil.contact_urgence_lien ?? '—'}</p>
                  <p><span className="text-slate-400">Tél. :</span> {profil.contact_urgence_tel ?? '—'}</p>
                </div>
              </div>
            )}
          </Section>

          <Section title="🏃 Mode de vie & habitudes">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <InfoCell label="Activité physique" accent="bg-emerald-50"
                value={profil.activite_physique ? (activiteLabel[profil.activite_physique] ?? profil.activite_physique) : null} />
              <InfoCell label="Tabac" accent="bg-emerald-50"
                value={profil.tabac  ? (tabacLabel[profil.tabac]   ?? profil.tabac)  : null} />
              <InfoCell label="Alcool" accent="bg-emerald-50"
                value={profil.alcool ? (alcoolLabel[profil.alcool] ?? profil.alcool) : null} />
            </div>
          </Section>
        </>
      )}

      {/* ── Section Cardiologue — Profil professionnel ── */}
      {isCardiologue && (
        <>
          <Section title="🩺 Profil professionnel">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <InfoCell label="Spécialité"          value={profil.specialite}        accent="bg-teal-50" />
              <InfoCell label="Titre"               value={profil.titre}             accent="bg-teal-50" />
              <InfoCell label="Années d'expérience"
                value={profil.annees_experience ? `${profil.annees_experience} ans` : null}
                accent="bg-teal-50" />
              <InfoCell label="Langues parlées"     value={profil.langues}           accent="bg-teal-50" />
              {profil.ordre_medical && (
                <InfoCell label="N° ordre (réf.)" value={profil.ordre_medical} accent="bg-teal-50" />
              )}
            </div>
            {profil.biography && (
              <div className="mt-4 bg-teal-50 border border-teal-100 rounded-xl p-4">
                <p className="text-xs font-bold text-teal-800 mb-1">📝 Biographie</p>
                <p className="text-sm text-teal-900 leading-relaxed">{profil.biography}</p>
              </div>
            )}
          </Section>

          <Section title="🏛️ Structure d'exercice">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <InfoCell label="Établissement"   value={profil.structure_nom}  accent="bg-emerald-50" />
              <InfoCell label="Type de structure"
                value={profil.structure_type
                  ? (structureTypeLabel[profil.structure_type] ?? profil.structure_type)
                  : null}
                accent="bg-emerald-50" />
              <InfoCell label="Département"     value={profil.departement}    accent="bg-emerald-50" />
              {profil.hopital_lieu && (
                <InfoCell label="Adresse professionnelle" value={profil.hopital_lieu} accent="bg-emerald-50" />
              )}
            </div>
          </Section>

          <Section
            title="🗓️ Disponibilités de consultation"
            action={
              <button
                type="button"
                onClick={() => navigate(`${profilBase}/modifier`)}
                className="text-sm font-semibold text-teal-700 hover:text-teal-900
                           px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-100"
              >
                Modifier les créneaux
              </button>
            }
          >
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <InfoCell label="Jours de consultation"
                value={profil.jours_consultation}
                accent="bg-slate-50" />
              <InfoCell label="Horaires"
                value={profil.heure_debut && profil.heure_fin
                  ? `${profil.heure_debut} – ${profil.heure_fin}`
                  : null}
                accent="bg-slate-50" />
              <InfoCell label="Durée par consultation"
                value={profil.duree_consultation ? `${profil.duree_consultation} min` : null}
                accent="bg-slate-50" />
              <InfoCell label="Max patients / jour"
                value={profil.max_patients_jour}
                accent="bg-slate-50" />
              <InfoCell label="Quota total patients"
                value={profil.quota_patients}
                accent="bg-slate-50" />
              <InfoCell label="Téléconsultation"
                value={profil.accepte_video ? 'Oui — vidéo acceptée' : 'Non'}
                accent="bg-slate-50" />
            </div>
          </Section>
        </>
      )}

      {/* ── Actions ──────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
        <button
          onClick={() => navigate(`${profilBase}/mot-de-passe`)}
          className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-gray-200
                     bg-white hover:bg-gray-50 text-gray-700 font-semibold text-sm
                     transition-colors shadow-sm"
        >
          🔐 Changer le mot de passe
        </button>
        <button
          onClick={() => navigate(`${profilBase}/parametres`)}
          className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-gray-200
                     bg-white hover:bg-gray-50 text-gray-700 font-semibold text-sm
                     transition-colors shadow-sm"
        >
          ⚙️ Paramètres
        </button>
      </div>
    </div>
  );
};

export default ProfilPage;
