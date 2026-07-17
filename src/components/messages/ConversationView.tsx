import React, { useEffect, useRef, useState } from 'react';
import type { Message, Conversation } from '../../types/message.types';
import { useAuthStore }          from '../../store/auth.store';
import { messageApi }            from '../../api/message.api';
import TrashIcon                 from '../ui/TrashIcon';
import { format }                from 'date-fns';
import { fr }                    from 'date-fns/locale';

interface Props {
  conversation: Conversation;
  onMessageSent?: () => void;
  /** Après premier chargement réussi : le serveur marque les messages comme lus — rafraîchir badges / liste. */
  onConversationLue?: () => void;
  /** Après suppression de toute la conversation (retour liste) */
  onFilDeleted?: () => void;
}

const ConversationView: React.FC<Props> = ({
  conversation, onMessageSent, onConversationLue, onFilDeleted,
}) => {
  const { user }    = useAuthStore();
  const isCardiologue = user?.role === 'cardiologue';
  const bottomRef   = useRef<HTMLDivElement>(null);
  const lectureSignaleePour = useRef<number | null>(null);
  const [messages,  setMessages]  = useState<Message[]>([]);
  const [contenu,   setContenu]   = useState('');
  const [loading,   setLoading]   = useState(true);
  const [sending,   setSending]   = useState(false);

  React.useEffect(() => {
    lectureSignaleePour.current = null;
  }, [conversation.interlocuteur_id]);

  const chargerMessages = React.useCallback(async (initial = false) => {
    if (initial) setLoading(true);
    try {
      const res = await messageApi.getConversation(conversation.interlocuteur_id);
      setMessages(res.data.data);
      if (
        initial &&
        onConversationLue &&
        lectureSignaleePour.current !== conversation.interlocuteur_id
      ) {
        lectureSignaleePour.current = conversation.interlocuteur_id;
        onConversationLue();
      }
    } finally {
      if (initial) setLoading(false);
    }
  }, [conversation.interlocuteur_id, onConversationLue]);

  useEffect(() => {
    chargerMessages(true);
    // Rafraîchit les messages toutes les 5s (chat en quasi-temps réel)
    const id = setInterval(() => chargerMessages(false), 5_000);
    return () => clearInterval(id);
  }, [chargerMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleEnvoyer = async () => {
    if (!contenu.trim() || sending) return;
    setSending(true);
    try {
      const res = await messageApi.envoyer(
        conversation.interlocuteur_id, contenu.trim()
      );
      setMessages(prev => [...prev, res.data.data]);
      setContenu('');
      onMessageSent?.();
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEnvoyer();
    }
  };

  const handleSupprimerFil = async () => {
    if (!window.confirm('Supprimer toute la conversation avec cette personne ?')) return;
    try {
      await messageApi.supprimerFil(conversation.interlocuteur_id);
      onFilDeleted?.();
      onMessageSent?.();
    } catch { /* silencieux */ }
  };

  const handleSupprimerMessage = async (messageId: number) => {
    if (!window.confirm('Supprimer ce message ?')) return;
    try {
      await messageApi.supprimerMessage(messageId);
      setMessages(prev => prev.filter(m => m.id !== messageId));
      onMessageSent?.();
    } catch { /* silencieux */ }
  };

  const initiales =
    `${conversation.interlocuteur_prenom[0]}${conversation.interlocuteur_nom[0]}`.toUpperCase();

  return (
    <div className="flex flex-col h-full">
      {/* Header conversation */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100
                      bg-white">
        <div className={`w-10 h-10 rounded-full ${isCardiologue ? 'bg-teal-600' : 'bg-emerald-600'} flex items-center
                        justify-center text-white font-semibold text-sm`}>
          {initiales}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900">
            {conversation.interlocuteur_prenom} {conversation.interlocuteur_nom}
          </p>
          <p className={`text-xs capitalize ${isCardiologue ? 'text-teal-600' : 'text-emerald-600'}`}>
            {conversation.interlocuteur_role}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSupprimerFil}
          className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-xl border-2 border-red-500
                     bg-red-50 px-3 py-2 text-xs font-bold text-red-900 shadow-sm
                     hover:bg-red-100 hover:border-red-600 transition-colors"
        >
          <TrashIcon className="w-4 h-4 shrink-0" />
          Supprimer la conversation
        </button>
      </div>

      {/* Zone messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-gray-50">
        {loading ? (
          <div className="flex justify-center pt-8">
            <div className={`animate-spin w-6 h-6 border-4 ${isCardiologue ? 'border-teal-600' : 'border-emerald-600'}
                            border-t-transparent rounded-full`}/>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center pt-8">
            <p className="text-gray-400 text-sm">
              Démarrez la conversation !
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.expediteur_id === user?.id;
            const heure  = format(
              new Date(msg.created_at), 'HH:mm', { locale: fr }
            );
            const bubbleMine = isCardiologue ? 'bg-teal-600' : 'bg-emerald-600';
            const timeMine   = isCardiologue ? 'text-teal-100' : 'text-emerald-100';

            return (
              <div
                key={msg.id}
                className={`flex flex-col gap-1.5 max-w-[85%] ${isMine ? 'self-end items-end' : 'self-start items-start'}`}
              >
                <div className={`rounded-2xl px-4 py-2.5 shadow-sm
                  ${isMine
                    ? `${bubbleMine} text-white rounded-br-sm`
                    : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100'}`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.contenu}
                  </p>
                  <div className={`flex items-center gap-1 mt-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <span className={`text-xs ${isMine ? timeMine : 'text-gray-400'}`}>
                      {heure}
                    </span>
                    {isMine && (
                      <span className={`text-xs ${timeMine}`}>
                        {msg.est_lu ? '✓✓' : '✓'}
                      </span>
                    )}
                  </div>
                </div>
                {isMine && (
                  <button
                    type="button"
                    title="Supprimer ce message"
                    onClick={() => handleSupprimerMessage(msg.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50
                               px-2.5 py-1 text-[11px] font-bold text-red-800 shadow-sm
                               hover:bg-red-100 hover:border-red-400 transition-colors"
                    aria-label="Supprimer ce message"
                  >
                    <TrashIcon className="w-3.5 h-3.5 shrink-0" />
                    Supprimer ce message
                  </button>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Zone saisie */}
      <div className="px-4 py-3 bg-white border-t border-gray-100">
        <div className="flex items-end gap-2">
          <textarea
            value={contenu}
            onChange={e => setContenu(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Écrire un message... (Entrée pour envoyer)"
            rows={1}
            className={`flex-1 resize-none rounded-xl border border-gray-200
                       px-4 py-3 text-sm focus:outline-none focus:ring-2
                       bg-gray-50 max-h-32 ${isCardiologue ? 'focus:ring-teal-400' : 'focus:ring-emerald-400'}`}
            style={{ height: 'auto' }}
          />
          <button
            onClick={handleEnvoyer}
            disabled={!contenu.trim() || sending}
            className={`flex-shrink-0 w-10 h-10 ${isCardiologue ? 'bg-teal-600 hover:bg-teal-700' : 'bg-emerald-600 hover:bg-emerald-700'} rounded-xl
                       flex items-center justify-center text-white
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-colors`}
          >
            {sending ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent
                              rounded-full animate-spin"/>
            ) : (
              <svg className="w-5 h-5 rotate-90" fill="currentColor" viewBox="0 0 24 24">
                <path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/>
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConversationView;