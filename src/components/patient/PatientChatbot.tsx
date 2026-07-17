import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../../store/auth.store';
import { chatApi, type ChatHistoryItem } from '../../api/chat.api';

type Message = { role: 'user' | 'assistant'; text: string };

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

const WELCOME =
  "Bonjour, je suis votre assistant. Je peux vous aider à utiliser l’application ou répondre à des questions générales. Pour toute question médicale précise, contactez votre cardiologue.";

const conversationsKey = (userId: number) => `hypertrack_chat_conversations_${userId}`;
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const welcomeConv = (): Conversation => ({
  id: newId(),
  title: 'Nouvelle conversation',
  messages: [{ role: 'assistant', text: WELCOME }],
  updatedAt: Date.now(),
});

const PatientChatbot: React.FC = () => {
  const role = useAuthStore((s: { user?: { role?: string } | null }) => s.user?.role);
  const userId = useAuthStore((s) => s.user?.id);

  // Assistant réservé à l’espace patient (double garde : ici + backend /api/patient/chat).
  if (role !== 'patient' || userId == null) return null;

  return <ChatWidget userId={userId} />;
};

const ChatWidget: React.FC<{ userId: number }> = ({ userId }) => {
  const [open, setOpen]             = useState(false);
  const [showList, setShowList]     = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([welcomeConv()]);
  const [activeId, setActiveId]     = useState<string>('');
  const [input, setInput]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const bottomRef                   = useRef<HTMLDivElement>(null);

  // Conversation active
  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];

  // Chargement des conversations persistées (par utilisateur).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(conversationsKey(userId));
      if (raw) {
        const saved = JSON.parse(raw) as Conversation[];
        if (Array.isArray(saved) && saved.length > 0) {
          setConversations(saved);
          setActiveId(saved[0].id);
          return;
        }
      }
    } catch {
      /* illisible : on garde une conversation d’accueil */
    }
    const init = welcomeConv();
    setConversations([init]);
    setActiveId(init.id);
  }, [userId]);

  // Persistance à chaque modification.
  useEffect(() => {
    try {
      localStorage.setItem(conversationsKey(userId), JSON.stringify(conversations));
    } catch {
      /* quota / mode privé */
    }
  }, [conversations, userId]);

  const scrollToBottom = () =>
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);

  // Met à jour la conversation active (messages + titre auto + tri récent en tête).
  const updateActive = useCallback(
    (updater: (c: Conversation) => Conversation) => {
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === activeId);
        if (idx === -1) return prev;
        const updated = updater(prev[idx]);
        const next = [...prev];
        next[idx] = updated;
        // Conversation la plus récente en premier.
        next.sort((a, b) => b.updatedAt - a.updatedAt);
        return next;
      });
    },
    [activeId]
  );

  const startNewConversation = () => {
    const conv = welcomeConv();
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    setShowList(false);
    setError(null);
  };

  const selectConversation = (id: string) => {
    setActiveId(id);
    setShowList(false);
    setError(null);
    setTimeout(scrollToBottom, 60);
  };

  const deleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const conv = welcomeConv();
        setActiveId(conv.id);
        return [conv];
      }
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
  };

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || loading || !active) return;

    setError(null);
    setInput('');

    // Titre auto = premier message utilisateur (tronqué).
    const title = active.title === 'Nouvelle conversation' ? text.slice(0, 40) : active.title;
    const nextMessages: Message[] = [...active.messages, { role: 'user', text }];

    updateActive((c) => ({ ...c, messages: nextMessages, title, updatedAt: Date.now() }));
    setLoading(true);

    const history: ChatHistoryItem[] = nextMessages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({ role: m.role, content: m.text }));

    try {
      const res  = await chatApi.sendMessage(text, history.slice(0, -1));
      const reply = res.data.data?.reply ?? "Réponse indisponible pour le moment.";
      updateActive((c) => ({
        ...c,
        messages: [...c.messages, { role: 'assistant', text: reply }],
        updatedAt: Date.now(),
      }));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Impossible de joindre l’assistant. Réessayez plus tard.';
      updateActive((c) => ({
        ...c,
        messages: [...c.messages, { role: 'assistant', text: msg }],
        updatedAt: Date.now(),
      }));
      setError('Une erreur est survenue. Réessayez.');
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  }, [input, loading, active, updateActive]);

  const messages = active?.messages ?? [];

  return (
    <>
      {/* Bouton flottant bas-droite */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir l’assistant"
          className="fixed bottom-5 right-5 z-[70] w-14 h-14 rounded-full
                     bg-gradient-to-br from-emerald-600 to-teal-700 text-white text-2xl
                     shadow-lg shadow-emerald-900/30 hover:scale-105 active:scale-95
                     transition-transform flex items-center justify-center"
        >
          💬
        </button>
      )}

      {/* Fenêtre de discussion */}
      {open && (
        <div
          role="dialog"
          aria-label="Assistant"
          className="fixed bottom-5 right-5 z-[70] w-[min(22rem,calc(100vw-2.5rem))] h-[min(30rem,calc(100vh-2.5rem))]
                     flex flex-col rounded-2xl bg-white border border-emerald-100 shadow-2xl shadow-emerald-900/15 overflow-hidden"
        >
          {/* En-tête */}
          <div className="flex items-center justify-between gap-2 px-3 py-3 bg-gradient-to-r from-emerald-600 to-teal-700 text-white">
            {showList ? (
              <p className="font-bold text-sm leading-tight truncate">Mes conversations</p>
            ) : (
              <div className="min-w-0">
                <p className="font-bold text-sm leading-tight truncate">Assistant HyperTrack</p>
                <p className="text-[11px] text-white/80 leading-tight">Aide & informations générales</p>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowList((v) => !v)}
                title="Mes conversations"
                aria-label="Mes conversations"
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-base"
              >
                ☰
              </button>
              {!showList && (
                <button
                  type="button"
                  onClick={startNewConversation}
                  title="Nouvelle conversation"
                  aria-label="Nouvelle conversation"
                  className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-base"
                >
                  🔄
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-lg"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Liste des conversations */}
          {showList ? (
            <div className="flex-1 overflow-y-auto bg-emerald-50/40">
              <button
                type="button"
                onClick={startNewConversation}
                className="m-3 w-[calc(100%-1.5rem)] rounded-xl border border-dashed border-emerald-300
                           bg-white text-emerald-700 font-semibold text-sm py-2.5 hover:bg-emerald-50"
              >
                + Nouvelle conversation
              </button>
              <div className="px-2 pb-3 space-y-1">
                {conversations.map((c) => (
                  <div
                    key={c.id}
                    className={[
                      'group flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer',
                      c.id === activeId ? 'bg-emerald-100' : 'hover:bg-emerald-50',
                    ].join(' ')}
                    onClick={() => selectConversation(c.id)}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">{c.title}</p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(c.updatedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })} ·{' '}
                        {c.messages.length} msg
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Supprimer la conversation"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(c.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 text-sm px-1"
                    >
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Historique de la conversation active */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 bg-emerald-50/40">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={[
                        'max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap',
                        msg.role === 'user'
                          ? 'bg-emerald-600 text-white rounded-br-md'
                          : 'bg-white text-slate-800 border border-emerald-100 rounded-bl-md',
                      ].join(' ')}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-emerald-100 rounded-2xl rounded-bl-md px-3.5 py-2.5">
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.2s]" />
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.1s]" />
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" />
                        &nbsp;L’assistant réfléchit…
                      </span>
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {error && (
                <p className="px-3 pb-1 text-[11px] text-red-600">{error}</p>
              )}

              {/* Saisie */}
              <div className="border-t border-emerald-100 bg-white p-2.5 flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), void send())}
                  placeholder="Votre message…"
                  maxLength={1000}
                  disabled={loading}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm
                             focus:outline-none focus:ring-2 focus:ring-emerald-400 disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => void send()}
                  disabled={loading || !input.trim()}
                  className="rounded-xl bg-emerald-600 text-white font-semibold px-3.5 py-2 text-sm
                             hover:bg-emerald-700 disabled:opacity-45 transition-colors"
                >
                  Envoyer
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default PatientChatbot;
