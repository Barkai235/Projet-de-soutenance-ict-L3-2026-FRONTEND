import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { messageApi }        from '../../api/message.api';
import { patientsApi }       from '../../api/patients.api';
import { assignationApi }    from '../../api/assignation.api';
import { useAuthStore }      from '../../store/auth.store';
import type { Conversation } from '../../types/message.types';
import ConversationList      from '../../components/messages/ConversationList';
import ConversationView      from '../../components/messages/ConversationView';
import TrashIcon             from '../../components/ui/TrashIcon';
import { useAutoRefresh }    from '../../hooks/useAutoRefresh';
import { useBadgesRefreshStore } from '../../store/badgesRefresh.store';
import CardiologueSectionHero from '../../components/cardiologue/CardiologueSectionHero';
import { SuiviWorkflowBanner } from '../../components/ui/SuiviWorkflowBanner';
import { LISTE_BULK_SUPPRESSION_MIN } from '../../utils/listeBulkSeuil.utils';

/* ── Types ───────────────────────────────────────────────── */
interface PatientOption {
  id:              number;
  nom:             string;
  prenom:          string;
  numero_dossier:  string;
  est_mon_patient: number;
}

interface CardiologueOption {
  id:         number;
  nom:        string;
  prenom:     string;
  specialite: string;
  hopital?:   string;
  est_mon_cardiologue?: boolean;
}

/* ── Helpers ─────────────────────────────────────────────── */
const AVATAR_COLORS = [
  'bg-teal-500', 'bg-emerald-600', 'bg-cyan-600', 'bg-sky-500',
  'bg-teal-600', 'bg-slate-500', 'bg-emerald-500', 'bg-cyan-500',
];
const avatarColor = (name: string) =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

/* ── Picker patients (cardiologue) ───────────────────────── */
const PatientPicker: React.FC<{
  onSelect: (p: PatientOption) => void;
  onClose:  () => void;
}> = ({ onSelect, onClose }) => {
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [search,   setSearch]   = useState('');
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    patientsApi.lister()
      .then(r => setPatients(r.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtres = search
    ? patients.filter(p =>
        `${p.prenom} ${p.nom} ${p.numero_dossier}`
          .toLowerCase().includes(search.toLowerCase())
      )
    : patients;

  const mes = filtres;
  const autres: PatientOption[] = [];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col
                      max-h-[80vh]">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900">Nouveau message</h3>
            <p className="text-xs text-gray-400 mt-0.5">Choisissez un patient</p>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500
                       flex items-center justify-center transition-colors text-sm font-bold">
            ✕
          </button>
        </div>
        <div className="px-4 py-3 border-b border-gray-100">
          <input
            autoFocus type="text" value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="🔍  Rechercher un patient…"
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-teal-400 bg-gray-50
                       placeholder-gray-400"
          />
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="w-7 h-7 border-4 border-teal-600 border-t-transparent
                              rounded-full animate-spin"/>
            </div>
          ) : filtres.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">Aucun patient trouvé</div>
          ) : (
            <div className="py-2">
              {mes.length > 0 && (
                <>
                  <p className="px-4 py-2 text-xs font-bold text-teal-800 uppercase
                                tracking-widest bg-teal-50">
                    Mes patients
                  </p>
                  {mes.map(p => (
                    <button key={p.id} onClick={() => onSelect(p)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-purple-50
                                 transition-colors text-left">
                      <div className={`w-9 h-9 rounded-full ${avatarColor(p.nom)} flex items-center
                                       justify-center text-white font-bold text-sm flex-shrink-0`}>
                        {p.prenom[0]}{p.nom[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 capitalize">
                          {p.prenom.toLowerCase()} {p.nom.toUpperCase()}
                        </p>
                        <p className="text-xs text-gray-400 font-mono">#{p.numero_dossier}</p>
                      </div>
                      <span className="ml-auto text-gray-300 text-sm">→</span>
                    </button>
                  ))}
                </>
              )}
              {autres.length > 0 && (
                <>
                  <p className="px-4 py-2 text-xs font-bold text-gray-400 uppercase
                                tracking-widest bg-gray-50">
                    Autres patients
                  </p>
                  {autres.map(p => (
                    <button key={p.id} onClick={() => onSelect(p)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50
                                 transition-colors text-left">
                      <div className={`w-9 h-9 rounded-full ${avatarColor(p.nom)} flex items-center
                                       justify-center text-white font-bold text-sm flex-shrink-0`}>
                        {p.prenom[0]}{p.nom[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 capitalize">
                          {p.prenom.toLowerCase()} {p.nom.toUpperCase()}
                        </p>
                        <p className="text-xs text-gray-400 font-mono">#{p.numero_dossier}</p>
                      </div>
                      <span className="ml-auto text-gray-300 text-sm">→</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ── Page Messagerie ─────────────────────────────────────── */
const MessagesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate       = useNavigate();
  const avecParam      = searchParams.get('avec');
  const { user }       = useAuthStore();
  const isCardiologue  = user?.role === 'cardiologue';
  const isPatient      = user?.role === 'patient';

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected,      setSelected]      = useState<Conversation | null>(null);
  const [totalNonLus,   setTotalNonLus]   = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [showPicker,    setShowPicker]    = useState(false);
  /** Patient : cardiologue assigné (null = aucun, undefined = chargement) */
  const [monCardioPatient, setMonCardioPatient] = useState<CardiologueOption | null | undefined>(
    isPatient ? undefined : null
  );


  useEffect(() => {
    if (!isPatient) {
      setMonCardioPatient(null);
      return;
    }
    assignationApi
      .monCardiologue()
      .then(res => {
        const d = res.data.data as
          | { id: number; nom: string; prenom: string; specialite?: string; hopital?: string }
          | null
          | undefined;
        if (!d) {
          setMonCardioPatient(null);
          return;
        }
        setMonCardioPatient({
          id: d.id,
          nom: d.nom,
          prenom: d.prenom,
          specialite: d.specialite ?? 'Cardiologie',
          hopital: d.hopital,
          est_mon_cardiologue: true,
        });
      })
      .catch(() => setMonCardioPatient(null));
  }, [isPatient]);

  /* Empêcher ?avec=id vers un cardiologue autre que l’assigné */
  useEffect(() => {
    if (!isPatient || !avecParam || monCardioPatient === undefined) return;
    const wanted = Number(avecParam);
    if (Number.isNaN(wanted)) return;
    if (monCardioPatient && monCardioPatient.id !== wanted) {
      navigate('/messages', { replace: true });
    }
  }, [isPatient, avecParam, monCardioPatient, navigate]);

  /* Lien /messages?avec=<id> : ouvrir le fil avec le cardiologue assigné même sans historique */
  useEffect(() => {
    if (!isPatient || !avecParam || selected) return;
    const wanted = Number(avecParam);
    if (Number.isNaN(wanted)) return;
    if (monCardioPatient === undefined) return;
    if (monCardioPatient && wanted !== monCardioPatient.id) return;
    const conv = conversations.find(c => c.interlocuteur_id === wanted);
    if (conv) {
      setSelected(conv);
      return;
    }
    if (monCardioPatient && wanted === monCardioPatient.id) {
      setSelected({
        interlocuteur_id:     monCardioPatient.id,
        interlocuteur_nom:    monCardioPatient.nom,
        interlocuteur_prenom: monCardioPatient.prenom,
        interlocuteur_photo:  '',
        interlocuteur_role:   'cardiologue',
        dernier_message:      '',
        derniere_date:        new Date().toISOString(),
        non_lus:              0,
      });
    }
  }, [isPatient, avecParam, conversations, monCardioPatient, selected]);

  const bumpBadges = useBadgesRefreshStore(s => s.bump);

  const charger = useCallback(async () => {
    try {
      const res = await messageApi.getConversations();
      const { conversations: convs, total_non_lus } = res.data.data;
      setConversations(convs);
      setTotalNonLus(total_non_lus);
      if (avecParam && !selected) {
        const conv = convs.find(
          (c: Conversation) => c.interlocuteur_id === Number(avecParam)
        );
        if (conv) setSelected(conv);
      }
    } finally {
      setLoading(false);
    }
  }, [avecParam, selected]);

  const rafraichirMessagerieEtBadges = useCallback(() => {
    bumpBadges();
    void charger();
  }, [bumpBadges, charger]);

  useAutoRefresh(charger);

  const handleSupprimerFil = async (conv: Conversation) => {
    if (!window.confirm(
      `Supprimer toute la conversation avec ${conv.interlocuteur_prenom} ${conv.interlocuteur_nom} ?`
    )) return;
    try {
      await messageApi.supprimerFil(conv.interlocuteur_id);
      if (selected?.interlocuteur_id === conv.interlocuteur_id) setSelected(null);
      bumpBadges();
      await charger();
    } catch { /* silencieux */ }
  };

  const handleSupprimerTout = async () => {
    if (conversations.length === 0) return;
    if (!window.confirm(
      `Supprimer les ${conversations.length} conversations ? Cette action est irréversible.`
    )) return;
    try {
      await messageApi.supprimerTout();
      setSelected(null);
      bumpBadges();
      await charger();
    } catch { /* silencieux */ }
  };

  /* Patient : sélectionner un cardiologue */
  const handleSelectCardiologue = (c: CardiologueOption) => {
    setShowPicker(false);
    setSelected({
      interlocuteur_id:     c.id,
      interlocuteur_nom:    c.nom,
      interlocuteur_prenom: c.prenom,
      interlocuteur_photo:  '',
      interlocuteur_role:   'cardiologue',
      dernier_message:      '',
      derniere_date:        new Date().toISOString(),
      non_lus:              0,
    });
  };

  /* Cardiologue : sélectionner un patient */
  const handleSelectPatient = (p: PatientOption) => {
    setShowPicker(false);
    setSelected({
      interlocuteur_id:     p.id,
      interlocuteur_nom:    p.nom,
      interlocuteur_prenom: p.prenom,
      interlocuteur_photo:  '',
      interlocuteur_role:   'patient',
      dernier_message:      '',
      derniere_date:        new Date().toISOString(),
      non_lus:              0,
    });
  };

  const ouvrirEcriturePatient = () => {
    if (monCardioPatient === undefined) return;
    if (monCardioPatient) {
      handleSelectCardiologue(monCardioPatient);
      return;
    }
    navigate('/trouver-cardiologue');
  };

  const accentCls = isCardiologue
    ? 'bg-teal-600 hover:bg-teal-700'
    : 'bg-emerald-600 hover:bg-emerald-700';

  const pickerBtnCls = isCardiologue
    ? 'border-teal-200 text-teal-700 hover:bg-teal-50 hover:border-teal-400'
    : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-400';
  const shellCls = isCardiologue
    ? 'border-teal-200/90 bg-teal-50/30'
    : 'border-emerald-200/90 bg-emerald-50/35';

  return (
    <>
      {isCardiologue && <CardiologueSectionHero variant="messages" compact />}

      {isCardiologue && (
        <div
          className="mb-4 rounded-2xl border border-teal-200/90 bg-teal-50/70 px-4 py-3 text-xs
                     text-teal-950 shadow-sm max-w-6xl mx-auto w-full"
        >
          <p className="font-semibold">Messagerie réservée aux patients suivis</p>
          <p className="mt-1 text-teal-900/90 leading-relaxed">
            Vous ne pouvez écrire qu’aux patients dont vous avez accepté la demande d’assignation (liste « Patients » ou
            sélecteur ci-contre). Avant acceptation, aucun échange par message n’est possible.
          </p>
        </div>
      )}

      {isPatient && monCardioPatient === null && (
        <SuiviWorkflowBanner variant="patient-messages-bloque" className="mb-4" />
      )}
      {isPatient && monCardioPatient && (
        <div
          className="mb-4 rounded-2xl border border-emerald-200/90 bg-emerald-50/70 px-4 py-3 text-xs
                     text-emerald-950 shadow-sm"
        >
          <p className="font-semibold">Échange réservé à votre cardiologue assigné</p>
          <p className="mt-1 text-emerald-900/90 leading-relaxed">
            Vous ne pouvez écrire qu’à{' '}
            <strong>
              Dr. {monCardioPatient.prenom} {monCardioPatient.nom}
            </strong>
            . Aucun message vers un autre cardiologue n’est possible.
          </p>
        </div>
      )}

      {/* Modal sélecteur */}
      {showPicker && isCardiologue && (
        <PatientPicker
          onSelect={handleSelectPatient}
          onClose={() => setShowPicker(false)}
        />
      )}

      <div
        className={`flex ${isPatient ? 'w-full' : 'max-w-6xl mx-auto'} bg-white rounded-2xl overflow-hidden shadow-lg border ${shellCls}
          ${isCardiologue ? 'h-[min(72vh,640px)] min-h-[420px]' : 'h-[calc(100vh-80px)]'}`}
      >

        {/* ── Panneau gauche ───────────────────────────── */}
        <div className={`w-80 flex-shrink-0 border-r flex flex-col ${isCardiologue ? 'border-teal-100' : 'border-emerald-100'}`}>

          {/* Header */}
          <div className={`px-4 py-4 border-b ${isCardiologue ? 'border-teal-100 bg-teal-50/40' : 'border-emerald-100 bg-emerald-50/45'}`}>
            <div className="flex items-center justify-between mb-3">
              <h1 className={`text-lg font-bold ${isCardiologue ? 'text-teal-950' : 'text-emerald-950'}`}>💬 Messages</h1>
              <div className="flex items-center gap-2 flex-wrap justify-end">
                {conversations.length >= LISTE_BULK_SUPPRESSION_MIN && (
                  <button
                    type="button"
                    onClick={handleSupprimerTout}
                    className="inline-flex items-center gap-1 rounded-lg border-2 border-red-400 bg-red-50
                               px-2.5 py-1.5 text-[11px] font-bold text-red-900 shadow-sm
                               hover:bg-red-100"
                  >
                    <TrashIcon className="w-3.5 h-3.5 shrink-0" />
                    Tout suppr.
                  </button>
                )}
                {totalNonLus > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5
                                   rounded-full font-bold">
                    {totalNonLus}
                  </span>
                )}
                <button
                  onClick={() => (isPatient ? ouvrirEcriturePatient() : setShowPicker(true))}
                  title="Nouveau message"
                  disabled={isPatient && monCardioPatient === undefined}
                  className={`w-8 h-8 rounded-xl text-white flex items-center justify-center
                              transition-colors text-sm font-bold shadow-sm ${accentCls}
                              disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  ✏️
                </button>
              </div>
            </div>

            {/* Bouton picker selon rôle */}
            <button
              onClick={() => (isPatient ? ouvrirEcriturePatient() : setShowPicker(true))}
              disabled={isPatient && monCardioPatient === undefined}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl
                         border border-dashed text-sm font-medium transition-all ${pickerBtnCls}
                         disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <span className="text-base">
                {isCardiologue ? '👤' : '🫀'}
              </span>
              {isCardiologue
                ? 'Écrire à un patient…'
                : monCardioPatient
                  ? 'Écrire à mon cardiologue…'
                  : 'Écrire (assignation requise)…'}
            </button>
          </div>

          {/* Liste conversations */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center pt-8">
                <div className={`animate-spin w-6 h-6 border-4 border-t-transparent
                                 rounded-full ${isCardiologue ? 'border-teal-600' : 'border-emerald-600'}`}/>
              </div>
            ) : (
              <ConversationList
                conversations={conversations}
                selectedId={selected?.interlocuteur_id}
                onSelect={conv => setSelected(conv)}
                onSupprimerFil={handleSupprimerFil}
                boutonSupprimerExplicite={isPatient}
              />
            )}
          </div>
        </div>

        {/* ── Panneau droit ────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0">
          {selected ? (
            <ConversationView
              conversation={selected}
              onMessageSent={rafraichirMessagerieEtBadges}
              onConversationLue={rafraichirMessagerieEtBadges}
              onFilDeleted={() => setSelected(null)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full
                            text-center p-8 bg-gray-50">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center
                               text-4xl mb-5 shadow-lg
                               ${isCardiologue
                                 ? 'bg-gradient-to-br from-teal-600 to-emerald-900'
                                 : 'bg-gradient-to-br from-emerald-600 to-teal-800'}`}>
                💬
              </div>
              <h2 className="text-xl font-bold text-gray-700">
                Sélectionnez une conversation
              </h2>
              <p className="text-gray-400 text-sm mt-2 max-w-xs">
                {isCardiologue
                  ? 'Choisissez une conversation ou cliquez sur « Écrire à un patient… » (patients assignés uniquement).'
                  : monCardioPatient
                    ? 'Choisissez une conversation existante ou écrivez à votre cardiologue assigné.'
                    : 'Après acceptation de votre demande de suivi, vous pourrez écrire à votre cardiologue ici.'}
              </p>
              <button
                onClick={() => (isPatient ? ouvrirEcriturePatient() : setShowPicker(true))}
                disabled={isPatient && monCardioPatient === undefined}
                className={`mt-6 flex items-center gap-2 px-5 py-2.5 text-white
                           font-semibold rounded-xl transition-colors text-sm ${accentCls}
                           disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isCardiologue
                  ? '👤 Écrire à un patient'
                  : monCardioPatient
                    ? '🫀 Écrire à mon cardiologue'
                    : '🫀 Trouver un cardiologue pour écrire'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MessagesPage;
