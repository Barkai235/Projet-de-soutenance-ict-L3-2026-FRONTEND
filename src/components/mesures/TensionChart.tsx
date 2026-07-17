import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';
import type { Mesure } from '../../types/mesure.types';
import { format } from 'date-fns';
import { fr }     from 'date-fns/locale';

interface Props { mesures: Mesure[]; }

const TensionChart: React.FC<Props> = ({ mesures }) => {
  const data = [...mesures]
    .reverse()
    .map((m) => ({
      date:        format(new Date(m.date_mesure), 'dd/MM', { locale: fr }),
      systolique:  m.systolique,
      diastolique: m.diastolique,
      pouls:       m.pouls ?? undefined,
    }));

  /* Contenu seul : le titre et la carte sont fournis par MesuresPage (évite double cadre). */
  return (
    <div className="w-full min-h-[260px]">
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis domain={[40, 220]} tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{ borderRadius: 10, border: '1px solid #e5e7eb' }}
            formatter={/* eslint-disable-next-line @typescript-eslint/no-explicit-any */ ((value: unknown, name: unknown) => [
              `${value ?? ''} ${name === 'pouls' ? 'bpm' : 'mmHg'}`,
              name === 'systolique'  ? 'Systolique'  :
              name === 'diastolique' ? 'Diastolique' : 'Pouls',
            ]) as any}
          />
          <Legend
            formatter={(value: string) =>
              value === 'systolique'  ? 'Systolique'  :
              value === 'diastolique' ? 'Diastolique' : 'Pouls'
            }
          />
          <ReferenceLine y={140} stroke="#ea580c" strokeDasharray="4 4"
            label={{ value: 'HTA 1', fontSize: 10, fill: '#ea580c' }} />
          <ReferenceLine y={160} stroke="#dc2626" strokeDasharray="4 4"
            label={{ value: 'HTA 2', fontSize: 10, fill: '#dc2626' }} />
          <ReferenceLine y={90} stroke="#ca8a04" strokeDasharray="4 4"
            label={{ value: 'Diastolique seuil', fontSize: 10, fill: '#ca8a04', position: 'right' }} />

          <Line type="monotone" dataKey="systolique"
            stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          <Line type="monotone" dataKey="diastolique"
            stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          <Line type="monotone" dataKey="pouls"
            stroke="#db2777" strokeWidth={2} strokeDasharray="5 5"
            dot={{ r: 3 }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TensionChart;