import React, { useRef, useState } from 'react';
import { assistantApi } from '../../api/assistant.api';

type Msg = { role: 'user' | 'assistant'; text: string };

const PatientAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      text: 'Bonjour. Posez une question sur les mesures, les rappels, les rendez-vous ou les rapports. En urgence vitale, appelez le 15 ou le 112.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setLoading(true);
    try {
      const res = await assistantApi.sendMessage(text);
      const reply = res.data.data?.reply ?? 'Réponse indisponible pour le moment.';
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: 'Impossible de joindre le serveur. Réessayez plus tard.',
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 min-h-[calc(100vh-10rem)] pb-4">
      <header className="workspace-header border-l-4 border-l-emerald-500 rounded-2xl p-5 bg-white border border-slate-100 shadow-sm">
        <h1 className="workspace-title text-slate-900">Aide &amp; questions</h1>
        <p className="workspace-subtitle text-slate-600 mt-1 text-sm">
          Posez une question sur l’app (mesures, rappels, rendez-vous). Ce n’est pas un avis médical.
        </p>
      </header>

      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-emerald-100/80 shadow-sm overflow-hidden min-h-[420px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={
                  'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ' +
                  (msg.role === 'user'
                    ? 'bg-emerald-600 text-white rounded-br-md'
                    : 'bg-slate-100 text-slate-800 rounded-bl-md')
                }
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <p className="text-xs text-slate-400 px-1">Réponse en cours…</p>
          )}
          <div ref={bottomRef} />
        </div>
        <div className="border-t border-slate-100 p-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), void send())}
            placeholder="Votre message…"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-emerald-400"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => void send()}
            disabled={loading || !input.trim()}
            className="rounded-xl bg-emerald-600 text-white font-semibold px-4 py-2.5 text-sm
                       hover:bg-emerald-700 disabled:opacity-45 transition-colors"
          >
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientAssistantPage;
