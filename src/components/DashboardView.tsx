import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Headphones, Mic, PenTool, Trash2 } from 'lucide-react';
import type { ActiveExamDraft, ExamAttempt, SectionId, UserAccount } from '../types/tcf';
import { SECTION_LABELS } from '../data/tcfBank';
import { formatTimeMMSS } from '../utils/nclc';

interface DashboardViewProps {
  user: UserAccount;
  attempts: ExamAttempt[];
  drafts: ActiveExamDraft[];
  onStartQuickExam: (section: SectionId) => void;
  onOpenCatalog: () => void;
  onViewCorrection: (attempt: ExamAttempt) => void;
  onDeleteAttempt: (attemptId: string) => void;
  onResumeDraft: (draft: ActiveExamDraft) => void;
}

const SECTIONS: SectionId[] = ['CO', 'CE', 'EE', 'EO'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  attempts,
  drafts,
  onStartQuickExam,
  onOpenCatalog,
  onViewCorrection,
  onDeleteAttempt,
  onResumeDraft,
}) => {
  const [sectionFilter, setSectionFilter] = useState<'ALL' | SectionId>('ALL');

  const latestBySection = useMemo(() => {
    const map: Partial<Record<SectionId, ExamAttempt>> = {};
    for (const att of attempts) {
      if (!map[att.section]) {
        map[att.section] = att;
      }
    }
    return map;
  }, [attempts]);

  const nclcReadiness = useMemo(() => {
    const completedSections = SECTIONS.filter((s) => Boolean(latestBySection[s]));
    const minNclc =
      completedSections.length > 0
        ? Math.min(...completedSections.map((s) => latestBySection[s]!.nclcLevel))
        : 0;
    const allAboveTarget =
      completedSections.length === 4 && completedSections.every((s) => latestBySection[s]!.nclcLevel >= user.targetNclc);
    return {
      completedCount: completedSections.length,
      minNclc,
      allAboveTarget,
    };
  }, [latestBySection, user.targetNclc]);

  const filteredAttempts = useMemo(() => {
    if (sectionFilter === 'ALL') return attempts;
    return attempts.filter((a) => a.section === sectionFilter);
  }, [attempts, sectionFilter]);

  const chartAttempts = useMemo(() => {
    // Normalize scores to 0-100% scale for multi-section comparison
    return [...attempts]
      .slice(0, 10)
      .reverse()
      .map((a) => {
        const pct =
          a.section === 'CO' || a.section === 'CE'
            ? Math.round(((a.tcfScore - 100) / 599) * 100)
            : Math.round((a.tcfScore / 20) * 100);
        return { ...a, pct };
      });
  }, [attempts]);

  const sectionIcon = (section: SectionId) => {
    if (section === 'CO') return <Headphones className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />;
    if (section === 'CE') return <BookOpen className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />;
    if (section === 'EE') return <PenTool className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />;
    return <Mic className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />;
  };

  return (
    <div className="space-y-10">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Préparation TCF Canada · Objectif NCLC {user.targetNclc}
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
              Maîtrisez les quatre épreuves du TCF Canada, en ligne ou hors connexion.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Simulations chronométrées conformes aux barèmes officiels de France Éducation International et d’IRCC :
              Compréhension Orale, Compréhension Écrite, Expression Écrite et Expression Orale avec correction détaillée.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenCatalog}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer"
            >
              <span>Choisir un test blanc</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onStartQuickExam('CO')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Headphones className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>Démarrer l’écoute (CO)</span>
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100 min-h-[220px] lg:col-span-5 dark:border-slate-800 dark:bg-slate-950">
          <img
            src="/src/assets/images/hero_tcf_study_1797489430111.jpg"
            alt="Poste d’étude calme à Montréal préparant le TCF Canada"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover lg:h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <p className="text-xs font-medium text-slate-200">
              {nclcReadiness.completedCount}/4 compétences évaluées
              {nclcReadiness.minNclc > 0 ? ` · Plancher actuel NCLC ${nclcReadiness.minNclc}` : ''}
            </p>
          </div>
        </div>
      </section>

      {/* Active in-progress drafts banner if any */}
      {drafts.length > 0 && (
        <section className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Session en cours sauvegardée
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {SECTION_LABELS[drafts[0].section].name} ·{' '}
                {drafts[0].untimed ? (
                  <span className="font-semibold">Sans chronomètre (temps libre)</span>
                ) : (
                  <>
                    Temps restant :{' '}
                    <span className="font-mono font-semibold tabular-nums">
                      {formatTimeMMSS(drafts[0].remainingSec)}
                    </span>
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onResumeDraft(drafts[0])}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reprendre l’épreuve</span>
            </button>
          </div>
        </section>
      )}

      {/* 4-Column Official NCLC Matrix */}
      <section aria-labelledby="nclc-matrix-title">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2 id="nclc-matrix-title" className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
              Profil NCLC par compétence
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Derniers résultats obtenus comparés à votre objectif NCLC {user.targetNclc} pour Entrée Express.
            </p>
          </div>
          {nclcReadiness.allAboveTarget && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Objectif NCLC {user.targetNclc} atteint sur les 4 épreuves
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTIONS.map((sec) => {
            const meta = SECTION_LABELS[sec];
            const latest = latestBySection[sec];
            const isGoalMet = latest ? latest.nclcLevel >= user.targetNclc : false;

            return (
              <div
                key={sec}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {meta.code} · {meta.officialMinutes} min
                    </span>
                    {sectionIcon(sec)}
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {meta.name}
                  </h3>

                  {latest ? (
                    <div className="mt-4 space-y-1">
                      <div className="flex items-baseline justify-between">
                        <span className="font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
                          {sec === 'CO' || sec === 'CE' ? `${latest.tcfScore}/699` : `${latest.tcfScore}/20`}
                        </span>
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums ${
                            isGoalMet
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          NCLC {latest.nclcLevel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Niveau {latest.cefrLevel} · {isGoalMet ? 'Objectif atteint' : `Cible NCLC ${user.targetNclc}`}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Aucune épreuve complétée pour cette compétence.
                    </p>
                  )}
                </div>

                <div className="mt-5 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onStartQuickExam(sec)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
                  >
                    <span>{latest ? 'Refaire un test' : 'Passer l’épreuve'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Progress Chart + History */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Evolution Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            Progression des scores
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Indice normalisé (0–100 %) sur vos dernières tentatives, toutes épreuves confondues.
          </p>

          {chartAttempts.length > 0 ? (
            <div className="mt-6">
              <svg viewBox="0 0 360 180" className="w-full overflow-visible" role="img" aria-label="Graphique de progression des scores">
                {[0, 25, 50, 75, 100].map((tick) => {
                  const y = 150 - (tick / 100) * 125;
                  return (
                    <g key={tick}>
                      <line
                        x1="28"
                        y1={y}
                        x2="350"
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y={y + 4}
                        className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                {chartAttempts.length > 1 && (
                  <polyline
                    fill="none"
                    className="stroke-blue-700 dark:stroke-blue-400"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={chartAttempts
                      .map((pt, idx) => {
                        const x =
                          36 +
                          (idx / Math.max(1, chartAttempts.length - 1)) * 304;
                        const y = 150 - (pt.pct / 100) * 125;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                )}

                {chartAttempts.map((pt, idx) => {
                  const x =
                    chartAttempts.length === 1
                      ? 188
                      : 36 + (idx / (chartAttempts.length - 1)) * 304;
                  const y = 150 - (pt.pct / 100) * 125;
                  return (
                    <g key={pt.id}>
                      <circle
                        cx={x}
                        cy={y}
                        r="4.5"
                        className="fill-blue-700 stroke-white dark:fill-blue-400 dark:stroke-slate-900"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y="172"
                        textAnchor="middle"
                        className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                      >
                        {pt.section}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Complétez votre premier test blanc pour tracer votre courbe de progression.
              </p>
            </div>
          )}
        </div>

        {/* Attempt History Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Historique des examens
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Consultez la correction détaillée de chacune de vos épreuves passées.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(['ALL', 'CO', 'CE', 'EE', 'EO'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSectionFilter(tab)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    sectionFilter === tab
                      ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab === 'ALL' ? 'Toutes' : tab}
                </button>
              ))}
            </div>
          </div>

          {filteredAttempts.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Aucune tentative enregistrée dans cette catégorie.
              </p>
              <button
                type="button"
                onClick={onOpenCatalog}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
              >
                Commencer une épreuve
              </button>
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-3 pr-4">Épreuve</th>
                    <th className="pb-3 pr-4">Date</th>
                    <th className="pb-3 pr-4 text-right">Score</th>
                    <th className="pb-3 pr-4 text-right">NCLC</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredAttempts.map((att) => (
                    <tr key={att.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {SECTION_LABELS[att.section].name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {att.seriesTitle.split('—')[0].trim()} · {att.mode === 'exam' ? 'Examen' : 'Entraînement'}
                          {att.untimed ? ' · Sans chrono' : ''}
                          {att.completedOffline ? ' · Hors-ligne' : ''}
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(att.completedAt).toLocaleDateString('fr-CA')}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {att.section === 'CO' || att.section === 'CE' ? `${att.tcfScore}/699` : `${att.tcfScore}/20`}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                        <span
                          className={
                            att.nclcLevel >= user.targetNclc
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }
                        >
                          NCLC {att.nclcLevel} ({att.cefrLevel})
                        </span>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewCorrection(att)}
                            className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400 cursor-pointer"
                          >
                            Correction
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAttempt(att.id)}
                            aria-label="Supprimer cette tentative"
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
