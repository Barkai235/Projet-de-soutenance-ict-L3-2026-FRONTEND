import React from 'react';
import type { Notification } from '../../types/message.types';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props {
  notification: Notification;
  onLire?:      (id: number) => void;
  onSupprimer?: (id: number) => void;
}

const typeConfig = {
  critique: { icon: '🚨', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-800' },
  alerte:   { icon: '⚠️',  bg: 'bg-red-50',    border: 'border-red-200',    text: 'text-red-800' },
  message:  { icon: '💬',  bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-800' },
  rappel:   { icon: '⏰',  bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800' },
  info:     { icon: 'ℹ️',  bg: 'bg-gray-50',   border: 'border-gray-200',   text: 'text-gray-800' },
};

const NotificationItem: React.FC<Props> = ({
  notification, onLire, onSupprimer
}) => {
  const config = typeConfig[notification.type] ?? typeConfig.info;
  const temps  = formatDistanceToNow(
    new Date(notification.created_at), { locale: fr, addSuffix: true }
  );

  return (
    <div className={`rounded-xl border p-4 transition-all
      ${config.bg} ${config.border}
      ${!notification.est_lu ? 'shadow-sm' : 'opacity-70'}`}>

      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">{config.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className={`text-sm font-semibold leading-tight ${config.text}`}>
              {notification.titre}
            </p>
            {!notification.est_lu && (
              <span className="w-2 h-2 bg-blue-500 rounded-full
                               flex-shrink-0 mt-1"/>
            )}
          </div>
          {notification.contenu && (
            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
              {notification.contenu}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-2">{temps}</p>
        </div>
      </div>

      <div className="flex gap-3 mt-3 justify-end">
        {!notification.est_lu && onLire && (
          <button
            onClick={() => onLire(notification.id)}
            className="text-xs text-blue-600 hover:underline font-medium"
          >
            Marquer comme lu
          </button>
        )}
        {onSupprimer && (
          <button
            onClick={() => onSupprimer(notification.id)}
            className="text-xs text-red-500 hover:underline"
          >
            Supprimer
          </button>
        )}
      </div>
    </div>
  );
};

export default NotificationItem;