import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationApi }  from '../../api/notification.api';
import type { Notification } from '../../types/message.types';
import { useAutoRefresh }   from '../../hooks/useAutoRefresh';
import { useAuthStore } from '../../store/auth.store';
import { useBadgesRefreshStore } from '../../store/badgesRefresh.store';
import TrashIcon        from '../../components/ui/TrashIcon';
import { LISTE_BULK_SUPPRESSION_MIN } from '../../utils/listeBulkSeuil.utils';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';

/* ── Types & constantes ─────────────────────────────────── */
type Filtre = 'toutes' | 'non_lues' | 'alerte' | 'rappel' | 'message' | 'info';

const typeCfg: Record<string, {
  icon: string; bg: string; border: string; dot: string; label: string;
}> = {
  alerte:   { icon: '🚨', bg: 'bg-red-50',    border: 'border-red-200',    dot: 'bg-red-500',    label: 'Alerte'   },
  critique: { icon: '🔴', bg: 'bg-red-50',    border: 'border-red-200',    dot: 'bg-red-600',    label: 'Critique' },
  rappel:   { icon: '⏰', bg: 'bg-orange-50', border: 'border-orange-200', dot: 'bg-orange-500', label: 'Rappel'   },
  message:  { icon: '💬', bg: 'bg-blue-50',   border: 'border-blue-200',   dot: 'bg-blue-500',   label: 'Message'  },
  info:     { icon: '📋', bg: 'bg-gray-50',   border: 'border-gray-200',   dot: 'bg-gray-400',   label: 'Info'     },
};

const getTypeCfg = (type: string) => typeCfg[type] ?? typeCfg.info;

const groupLabel = (dateStr: string): string => {
  const d = new Date(dateStr);
  if (isToday(d))     return "Aujourd'hui";
  if (isYesterday(d)) return 'Hier';
  return format(d, 'EEEE d MMMM', { locale: fr });
};

/* ── Composant NotifCard ────────────────────────────────── */
const NotifCard: React.FC<{
  notif:       Notification;
  onLire:      (id: number) => void;
  onSupprimer: (id: number) => void;
}> = ({ notif, onLire, onSupprimer }) => {
  const navigate = useNavigate();
  const cfg      = getTypeCfg(notif.type);
  const heure    = format(new Date(notif.created_at), 'HH:mm');

  const handleClick = () => {
    if (!notif.est_lu) onLire(notif.id);
    if (notif.lien)    navigate(notif.lien);
  };

  return (
    <div
      onClick={handleClick}
      className={`relative flex gap-4 p-4 rounded-2xl border transition-all
        ${notif.est_lu
          ? `${cfg.bg} ${cfg.border} opacity-75`
          : `${cfg.bg} ${cfg.border} shadow-sm cursor-pointer hover:shadow-md hover:-translate-y-0.5`
        }`}
    >
      {/* Dot non-lu */}
      {!notif.est_lu && (
        <span className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full ${cfg.dot} ring-2 ring-white`}/>
      )}

      {/* Icône type */}
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                        text-xl flex-shrink-0 bg-white border ${cfg.border}`}>
        {cfg.icon}
      </div>

      {/* Contenu */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <p className={`text-sm font-semibold ${notif.est_lu ? 'text-gray-600' : 'text-gray-900'}`}>
            {notif.titre}
          </p>
          <span className="text-xs text-gray-400 flex-shrink-0">{heure}</span>
        </div>
        <p className="text-sm text-gray-500 mt-0.5 leading-snug line-clamp-2">
          {notif.contenu}
        </p>
        <div className="flex items-center gap-3 mt-2">
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
            ${notif.est_lu
              ? 'bg-gray-100 text-gray-400'
              : `bg-white border ${cfg.border} text-gray-600`}`}>
            {cfg.label}
          </span>
          {notif.lien && (
            <span className="text-xs text-blue-500 font-medium">Voir →</span>
          )}
          <button
            type="button"
            title="Supprimer"
            aria-label="Supprimer la notification"
            onClick={e => { e.stopPropagation(); onSupprimer(notif.id); }}
            className="ml-auto inline-flex items-center justify-center gap-1.5 min-h-9 min-w-9 sm:min-w-0 sm:px-3
                       rounded-lg border-2 border-red-400 bg-red-50 text-red-800 text-xs font-bold shadow-sm
                       hover:bg-red-100 hover:border-red-500 transition-colors"
          >
            <TrashIcon className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Supprimer</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Page principale ────────────────────────────────────── */
const NotificationsPage: React.FC = () => {
  const role = useAuthStore((s) => s.user?.role);
  const bumpBadges = useBadgesRefreshStore((s) => s.bump);
  const isCardiologue = role === 'cardiologue';
  const isAdmin = role === 'administrateur';
  const isPatient = role === 'patient';
  const accentText = isAdmin ? 'text-rose-600' : isCardiologue ? 'text-teal-700' : 'text-emerald-700';
  const accentButton = isAdmin
    ? 'bg-rose-700 hover:bg-rose-800'
    : isCardiologue
      ? 'bg-teal-700 hover:bg-teal-800'
      : 'bg-emerald-700 hover:bg-emerald-800';
  const activeTab = isAdmin
    ? 'bg-rose-700 text-white shadow-sm'
    : isCardiologue
      ? 'bg-teal-700 text-white shadow-sm'
      : 'bg-emerald-700 text-white shadow-sm';

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [nonLues,       setNonLues]       = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState<string | null>(null);
  const [filtre,        setFiltre]        = useState<Filtre>('toutes');

  useEffect(() => {
    if (isPatient && (filtre === 'rappel' || filtre === 'message')) {
      setFiltre('toutes');
    }
  }, [isPatient, filtre]);

  const charger = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await notificationApi.lister();
      setNotifications(res.data.data.notifications);
      setNonLues(res.data.data.total_non_lues);
    } catch {
      setError('Erreur lors du chargement des notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useAutoRefresh(charger);

  const handleLire = async (id: number) => {
    try {
      await notificationApi.marquerLue(id);
      bumpBadges();
      await charger();
    } catch { /* silencieux */ }
  };
  const handleToutLire = async () => {
    try {
      await notificationApi.toutMarquerLues();
      bumpBadges();
      await charger();
    } catch { /* silencieux */ }
  };
  const handleSupprimer = async (id: number) => {
    if (!window.confirm('Supprimer cette notification ?')) return;
    try {
      await notificationApi.supprimer(id);
      bumpBadges();
      await charger();
    } catch { /* silencieux */ }
  };
  const handleToutSupprimer = async () => {
    if (notifications.length === 0) return;
    if (!confirm(`Supprimer les ${notifications.length} notification(s) ?`)) return;
    try {
      await notificationApi.toutSupprimer();
      bumpBadges();
      await charger();
    } catch {
      setError('Erreur lors de la suppression');
    }
  };

  /* Filtres (patient : pas d’onglets Rappels / Messages — gérés ailleurs) */
  const filtres = useMemo(() => {
    const all: { key: Filtre; label: string; icon: string }[] = [
      { key: 'toutes',    label: 'Toutes',    icon: '🔔' },
      { key: 'non_lues',  label: 'Non lues',  icon: '🔵' },
      { key: 'alerte',    label: 'Alertes',   icon: '🚨' },
      { key: 'rappel',    label: 'Rappels',   icon: '⏰' },
      { key: 'message',   label: 'Messages',  icon: '💬' },
      { key: 'info',      label: 'Infos',     icon: '📋' },
    ];
    if (isPatient) {
      return all.filter((f) => f.key !== 'rappel' && f.key !== 'message');
    }
    return all;
  }, [isPatient]);

  const liste = notifications.filter(n => {
    if (filtre === 'toutes')   return true;
    if (filtre === 'non_lues') return !n.est_lu;
    return n.type === filtre || (filtre === 'alerte' && n.type === 'critique');
  });

  const countFor = (f: Filtre) => {
    if (f === 'toutes')   return notifications.length;
    if (f === 'non_lues') return notifications.filter(n => !n.est_lu).length;
    return notifications.filter(n => n.type === f || (f === 'alerte' && n.type === 'critique')).length;
  };

  /* Groupement par date */
  const grouped = liste.reduce<Record<string, Notification[]>>((acc, n) => {
    const label = groupLabel(n.created_at);
    if (!acc[label]) acc[label] = [];
    acc[label].push(n);
    return acc;
  }, {});

  return (
    <div className="w-full space-y-5">
      <div className={`rounded-2xl p-4 text-white shadow-sm ${isAdmin
        ? 'bg-gradient-to-r from-slate-800 to-rose-700'
        : isCardiologue
          ? 'bg-gradient-to-r from-teal-700 to-emerald-900'
          : 'bg-gradient-to-r from-emerald-600 to-teal-800'}`}>
        <p className="text-xs uppercase tracking-widest font-semibold text-white/80">Centre de notifications</p>
        <p className="text-sm mt-1 text-white/90">
          {isPatient
            ? 'Alertes de suivi et informations importantes.'
            : 'Alertes, rappels et messages en temps réel.'}
        </p>
      </div>

      {/* En-tête */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🔔 Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            {loading ? '…' : (
              nonLues > 0
                ? <><span className={`font-semibold ${accentText}`}>{nonLues}</span> non lue(s) · {notifications.length} au total</>
                : <><span className="font-semibold text-green-600">Tout est à jour</span> · {notifications.length} notification(s)</>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {nonLues > 0 && !loading && (
            <button
              onClick={handleToutLire}
              className={`flex items-center gap-2 text-white
                         font-semibold text-sm px-4 py-2 rounded-xl transition-colors shadow-sm ${accentButton}`}
            >
              ✓ Tout marquer comme lu
            </button>
          )}
          {!loading && notifications.length >= LISTE_BULK_SUPPRESSION_MIN && (
            <button
              type="button"
              onClick={handleToutSupprimer}
              className="flex items-center gap-2 bg-white border border-red-200 text-red-700
                         hover:bg-red-50 font-semibold text-sm px-4 py-2 rounded-xl transition-colors shadow-sm"
            >
              <TrashIcon className="w-4 h-4 shrink-0" />
              Tout supprimer
            </button>
          )}
        </div>
      </div>

      {/* Onglets filtres */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {filtres.map(f => {
          const count = countFor(f.key);
          return (
            <button
              key={f.key}
              onClick={() => setFiltre(f.key)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold
                          transition-all whitespace-nowrap flex-shrink-0
                ${filtre === f.key
                  ? activeTab
                  : 'bg-white border border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
            >
              <span>{f.icon}</span>
              {f.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold
                ${filtre === f.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-slate-800 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : liste.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-14 text-center">
          <p className="text-5xl mb-3">🔔</p>
          <p className="text-gray-500 font-semibold">
            {filtre === 'toutes' ? 'Aucune notification' : 'Aucune notification dans cette catégorie'}
          </p>
          <p className="text-gray-400 text-sm mt-1">Vous êtes à jour !</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([label, items]) => (
            <div key={label}>
              {/* Séparateur de date */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1 h-px bg-gray-100"/>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">
                  {label}
                </span>
                <div className="flex-1 h-px bg-gray-100"/>
              </div>

              <div className="space-y-2">
                {items.map(notif => (
                  <NotifCard
                    key={notif.id}
                    notif={notif}
                    onLire={handleLire}
                    onSupprimer={handleSupprimer}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
