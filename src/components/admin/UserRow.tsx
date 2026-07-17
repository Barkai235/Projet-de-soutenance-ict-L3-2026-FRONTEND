import React, { useState } from 'react';
import type { UtilisateurAdmin } from '../../types/admin.types';
import { adminApi }         from '../../api/admin.api';
import TrashIcon            from '../ui/TrashIcon';
import { format }           from 'date-fns';
import { fr }               from 'date-fns/locale';

interface Props {
  user:      UtilisateurAdmin;
  onRefresh: () => void;
}

const roleColors: Record<string, string> = {
  patient:       'bg-blue-100 text-blue-800',
  medecin:       'bg-green-100 text-green-800',
  cardiologue:   'bg-purple-100 text-purple-800',
  infirmier:     'bg-teal-100 text-teal-800',
  pharmacien:    'bg-orange-100 text-orange-800',
  administrateur:'bg-red-100 text-red-800',
  aidant:        'bg-gray-100 text-gray-700',
};

const UserRow: React.FC<Props> = ({ user, onRefresh }) => {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    try {
      await adminApi.toggleActif(user.id);
      onRefresh();
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(
      `Supprimer définitivement le compte de ${user.prenom} ${user.nom} ? Cette action est irréversible.`
    )) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(user.id);
      onRefresh();
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e
        && e.response && typeof e.response === 'object' && 'data' in e.response
        && e.response.data && typeof e.response.data === 'object' && 'message' in e.response.data
        ? String((e.response.data as { message?: string }).message)
        : 'Suppression impossible';
      window.alert(msg);
    } finally {
      setDeleting(false);
    }
  };

  const dateCreation = format(new Date(user.created_at), 'dd/MM/yy', { locale: fr });

  return (
    <tr className={`hover:bg-gray-50 transition-colors ${!user.est_actif ? 'opacity-50' : ''}`}>

      {/* Identité */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center
                          justify-center text-white text-sm font-bold flex-shrink-0">
            {user.prenom?.[0]}{user.nom?.[0]}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {user.prenom} {user.nom}
            </p>
            <p className="text-xs text-gray-400">{user.email}</p>
          </div>
        </div>
      </td>

      {/* Rôle */}
      <td className="px-4 py-3">
        <span className={`text-xs px-2 py-1 rounded-full font-semibold
          ${roleColors[user.role_nom] ?? 'bg-gray-100 text-gray-700'}`}>
          {user.role_nom}
        </span>
      </td>

      {/* Statut */}
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold
          px-2 py-1 rounded-full
          ${user.est_actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {user.est_actif ? '● Actif' : '● Inactif'}
        </span>
      </td>

      {/* Stats */}
      <td className="px-4 py-3 text-xs text-gray-500">
        <p>{user.nb_mesures} mesures</p>
        {user.role_nom === 'patient' && user.medecin_nom && (
          <p className="text-blue-500 font-medium">
            Dr. {user.medecin_prenom} {user.medecin_nom}
          </p>
        )}
      </td>

      {/* Date */}
      <td className="px-4 py-3 text-xs text-gray-400">
        {dateCreation}
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleToggle}
            disabled={toggling}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium
              transition-colors disabled:opacity-50
              ${user.est_actif
                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
          >
            {toggling ? '…' : user.est_actif ? 'Désactiver' : 'Activer'}
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-xs px-3 py-1.5 rounded-lg font-semibold
                       bg-red-600 text-white hover:bg-red-700
                       disabled:opacity-50 transition-colors flex items-center gap-1"
          >
            {deleting ? (
              <>⏳ Suppression…</>
            ) : (
              <>
                <TrashIcon className="w-3.5 h-3.5 shrink-0" />
                Supprimer
              </>
            )}
          </button>
        </div>
      </td>
    </tr>
  );
};

export default UserRow;
