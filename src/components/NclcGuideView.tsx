import React from 'react';

const NCLC_ROWS = [
  { nclc: 'NCLC 10+', cefr: 'C1 / C2', co: '549 – 699', ce: '549 – 699', ee: '16 – 20', eo: '16 – 20', note: 'Points maximaux Entrée Express' },
  { nclc: 'NCLC 9', cefr: 'C1', co: '523 – 548', ce: '524 – 548', ee: '14 – 15', eo: '14 – 15', note: 'Très haut niveau d’autonomie' },
  { nclc: 'NCLC 8', cefr: 'B2+ / C1', co: '503 – 522', ce: '499 – 523', ee: '12 – 13', eo: '12 – 13', note: 'Compétence avancée' },
  { nclc: 'NCLC 7', cefr: 'B2', co: '458 – 502', ce: '453 – 498', ee: '10 – 11', eo: '10 – 11', note: 'Seuil requis (bonus francophone / Mobilité)' },
  { nclc: 'NCLC 6', cefr: 'B2-', co: '398 – 457', ce: '406 – 452', ee: '7 – 9', eo: '7 – 9', note: 'Niveau intermédiaire avancé' },
  { nclc: 'NCLC 5', cefr: 'B1', co: '369 – 397', ce: '375 – 405', ee: '6', eo: '6', note: 'Seuil intermédiaire' },
  { nclc: 'NCLC 4', cefr: 'A2 / B1-', co: '331 – 368', ce: '342 – 374', ee: '4 – 5', eo: '4 – 5', note: 'Niveau élémentaire fonctionnel' },
];

export const NclcGuideView: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Référentiel officiel IRCC & France Éducation International
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-slate-950 dark:text-white">
          Grille d’équivalence TCF Canada — NCLC
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Pour l’immigration permanente au Canada (Entrée Express), le seuil <strong>NCLC 7</strong> dans chacune des quatre compétences déclenche les points supplémentaires liés à la maîtrise du français.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <th className="px-5 py-3.5">Niveau NCLC</th>
              <th className="px-5 py-3.5">CECR</th>
              <th className="px-5 py-3.5 text-right">Compréhension Orale</th>
              <th className="px-5 py-3.5 text-right">Compréhension Écrite</th>
              <th className="px-5 py-3.5 text-right">Expression Écrite</th>
              <th className="px-5 py-3.5 text-right">Expression Orale</th>
              <th className="px-5 py-3.5">Observation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {NCLC_ROWS.map((row) => (
              <tr
                key={row.nclc}
                className={
                  row.nclc === 'NCLC 7'
                    ? 'bg-blue-50/50 dark:bg-blue-950/20'
                    : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                }
              >
                <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-950 dark:text-white whitespace-nowrap">
                  {row.nclc}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  {row.cefr}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  {row.co}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  {row.ce}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  {row.ee}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  {row.eo}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                  {row.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
