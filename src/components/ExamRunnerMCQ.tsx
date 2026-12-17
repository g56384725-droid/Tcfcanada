import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  Square,
  TimerOff,
  Volume2,
} from 'lucide-react';
import type { ActiveExamDraft, ExamMode, MCQQuestion } from '../types/tcf';
import { audioPlayer } from '../services/audioPlayer';
import { formatTimeMMSS } from '../utils/nclc';

interface ExamRunnerMCQProps {
  seriesTitle: string;
  section: 'CO' | 'CE';
  mode: ExamMode;
  questions: MCQQuestion[];
  initialRemainingSec: number;
  initialUntimed?: boolean;
  initialDraft?: ActiveExamDraft;
  onSaveDraft: (patch: Partial<ActiveExamDraft>) => void;
  onSubmit: (result: {
    answers: Record<string, number>;
    flaggedIds: string[];
    durationUsedSec: number;
    untimed: boolean;
  }) => void;
  onExit: () => void;
}

export const ExamRunnerMCQ: React.FC<ExamRunnerMCQProps> = ({
  seriesTitle,
  section,
  mode,
  questions,
  initialRemainingSec,
  initialUntimed = false,
  initialDraft,
  onSaveDraft,
  onSubmit,
  onExit,
}) => {
  const totalSec = initialRemainingSec;
  const [remainingSec, setRemainingSec] = useState(initialDraft?.remainingSec ?? initialRemainingSec);
  const [untimed, setUntimed] = useState(initialDraft?.untimed ?? initialUntimed);
  const [elapsedSec, setElapsedSec] = useState(
    initialDraft?.elapsedSec ??
      (initialDraft ? Math.max(0, totalSec - initialDraft.remainingSec) : 0),
  );
  const [paused, setPaused] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(initialDraft?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, number>>(initialDraft?.mcqAnswers ?? {});
  const [flaggedIds, setFlaggedIds] = useState<string[]>(initialDraft?.flaggedIds ?? []);
  const [playCounts, setPlayCounts] = useState<Record<string, number>>(initialDraft?.playCounts ?? {});

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioEngine, setAudioEngine] = useState<'gemini-wav' | 'speech-synthesis' | null>(null);
  const [showConfirmFinish, setShowConfirmFinish] = useState(false);

  const answersRef = useRef(answers);
  const flaggedRef = useRef(flaggedIds);
  const elapsedRef = useRef(elapsedSec);
  const untimedRef = useRef(untimed);
  answersRef.current = answers;
  flaggedRef.current = flaggedIds;
  elapsedRef.current = elapsedSec;
  untimedRef.current = untimed;

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined).length,
    [questions, answers],
  );

  // Stop audio on unmount or question change
  useEffect(() => {
    audioPlayer.stop();
    setIsPlayingAudio(false);
    setAudioProgress(0);
  }, [currentIndex]);

  useEffect(() => {
    return () => {
      audioPlayer.stop();
    };
  }, []);

  // Timer tick: tracks elapsed time and optionally runs countdown when timer is active
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      if (!untimedRef.current) {
        setRemainingSec((prev) => {
          if (prev <= 1) {
            window.clearInterval(id);
            onSubmit({
              answers: answersRef.current,
              flaggedIds: flaggedRef.current,
              durationUsedSec: Math.max(1, elapsedRef.current + 1),
              untimed: false,
            });
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused, untimed, onSubmit]);

  // Persist draft periodically & on changes
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onSaveDraft({
        remainingSec,
        elapsedSec,
        untimed,
        currentIndex,
        mcqAnswers: answers,
        flaggedIds,
        playCounts,
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [remainingSec, elapsedSec, untimed, currentIndex, answers, flaggedIds, playCounts, onSaveDraft]);

  const handleSelectOption = (optIndex: number) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIndex }));
  };

  const handleToggleFlag = () => {
    setFlaggedIds((prev) =>
      prev.includes(currentQuestion.id)
        ? prev.filter((id) => id !== currentQuestion.id)
        : [...prev, currentQuestion.id],
    );
  };

  const currentPlays = playCounts[currentQuestion.id] || 0;
  const maxPlaysReached = section === 'CO' && mode === 'exam' && currentPlays >= 1;

  const handlePlayAudio = () => {
    if (isPlayingAudio) {
      audioPlayer.stop();
      setIsPlayingAudio(false);
      return;
    }
    if (maxPlaysReached || !currentQuestion.audioScript) return;

    setPlayCounts((prev) => ({
      ...prev,
      [currentQuestion.id]: (prev[currentQuestion.id] || 0) + 1,
    }));

    void audioPlayer.play(
      currentQuestion.id,
      currentQuestion.audioScript,
      currentQuestion.audioVoice || 'Kore',
      currentQuestion.audioStyle,
      {
        onStart: () => setIsPlayingAudio(true),
        onProgress: (pct) => setAudioProgress(pct),
        onEngineChange: (eng) => setAudioEngine(eng),
        onEnd: () => {
          setIsPlayingAudio(false);
          setAudioProgress(100);
        },
        onError: () => {
          setIsPlayingAudio(false);
        },
      },
    );
  };

  const handleFinish = () => {
    audioPlayer.stop();
    onSubmit({
      answers,
      flaggedIds,
      durationUsedSec: Math.max(1, elapsedSec),
      untimed,
    });
  };

  const handleToggleTimer = () => {
    setUntimed((prev) => {
      const next = !prev;
      if (next) {
        setPaused(false);
      } else if (remainingSec <= 0) {
        setRemainingSec(Math.max(60, totalSec));
      }
      return next;
    });
  };

  const isLowTime = !untimed && remainingSec <= 300;
  const isFlagged = flaggedIds.includes(currentQuestion.id);

  return (
    <div className="space-y-6">
      {/* Top Exam Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {seriesTitle} · {mode === 'exam' ? 'Examen officiel' : 'Entraînement guidé'}
            {untimed ? ' · Sans chronomètre' : ''}
          </p>
          <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            {section === 'CO' ? 'Compréhension Orale (CO)' : 'Compréhension Écrite (CE)'} · Question{' '}
            <span className="font-mono tabular-nums">
              {currentIndex + 1}/{questions.length}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {untimed ? (
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs font-semibold tabular-nums text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
              <TimerOff className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>Temps libre ({formatTimeMMSS(elapsedSec)})</span>
            </div>
          ) : (
            <div
              className={`rounded-lg border px-3.5 py-2 font-mono text-base font-bold tabular-nums ${
                isLowTime
                  ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300'
                  : 'border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100'
              }`}
            >
              {formatTimeMMSS(remainingSec)}
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleTimer}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {untimed ? (
              <>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Activer le chrono</span>
              </>
            ) : (
              <>
                <TimerOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Désactiver le chrono</span>
              </>
            )}
          </button>

          {!untimed && mode === 'practice' && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 cursor-pointer"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{paused ? 'Reprendre' : 'Pause'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowConfirmFinish(true)}
            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
          >
            Terminer ({answeredCount}/{questions.length})
          </button>

          <button
            type="button"
            onClick={() => {
              audioPlayer.stop();
              onExit();
            }}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            Quitter
          </button>
        </div>
      </div>

      {/* Main Workspace Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left/Top Stage: Audio Player (CO) OR Reading Passage (CE) */}
        <div className="lg:col-span-6">
          {section === 'CO' ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Niveau {currentQuestion.level} · {currentQuestion.category}
                </span>
                <span className="font-mono tabular-nums">
                  {mode === 'exam' ? `Écoute : ${currentPlays}/1` : `Écoutes : ${currentPlays}`}
                </span>
              </div>

              <h2 className="mt-3 font-display text-xl font-semibold text-slate-950 dark:text-white">
                Document sonore n° {currentIndex + 1}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {mode === 'exam'
                  ? 'En condition officielle TCF Canada, chaque extrait sonore ne peut être écouté qu’une seule fois.'
                  : 'Mode entraînement : vous pouvez réécouter l’extrait autant de fois que nécessaire.'}
              </p>

              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={handlePlayAudio}
                    disabled={maxPlaysReached && !isPlayingAudio}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-colors cursor-pointer ${
                      maxPlaysReached && !isPlayingAudio
                        ? 'bg-slate-400 cursor-not-allowed dark:bg-slate-700'
                        : 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500'
                    }`}
                    aria-label={isPlayingAudio ? 'Arrêter la lecture' : 'Lire l’extrait audio'}
                  >
                    {isPlayingAudio ? <Square className="h-4 w-4" /> : <Volume2 className="h-5 w-5" />}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span>
                        {isPlayingAudio
                          ? 'Lecture en cours...'
                          : maxPlaysReached
                            ? 'Écoute unique terminée'
                            : 'Cliquez pour lancer l’audio'}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {audioEngine === 'gemini-wav'
                          ? 'Audio HD (Cache/Serveur)'
                          : audioEngine === 'speech-synthesis'
                            ? 'Synthèse vocale locale'
                            : 'Prêt'}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-150"
                        style={{ width: `${audioProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {mode === 'practice' && currentQuestion.audioScript && (
                <details className="mt-5 rounded-lg border border-slate-200 p-4 text-xs dark:border-slate-800">
                  <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-300">
                    Afficher la transcription (indice entraînement)
                  </summary>
                  <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">
                    « {currentQuestion.audioScript} »
                  </p>
                </details>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Niveau {currentQuestion.level} · {currentQuestion.category}
                </span>
                <span>{currentQuestion.passageSource || 'Document'}</span>
              </div>
              <h2 className="mt-3 font-display text-xl font-semibold text-slate-950 dark:text-white">
                {currentQuestion.passageTitle || `Document ${currentIndex + 1}`}
              </h2>
              <div className="mt-4 border-t border-slate-100 pt-4 text-base leading-relaxed text-slate-800 dark:border-slate-800 dark:text-slate-200">
                {currentQuestion.passageText}
              </div>
            </div>
          )}
        </div>

        {/* Right Stage: Question & 4 Options */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                QUESTION {currentIndex + 1}
              </span>
              <button
                type="button"
                onClick={handleToggleFlag}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  isFlagged
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isFlagged ? 'Marquée' : 'Marquer'}</span>
              </button>
            </div>

            <h3 className="mt-3 text-base font-semibold leading-snug text-slate-950 sm:text-lg dark:text-white">
              {currentQuestion.prompt}
            </h3>

            <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Choix de réponse">
              {currentQuestion.options.map((opt, idx) => {
                const letter = ['A', 'B', 'C', 'D'][idx];
                const isSelected = answers[currentQuestion.id] === idx;
                return (
                  <button
                    key={letter}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50/70 text-slate-950 dark:border-blue-500 dark:bg-blue-950/50 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-900'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                        isSelected
                          ? 'bg-blue-700 text-white dark:bg-blue-500'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Précédente</span>
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white cursor-pointer"
              >
                <span>Suivante</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmFinish(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
              >
                <span>Valider l’épreuve</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Navigator Grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-800 dark:text-slate-200">
            Grille de navigation ({answeredCount}/{questions.length} répondues)
          </span>
          <span>Bleu : répondue · Ambre : marquée · Contour foncé : active</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const answered = answers[q.id] !== undefined;
            const flagged = flaggedIds.includes(q.id);
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  isCurrent
                    ? 'ring-2 ring-slate-900 dark:ring-white '
                    : ''
                }${
                  flagged
                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200'
                    : answered
                      ? 'bg-blue-700 text-white dark:bg-blue-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Confirm Submit Modal */}
      {showConfirmFinish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400" />
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  Soumettre l’épreuve {section} ?
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Vous avez répondu à <strong>{answeredCount}</strong> question(s) sur{' '}
                  <strong>{questions.length}</strong>. Votre score TCF Canada et votre équivalence NCLC seront calculés immédiatement.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmFinish(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                Continuer l’épreuve
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
              >
                Voir ma correction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
