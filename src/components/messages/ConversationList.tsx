import React from 'react';
import type { Conversation } from '../../types/message.types';
import { useCardiologueTheme } from '../../contexts/CardiologueThemeContext';
import TrashIcon from '../ui/TrashIcon';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props {
  conversations:   Conversation[];
  selectedId?:     number;
  onSelect:        (conv: Conversation) => void;
  /** Supprimer la conversation (icône sur chaque ligne) */
  onSupprimerFil?: (conv: Conversation) => void;
  /** Libellé visible + bouton plus large (ex. espace patient) */
  boutonSupprimerExplicite?: boolean;
}

const roleLabels: Record<string, string> = {
  patient:     'Patient',
  medecin:     'Cardiologue',
  cardiologue: 'Cardiologue',
  infirmier:   'Infirmier',
  pharmacien:  'Pharmacien',
  aidant:      'Aidant',
  administrateur: 'Admin',
};

const ConversationList: React.FC<Props> = ({
  conversations, selectedId, onSelect, onSupprimerFil, boutonSupprimerExplicite,
}) => {
  const cardio = useCardiologueTheme();
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center
                      h-full text-center p-8">
        <p className="text-4xl mb-3">💬</p>
        <p className="text-gray-500 font-medium">Aucune conversation</p>
        <p className="text-gray-400 text-sm mt-1">
          Envoyez un message pour commencer
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-50">
      {conversations.map((conv) => {
        const isSelected = selectedId === conv.interlocuteur_id;
        const initiales  =
          `${conv.interlocuteur_prenom[0]}${conv.interlocuteur_nom[0]}`.toUpperCase();
        const distanceTemps = formatDistanceToNow(
          new Date(conv.derniere_date), { locale: fr, addSuffix: true }
        );

        return (
          <div
            key={conv.interlocuteur_id}
            onClick={() => onSelect(conv)}
            className={`flex items-center gap-3 px-4 py-3 cursor-pointer
              transition-colors
              ${isSelected
                ? cardio
                  ? 'bg-teal-50 border-r-2 border-teal-600'
                  : 'bg-blue-50 border-r-2 border-blue-600'
                : 'hover:bg-gray-50'}`}
          >
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className={`w-11 h-11 rounded-full flex items-center
                              justify-center text-white font-semibold text-sm ${cardio ? 'bg-teal-600' : 'bg-blue-600'}`}>
                {initiales}
              </div>
              {conv.non_lus > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500
                                  rounded-full text-white text-xs flex items-center
                                  justify-center font-bold">
                  {conv.non_lus > 9 ? '9+' : conv.non_lus}
                </span>
              )}
            </div>

            {/* Infos */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className={`text-sm truncate
                  ${conv.non_lus > 0 ? 'font-bold text-gray-900' : 'font-medium text-gray-800'}`}>
                  {conv.interlocuteur_prenom} {conv.interlocuteur_nom}
                </p>
                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                  {distanceTemps}
                </span>
              </div>
              <p className={`text-xs font-medium ${cardio ? 'text-teal-600' : 'text-blue-500'}`}>
                {roleLabels[conv.interlocuteur_role] ?? conv.interlocuteur_role}
              </p>
              <p className={`text-xs truncate mt-0.5
                ${conv.non_lus > 0 ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
                {conv.dernier_message}
              </p>
            </div>
            {onSupprimerFil && (
              <button
                type="button"
                title="Supprimer la conversation"
                onClick={e => {
                  e.stopPropagation();
                  onSupprimerFil(conv);
                }}
                className={
                  boutonSupprimerExplicite
                    ? `flex-shrink-0 inline-flex items-center justify-center gap-1.5 px-2.5 py-2
                       rounded-xl border-2 border-red-500 bg-red-50 text-red-900 text-xs font-bold
                       shadow-sm hover:bg-red-100 hover:border-red-600 transition-colors`
                    : `flex-shrink-0 inline-flex items-center justify-center min-h-9 min-w-9
                       rounded-lg border-2 border-red-400 bg-red-50 text-red-800 shadow-sm
                       hover:bg-red-100 hover:border-red-500 transition-colors`
                }
                aria-label="Supprimer la conversation"
              >
                <TrashIcon className="w-4 h-4 shrink-0" />
                {boutonSupprimerExplicite && <span>Supprimer</span>}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ConversationList;