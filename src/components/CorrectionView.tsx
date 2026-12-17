import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Volume2, XCircle } from 'lucide-react';
import type { ExamAttempt, MockTestSeries, TopicChallenge } from '../types/tcf';
import { SECTION_LABELS } from '../data/tcfBank';
import { audioPlayer } from '../services/audioPlayer';
import { formatTimeMMSS } from '../utils/nclc';

interface CorrectionViewProps {
  attempt: ExamAttempt;
  series?: MockTestSeries;
  topic?: TopicChallenge;
  targetNclc: number;
  onBack: () => void;
}

export const CorrectionView: React.FC<CorrectionViewProps> = ({
  attempt,
  series,
  topic,
  targetNclc,
  onBack,
}) => {
  const [filter, setFilter] = useState<'all' | 'incorrect' | 'flagged'>('all');

  const questions = useMemo(() => {
    if (topic) {
      if (attempt.section === 'CO' && topic.coQuestions) return topic.coQuestions;
      if (attempt.section === 'CE' && topic.ceQuestions) return topic.ceQuestions;
    }
    if (!series) return [];
    if (attempt.section === 'CO') return series.coQuestions.slice(0, attempt.maxRawScore);
    if (attempt.section === 'CE') return series.ceQuestions.slice(0, attempt.maxRawScore);
    return [];
  }, [series, topic, attempt.section, attempt.maxRawScore]);

  const filteredQuestions = useMemo(() => {
    const answers = attempt.mcqAnswers || {};
    const flagged = attempt.flaggedIds || [];
    return questions.filter((q) => {
      if (filter === 'incorrect') return answers[q.id] !== q.correctIndex;
      if (filter === 'flagged') return flagged.includes(q.id);
      return true;
    });
  }, [questions, filter, attempt.mcqAnswers, attempt.flaggedIds]);

  const isMcq = attempt.section === 'CO' || attempt.section === 'CE';
  const metTarget = attempt.nclcLevel >= targetNclc;

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Retour au tableau de bord</span>
      </button>

      {/* Result Summary Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Correction détaillée · {attempt.seriesTitle} ·{' '}
              {new Date(attempt.completedAt).toLocaleDateString('fr-CA')}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-slate-950 dark:text-white">
              {SECTION_LABELS[attempt.section].name}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Durée utilisée :{' '}
              <span className="font-mono font-semibold tabular-nums">
                {formatTimeMMSS(attempt.durationUsedSec)}
              </span>
              {attempt.untimed ? ' (sans chronomètre)' : ''}
              {isMcq && (
                <>
                  {' '}
                  · Bonnes réponses :{' '}
                  <span className="font-mono font-semibold tabular-nums">
                    {attempt.rawScore}/{attempt.maxRawScore}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-4 sm:border-t-0 sm:pt-0 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Score TCF Canada</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-950 dark:text-white">
                {isMcq ? `${attempt.tcfScore}/699` : `${attempt.tcfScore}/20`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Équivalence officielle</p>
              <p
                className={`mt-1 font-mono text-3xl font-bold tabular-nums ${
                  metTarget
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                NCLC {attempt.nclcLevel}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Niveau {attempt.cefrLevel} · {metTarget ? `Cible NCLC ${targetNclc} atteinte` : `Cible : NCLC ${targetNclc}`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MCQ Detailed Question-by-Question Review */}
      {isMcq && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
              Corrigé question par question
            </h2>

            {questions.length > 0 && (
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {[
                  { id: 'all', label: `Toutes (${questions.length})` },
                  { id: 'incorrect', label: 'Erreurs uniquement' },
                  { id: 'flagged', label: 'Marquées' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id as 'all' | 'incorrect' | 'flagged')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      filter === tab.id
                        ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {questions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              Cette tentative historique résumée ne contient pas le détail des réponses individuelles. Passez une nouvelle série pour enregistrer le corrigé complet.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q) => {
                const chosen = attempt.mcqAnswers?.[q.id];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Question {q.number} · Niveau {q.level} · {q.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Bonne réponse</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            <span>{chosen === undefined ? 'Sans réponse' : 'Réponse incorrecte'}</span>
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-semibold text-slate-950 dark:text-white">
                      {q.prompt}
                    </h3>

                    {q.audioScript && (
                      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">Transcription audio :</span>
                          <button
                            type="button"
                            onClick={() =>
                              void audioPlayer.play(q.id, q.audioScript!, q.audioVoice || 'Kore', q.audioStyle)
                            }
                            className="inline-flex items-center gap-1 text-blue-700 hover:underline dark:text-blue-400 cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Réécouter</span>
                          </button>
                        </div>
                        <p className="mt-1.5">« {q.audioScript} »</p>
                      </div>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, idx) => {
                        const letter = ['A', 'B', 'C', 'D'][idx];
                        const isRightOpt = idx === q.correctIndex;
                        const isUserOpt = idx === chosen;
                        return (
                          <div
                            key={letter}
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              isRightOpt
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                                : isUserOpt
                                  ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200'
                                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                            }`}
                          >
                            <strong className="font-mono">{letter}.</strong> {opt}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      <strong>Explication :</strong> {q.explanation}
                      {q.justificationQuote && (
                        <span className="mt-1 block text-slate-500 dark:text-slate-400">
                          Extrait justificatif : « {q.justificationQuote} »
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* EE / EO Rubric & Task Feedback */}
      {!isMcq && attempt.evaluation && (
        <section className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Appréciation générale du jury
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {attempt.evaluation.source === 'ai'
                  ? 'Correction sémantique IA'
                  : 'Moteur analytique hors-ligne'}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {attempt.evaluation.summary}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {attempt.evaluation.criteria.map((c) => (
                <div
                  key={c.name}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {c.name}
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-blue-700 dark:text-blue-400">
                      {c.score}/{c.maxScore}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {c.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {attempt.evaluation.taskFeedback.map((fb) => {
            const writingResp = attempt.writingResponses?.find((r) => r.taskNumber === fb.taskNumber);
            const speakingResp = attempt.speakingResponses?.find((r) => r.taskNumber === fb.taskNumber);
            const sampleTask =
              attempt.section === 'EE'
                ? (topic?.eeTasks ?? series?.eeTasks)?.find((t) => t.taskNumber === fb.taskNumber)
                : (topic?.eoTasks ?? series?.eoTasks)?.find((t) => t.taskNumber === fb.taskNumber);

            return (
              <div
                key={fb.taskNumber}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {sampleTask?.title || `Tâche ${fb.taskNumber}`}
                  </h3>
                  <span className="font-mono text-sm font-bold tabular-nums text-blue-700 dark:text-blue-400">
                    {fb.score}/{fb.maxScore}
                  </span>
                </div>

                {(writingResp?.text || speakingResp?.transcript) && (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">Votre production :</p>
                    <p className="mt-1.5 whitespace-pre-wrap">
                      {writingResp?.text || speakingResp?.transcript}
                    </p>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Points forts
                    </h4>
                    <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {fb.strengths.map((s) => (
                        <li key={s}>· {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Axes d’amélioration
                    </h4>
                    <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {fb.corrections.map((c) => (
                        <li key={c}>· {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-slate-100">Suggestion de formulation :</strong>{' '}
                  {fb.improvedExcerpt}
                </div>

                {sampleTask?.sampleResponse && (
                  <details className="mt-3 text-xs">
                    <summary className="cursor-pointer font-semibold text-blue-700 dark:text-blue-400">
                      Voir le corrigé modèle complet (C1/C2)
                    </summary>
                    <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-600 dark:text-slate-300">
                      {sampleTask.sampleResponse}
                    </p>
                  </details>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
