import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mesureApi }   from '../../api/mesure.api';
import Input  from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert  from '../../components/ui/Alert';
import { useToast } from '../../contexts/ToastContext';

const now = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const AjouterMesurePage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({
    systolique:  '',
    diastolique: '',
    pouls:       '',
    bras:        'gauche',
    position:    'assis',
    contexte:    'repos',
    note:        '',
    date_mesure: now(),
  });
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [success,  setSuccess]  = useState(false);
  const [classif,  setClassif]  = useState<{ label: string; couleur: string; urgence: boolean } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await mesureApi.ajouter({
        systolique:  parseInt(form.systolique),
        diastolique: parseInt(form.diastolique),
        pouls:       form.pouls ? parseInt(form.pouls) : undefined,
        bras:        form.bras,
        position:    form.position,
        contexte:    form.contexte,
        note:        form.note || undefined,
        date_mesure: form.date_mesure,
      });
      const data = res.data.data;
      setClassif(data.classification ?? null);
      toast.success('Mesure enregistrée avec succès.');
      setSuccess(true);
      setTimeout(() => navigate('/mesures'), 2500);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? 'Erreur lors de l\'enregistrement';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const select = (name: string, label: string, options: { value: string; label: string }[]) => (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <select
        name={name}
        value={(form as Record<string, string>)[name]}
        onChange={handleChange}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                   focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="w-full space-y-5">
      {/* En-tête */}
      <div className="workspace-header">
        <button
          onClick={() => navigate('/mesures')}
          className="text-gray-400 hover:text-gray-600 text-xl"
        >
          ←
        </button>
        <div>
          <h1 className="workspace-title">Nouvelle mesure</h1>
          <p className="workspace-subtitle">Enregistrez votre tension artérielle</p>
        </div>
      </div>

      {success && classif && (
        <div className={`rounded-xl p-4 border-2 text-center
          ${classif.urgence ? 'bg-red-50 border-red-300' : 'bg-green-50 border-green-200'}`}>
          <p className="text-lg font-bold" style={{ color: classif.couleur }}>
            {classif.label}
          </p>
          {classif.urgence && (
            <p className="text-sm text-red-600 mt-1 font-medium">
              ⚠️ Consultez votre cardiologue immédiatement
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">Redirection en cours…</p>
        </div>
      )}

      {success && !classif && (
        <Alert type="success" message="Mesure enregistrée ! Redirection…" />
      )}

      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl border border-emerald-100/80 shadow-sm p-6 space-y-5">

          {/* Valeurs principales */}
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Tension artérielle *
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Input
                  label="Systolique"
                  name="systolique"
                  type="number"
                  placeholder="120"
                  value={form.systolique}
                  onChange={handleChange}
                  required
                />
                <p className="text-xs text-gray-400 mt-1">mmHg</p>
              </div>
              <div>
                <Input
                  label="Diastolique"
                  name="diastolique"
                  type="number"
                  placeholder="80"
                  value={form.diastolique}
                  onChange={handleChange}
                  required
                />
                <p className="text-xs text-gray-400 mt-1">mmHg</p>
              </div>
              <div>
                <Input
                  label="Pouls"
                  name="pouls"
                  type="number"
                  placeholder="70"
                  value={form.pouls}
                  onChange={handleChange}
                />
                <p className="text-xs text-gray-400 mt-1">bpm</p>
              </div>
            </div>
          </div>

          {/* Conditions */}
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Conditions
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {select('bras', 'Bras', [
                { value: 'gauche', label: 'Gauche' },
                { value: 'droit',  label: 'Droit'  },
              ])}
              {select('position', 'Position', [
                { value: 'assis',   label: 'Assis'   },
                { value: 'debout',  label: 'Debout'  },
                { value: 'couche',  label: 'Couché'  },
              ])}
              {select('contexte', 'Contexte', [
                { value: 'repos',      label: 'Repos'      },
                { value: 'activite',   label: 'Activité'   },
                { value: 'stress',     label: 'Stress'     },
                { value: 'sommeil',    label: 'Sommeil'    },
                { value: 'medicament', label: 'Médicament' },
              ])}
            </div>
          </div>

          {/* Date */}
          <Input
            label="Date et heure"
            name="date_mesure"
            type="datetime-local"
            value={form.date_mesure}
            onChange={handleChange}
          />

          {/* Note */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Note (optionnelle)</label>
            <textarea
              name="note"
              rows={2}
              value={form.note}
              onChange={handleChange}
              placeholder="Observations, symptômes..."
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/mesures')}
            >
              Annuler
            </Button>
            <Button type="submit" fullWidth loading={loading}>
              Enregistrer la mesure
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AjouterMesurePage;
