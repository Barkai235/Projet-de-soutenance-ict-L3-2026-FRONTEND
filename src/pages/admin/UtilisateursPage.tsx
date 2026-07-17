import React, { useState, useCallback, useEffect } from 'react';
import { adminApi }          from '../../api/admin.api';
import type { UtilisateurAdmin } from '../../types/admin.types';
import { useAutoRefresh }    from '../../hooks/useAutoRefresh';
import { format }            from 'date-fns';
import { fr }                from 'date-fns/locale';

/* ── Badge rôle ────────────────────────────────────────────── */
const roleCfg: Record<string, { bg: string; text: string; label: string }> = {
  patient:        { bg: 'bg-blue-100',   text: 'text-blue-800',   label: 'Patient'        },
  cardiologue:    { bg: 'bg-violet-100', text: 'text-violet-800', label: 'Cardiologue'    },
  administrateur: { bg: 'bg-rose-100',   text: 'text-rose-800',   label: 'Administrateur' },
};

/* ── Ligne utilisateur ─────────────────────────────────────── */
const UserRow: React.FC<{
  user: UtilisateurAdmin;
  onRefresh: () => void;
}> = ({ user, onRefresh }) => {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    try { await adminApi.toggleActif(user.id); onRefresh(); }
    finally { setToggling(false); }
  };

  const handleDelete = async () => {
    if (!confirm(
      `Supprimer définitivement le compte de ${user.prenom} ${user.nom} ?\nCette action est irréversible.`
    )) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(user.id);
      onRefresh();
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Suppression impossible';
      window.alert(msg);
    } finally {
      setDeleting(false);
    }
  };

  const cfg = roleCfg[user.role_nom] ?? { bg: 'bg-slate-100', text: 'text-slate-600' };
  const dateCreation = format(new Date(user.created_at), 'dd/MM/yyyy', { locale: fr });
  const initiales = `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase();
  const avatarColors = ['bg-blue-500','bg-violet-500','bg-teal-500','bg-rose-500','bg-amber-500','bg-indigo-500'];
  const avatarBg = avatarColors[(user.nom?.charCodeAt(0) ?? 0) % avatarColors.length];

  return (
    <tr className={`border-b border-slate-100 transition-colors hover:bg-slate-50/70
                    ${!user.est_actif ? 'opacity-50' : ''}`}>

      {/* Identité */}
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full ${avatarBg} flex items-center
                           justify-center text-white text-sm font-bold flex-shrink-0`}>
            {initiales || '?'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {user.prenom} {user.nom}
            </p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>
        </div>
      </td>

      {/* Rôle */}
      <td className="px-5 py-3.5">
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full
                          ${cfg.bg} ${cfg.text}`}>
          {cfg.label ?? user.role_nom}
        </span>
      </td>

      {/* Statut */}
      <td className="px-5 py-3.5">
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold
                          px-2.5 py-1 rounded-full
          ${user.est_actif
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'bg-red-50 text-red-700 border border-red-200'}`}>
          <span className={`w-1.5 h-1.5 rounded-full
            ${user.est_actif ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} />
          {user.est_actif ? 'Actif' : 'Inactif'}
        </span>
      </td>

      {/* Activité */}
      <td className="px-5 py-3.5">
        <p className="text-sm font-bold text-slate-700">{user.nb_mesures}</p>
        <p className="text-xs text-slate-400">mesures</p>
        {user.role_nom === 'patient' && user.medecin_nom && (
          <p className="text-xs text-violet-600 font-medium mt-0.5 truncate">
            Dr. {user.medecin_prenom} {user.medecin_nom}
          </p>
        )}
      </td>

      {/* Date inscription */}
      <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
        {dateCreation}
      </td>

      {/* Actions */}
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggle}
            disabled={toggling}
            className={`text-xs px-3 py-1.5 rounded-lg font-semibold border transition-colors
                         disabled:opacity-40
              ${user.est_actif
                ? 'border-red-200 text-red-600 bg-red-50 hover:bg-red-100'
                : 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'}`}
          >
            {toggling ? '…' : user.est_actif ? 'Désactiver' : 'Activer'}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-xs px-3 py-1.5 rounded-lg font-semibold border
                       border-slate-200 text-slate-500 bg-white hover:bg-red-50
                       hover:border-red-200 hover:text-red-600
                       disabled:opacity-40 transition-colors"
          >
            {deleting ? '…' : '✕ Supprimer'}
          </button>
        </div>
      </td>
    </tr>
  );
};

/* ═══════════════════════════════════════════════════════════════
   PAGE PRINCIPALE
═══════════════════════════════════════════════════════════════ */

const ROLES: { value: string; label: string }[] = [
  { value: 'patient',        label: 'Patient'        },
  { value: 'cardiologue',    label: 'Cardiologue'    },
  { value: 'administrateur', label: 'Administrateur' },
];

const UtilisateursPage: React.FC = () => {
  const [users,   setUsers]   = useState<UtilisateurAdmin[]>([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [role,    setRole]    = useState('');
  const [actif,   setActif]   = useState('');

  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (role)          params.role   = role;
      if (actif)         params.actif  = actif;
      const res = await adminApi.getUtilisateurs(params);
      setUsers(res.data.data.users ?? []);
      setTotal(res.data.data.total ?? 0);
    } finally {
      setLoading(false);
    }
  }, [search, role, actif]);

  /* Déclenche le rechargement à chaque changement de filtre */
  useEffect(() => { charger(); }, [charger]);

  /* Polling automatique (refresh périodique + retour onglet + navigation) */
  useAutoRefresh(charger);

  const actifs   = users.filter(u => u.est_actif).length;
  const inactifs = users.filter(u => !u.est_actif).length;

  return (
    <div className="space-y-6 pb-12">

      {/* ══════════ HERO BANNIÈRE ══════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-rose-900
                      rounded-3xl overflow-hidden shadow-2xl">
        <div className="absolute -top-12 -right-12 w-60 h-60 bg-rose-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 left-10 w-44 h-44 bg-slate-700/20 rounded-full blur-2xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />

        <div className="relative px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center
                        justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-rose-400">
                Gestion des accès
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">Utilisateurs</h1>
            <p className="text-sm text-slate-400">
              {total} compte(s) enregistré(s) · activation, désactivation, suppression
            </p>
          </div>

          {/* Compteurs hero */}
          <div className="flex items-center gap-3">
            <div className="bg-rose-500/20 ring-1 ring-rose-500/40 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-black text-rose-200 leading-none">{total}</p>
              <p className="text-[10px] text-rose-400 font-bold uppercase tracking-wider mt-1">Total</p>
            </div>
            <div className="bg-emerald-500/15 ring-1 ring-emerald-500/30 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-black text-emerald-300 leading-none">{actifs}</p>
              <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-1">Actifs</p>
            </div>
            {inactifs > 0 && (
              <div className="bg-red-500/15 ring-1 ring-red-500/30 rounded-2xl px-5 py-3 text-center">
                <p className="text-2xl font-black text-red-300 leading-none">{inactifs}</p>
                <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider mt-1">Inactifs</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ══════════ FILTRES ═══════════════════════════════════ */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-5 py-4">
        <div className="flex flex-wrap gap-3 items-center">
          {/* Barre de recherche */}
          <div className="flex-1 min-w-[200px] relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="Rechercher nom, email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-200
                         focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500
                         bg-slate-50 placeholder-slate-400 transition-all"
            />
          </div>

          {/* Filtre rôle */}
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm
                       text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40
                       focus:border-blue-500 transition-all"
          >
            <option value="">Tous les rôles</option>
            {ROLES.map(r => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>

          {/* Filtre statut */}
          <select
            value={actif}
            onChange={e => setActif(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm
                       text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40
                       focus:border-blue-500 transition-all"
          >
            <option value="">Tous les statuts</option>
            <option value="true">Compte actif</option>
            <option value="false">Compte inactif</option>
          </select>

          {/* Reset */}
          {(search || role || actif) && (
            <button
              onClick={() => { setSearch(''); setRole(''); setActif(''); }}
              className="text-xs font-semibold text-slate-400 hover:text-slate-600
                         px-3 py-2.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              ✕ Effacer
            </button>
          )}
        </div>
      </div>

      {/* ══════════ TABLEAU ═══════════════════════════════════ */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-3">
              <div className="animate-spin w-10 h-10 border-4 border-blue-600
                              border-t-transparent rounded-full mx-auto" />
              <p className="text-sm text-slate-400 font-medium">Chargement des comptes…</p>
            </div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200
                            flex items-center justify-center text-3xl mx-auto mb-4">
              👥
            </div>
            <p className="font-bold text-slate-700">Aucun utilisateur trouvé</p>
            <p className="text-sm text-slate-400 mt-1">
              Modifiez les filtres pour affiner la recherche.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  {['Utilisateur', 'Rôle', 'Statut', 'Activité', 'Inscription', 'Actions'].map(h => (
                    <th key={h}
                        className="px-5 py-3 text-left text-[11px] font-black uppercase
                                   tracking-widest text-slate-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <UserRow key={u.id} user={u} onRefresh={charger} />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pied de tableau */}
        {!loading && users.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
            <p className="text-xs text-slate-400">
              {users.length} résultat(s) affiché(s) sur {total} compte(s) au total
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UtilisateursPage;
