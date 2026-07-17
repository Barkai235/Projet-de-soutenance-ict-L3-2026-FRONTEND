import React, { useCallback, useEffect, useState } from 'react';
import { disponibilitesApi, type SlotDispo } from '../../api/disponibilites.api';
import { useToast } from '../../contexts/ToastContext';

const JOURS = [
  { val: 1, label: 'Lundi', short: 'Lun', weekend: false },
  { val: 2, label: 'Mardi', short: 'Mar', weekend: false },
  { val: 3, label: 'Mercredi', short: 'Mer', weekend: false },
  { val: 4, label: 'Jeudi', short: 'Jeu', weekend: false },
  { val: 5, label: 'Vendredi', short: 'Ven', weekend: false },
  { val: 6, label: 'Samedi', short: 'Sam', weekend: true },
  { val: 7, label: 'Dimanche', short: 'Dim', weekend: true },
];

interface SlotLocal extends SlotDispo {
  _key: number;
}

let _kc = 0;
const newKey = () => ++_kc;

const dureeMin = (debut: string, fin: string): number => {
  const [h1, m1] = debut.split(':').map(Number);
  const [h2, m2] = fin.split(':').map(Number);
  return (h2 * 60 + m2) - (h1 * 60 + m1);
};

const formatDuree = (min: number) =>
  min <= 0
    ? '—'
    : min < 60
      ? `${min} min`
      : `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}`;

/**
 * Planning hebdomadaire (créneaux API /disponibilites).
 * Utilisé depuis la page « Modifier le profil » du cardiologue.
 */
const DisponibilitesConsultationEditor: React.FC = () => {
  const toast = useToast();
  const [slots, setSlots] = useState<SlotLocal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const charger = useCallback(() => {
    setLoading(true);
    disponibilitesApi
      .lister()
      .then(r => {
        const data: SlotDispo[] = r.data.data ?? [];
        setSlots(data.map(s => ({ ...s, _key: newKey() })));
        setDirty(false);
      })
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    void charger();
  }, [charger]);

  const ajouterSlot = (jour_semaine: number) => {
    setSlots(prev => [
      ...prev,
      { _key: newKey(), jour_semaine, heure_debut: '08:00', heure_fin: '12:00', est_actif: true },
    ]);
    setDirty(true);
  };

  const supprimerSlot = (key: number) => {
    setSlots(prev => prev.filter(s => s._key !== key));
    setDirty(true);
  };

  const modifierSlot = (key: number, field: keyof SlotDispo, value: string | boolean) => {
    setSlots(prev => prev.map(s => (s._key === key ? { ...s, [field]: value } : s)));
    setDirty(true);
  };

  const sauvegarder = async () => {
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const payload = slots.map(({ _key: _ignored, id: _id, ...rest }) => ({
        jour_semaine: Number(rest.jour_semaine),
        heure_debut: String(rest.heure_debut).slice(0, 8),
        heure_fin: String(rest.heure_fin).slice(0, 8),
        est_actif: Boolean(rest.est_actif),
      }));
      await disponibilitesApi.sauvegarder(payload);
      toast.success('Disponibilités enregistrées. Les patients voient le résumé mis à jour.');
      setSuccess('Disponibilités sauvegardées.');
      setDirty(false);
      charger();
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        (e instanceof Error ? e.message : null) ??
        'Erreur lors de la sauvegarde.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const joursActifs = JOURS.filter(j =>
    slots.some(s => s.jour_semaine === j.val && s.est_actif)
  ).length;
  const totalSlots = slots.filter(s => s.est_actif).length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 leading-relaxed">
        Ces créneaux servent à la prise de rendez-vous et au résumé visible par les patients (jours et plage
        horaire indicative).
      </p>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Résumé</p>
          <p className="text-sm text-slate-700">
            {loading ? (
              '…'
            ) : (
              <>
                <span className="font-semibold text-teal-700">{joursActifs}</span> jour(s) actif(s)
                <span className="mx-1 text-slate-300">·</span>
                <span className="font-semibold text-slate-800">{totalSlots}</span> créneau(x) actif(s)
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void sauvegarder()}
          disabled={saving || !dirty}
          className={`flex items-center justify-center gap-2 font-semibold px-4 py-2.5 rounded-xl text-sm transition-all shadow-sm
            ${dirty ? 'bg-teal-600 hover:bg-teal-700 text-white' : 'bg-slate-200 text-slate-400 cursor-default'}`}
        >
          {saving ? (
            <>
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Sauvegarde…
            </>
          ) : (
            <>💾 {dirty ? 'Enregistrer les créneaux' : 'Aucune modification'}</>
          )}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Vue semaine</p>
        <div className="grid grid-cols-7 gap-1.5">
          {JOURS.map(j => {
            const actif = slots.some(s => s.jour_semaine === j.val && s.est_actif);
            const nb = slots.filter(s => s.jour_semaine === j.val).length;
            return (
              <div
                key={j.val}
                className={`flex flex-col items-center gap-1 py-2.5 rounded-lg text-center text-[11px]
                  ${actif ? 'bg-teal-500 text-white shadow-sm' : j.weekend ? 'bg-slate-50 text-slate-300 border border-dashed border-slate-200' : 'bg-slate-100 text-slate-400'}`}
              >
                <span className="font-bold">{j.short}</span>
                {actif ? (
                  <span className="text-[10px] font-semibold bg-white/25 px-1.5 py-0.5 rounded-full">{nb}</span>
                ) : (
                  <span className="text-[10px]">—</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {JOURS.map(jour => {
            const slotsJour = slots.filter(s => s.jour_semaine === jour.val);
            const actif = slotsJour.some(s => s.est_actif);
            return (
              <div
                key={jour.val}
                className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all
                  ${actif ? 'border-teal-100' : jour.weekend ? 'border-slate-100 opacity-60' : 'border-slate-100'}`}
              >
                <div
                  className={`flex items-center justify-between px-4 py-3 sm:px-5
                  ${actif ? 'bg-teal-50 border-b border-teal-100' : 'bg-slate-50 border-b border-slate-100'}`}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className={`w-2 h-2 rounded-full ${actif ? 'bg-teal-500' : 'bg-slate-300'}`} />
                    <h3 className={`font-bold text-sm ${actif ? 'text-teal-800' : 'text-slate-500'}`}>
                      {jour.label}
                    </h3>
                    {jour.weekend && (
                      <span className="text-xs bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full">Week-end</span>
                    )}
                    {slotsJour.length > 0 && (
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-semibold
                        ${actif ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-500'}`}
                      >
                        {slotsJour.length} créneau(x)
                      </span>
                    )}
                  </div>
                  {slotsJour.length > 0 && (
                    <button
                      type="button"
                      onClick={() => ajouterSlot(jour.val)}
                      className={`text-xs font-semibold px-2 py-1 rounded-lg shrink-0
                        ${actif ? 'text-teal-600 hover:bg-teal-100' : 'text-slate-500 hover:bg-slate-100'}`}
                    >
                      + Créneau
                    </button>
                  )}
                </div>
                <div className="p-4 sm:p-5">
                  {slotsJour.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => ajouterSlot(jour.val)}
                      className="w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 hover:border-teal-300 hover:text-teal-600 transition-all text-sm"
                    >
                      + Ajouter un créneau
                    </button>
                  ) : (
                    <div className="space-y-2">
                      {slotsJour.map(slot => {
                        const duree = dureeMin(slot.heure_debut, slot.heure_fin);
                        return (
                          <div
                            key={slot._key}
                            className={`flex flex-wrap items-center gap-2 sm:gap-3 p-3 rounded-xl border
                              ${slot.est_actif ? 'border-teal-100 bg-teal-50/50' : 'border-slate-100 bg-slate-50 opacity-60'}`}
                          >
                            <button
                              type="button"
                              onClick={() => modifierSlot(slot._key, 'est_actif', !slot.est_actif)}
                              className={`relative w-10 h-5 rounded-full shrink-0 transition-colors
                                ${slot.est_actif ? 'bg-teal-500' : 'bg-slate-300'}`}
                              aria-pressed={slot.est_actif}
                            >
                              <span
                                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform
                                ${slot.est_actif ? 'translate-x-5' : 'translate-x-0.5'}`}
                              />
                            </button>
                            <div className="flex items-center gap-2 flex-1 flex-wrap min-w-0">
                              <input
                                type="time"
                                value={slot.heure_debut.slice(0, 5)}
                                onChange={e => modifierSlot(slot._key, 'heure_debut', e.target.value)}
                                className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white w-[7.5rem]"
                              />
                              <span className="text-slate-400 text-xs font-semibold">→</span>
                              <input
                                type="time"
                                value={slot.heure_fin.slice(0, 5)}
                                onChange={e => modifierSlot(slot._key, 'heure_fin', e.target.value)}
                                className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white w-[7.5rem]"
                              />
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full font-semibold
                                ${duree > 0 ? 'bg-teal-100 text-teal-700' : 'bg-red-100 text-red-600'}`}
                              >
                                {formatDuree(duree)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => supprimerSlot(slot._key)}
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                              title="Supprimer ce créneau"
                            >
                              ✕
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DisponibilitesConsultationEditor;
