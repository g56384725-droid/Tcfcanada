import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Loader2, Pause, Play, TimerOff } from 'lucide-react';
import type {
  ActiveExamDraft,
  ExamMode,
  ProductiveEvaluation,
  WritingResponseItem,
  WritingTask,
} from '../types/tcf';
import { countFrenchWords, evaluateWritingOffline, formatTimeMMSS } from '../utils/nclc';

const FRENCH_CHARS = ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'ù', 'û', 'ô', 'î', 'ï', 'œ', 'É', 'È', 'À', 'Ç', '«', '»'];

interface ExamRunnerWritingProps {
  seriesTitle: string;
  mode: ExamMode;
  tasks: WritingTask[];
  initialRemainingSec: number;
  initialUntimed?: boolean;
  initialDraft?: ActiveExamDraft;
  isOnline: boolean;
  onSaveDraft: (patch: Partial<ActiveExamDraft>) => void;
  onSubmit: (result: {
    responses: WritingResponseItem[];
    evaluation: ProductiveEvaluation;
    durationUsedSec: number;
    untimed: boolean;
  }) => void;
  onExit: () => void;
}

export const ExamRunnerWriting: React.FC<ExamRunnerWritingProps> = ({
  seriesTitle,
  mode,
  tasks,
  initialRemainingSec,
  initialUntimed = false,
  initialDraft,
  isOnline,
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
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);
  const [texts, setTexts] = useState<Record<number, string>>(
    initialDraft?.writingTexts ?? { 1: '', 2: '', 3: '' },
  );
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalNotice, setEvalNotice] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const untimedRef = useRef(untimed);
  untimedRef.current = untimed;

  const currentTask = tasks[activeTaskIdx];
  const currentText = texts[currentTask.taskNumber] || '';
  const wordCount = countFrenchWords(currentText);

  useEffect(() => {
    if (paused || isEvaluating) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      if (!untimedRef.current) {
        setRemainingSec((prev) => {
          if (prev <= 1) {
            window.clearInterval(id);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused, isEvaluating, untimed]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      onSaveDraft({
        remainingSec,
        elapsedSec,
        untimed,
        writingTexts: texts,
      });
    }, 700);
    return () => window.clearTimeout(t);
  }, [remainingSec, elapsedSec, untimed, texts, onSaveDraft]);

  const insertAccent = (char: string) => {
    const el = textareaRef.current;
    if (!el) {
      setTexts((prev) => ({
        ...prev,
        [currentTask.taskNumber]: (prev[currentTask.taskNumber] || '') + char,
      }));
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const value = currentText;
    const next = value.slice(0, start) + char + value.slice(end);
    setTexts((prev) => ({ ...prev, [currentTask.taskNumber]: next }));
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    });
  };

  const handleSubmit = async () => {
    setIsEvaluating(true);
    setEvalNotice('');

    const responses: WritingResponseItem[] = tasks.map((t) => {
      const txt = texts[t.taskNumber] || '';
      return {
        taskNumber: t.taskNumber,
        text: txt,
        wordCount: countFrenchWords(txt),
      };
    });

    const durationUsedSec = Math.max(1, elapsedSec);

    if (isOnline) {
      try {
        const res = await fetch('/api/evaluate-writing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tasks: tasks.map((t) => ({
              taskNumber: t.taskNumber,
              prompt: t.prompt,
              minWords: t.minWords,
              maxWords: t.maxWords,
              responseText: texts[t.taskNumber] || '',
            })),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as Omit<ProductiveEvaluation, 'source'>;
          onSubmit({
            responses,
            evaluation: { ...data, source: 'ai' },
            durationUsedSec,
            untimed,
          });
          return;
        }
      } catch {
        // Fallback smoothly to offline evaluator
      }
    }

    setEvalNotice('Évaluation hors-ligne activée.');
    const offlineEval = evaluateWritingOffline(tasks, responses);
    onSubmit({
      responses,
      evaluation: offlineEval,
      durationUsedSec,
      untimed,
    });
  };

  const inRange = wordCount >= currentTask.minWords && wordCount <= currentTask.maxWords;
  const tooShort = wordCount > 0 && wordCount < currentTask.minWords;
  const tooLong = wordCount > currentTask.maxWords;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {seriesTitle} · Expression Écrite (3 tâches){untimed ? ' · Sans chronomètre' : ''}
          </p>
          <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            {currentTask.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {untimed ? (
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs font-semibold tabular-nums text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
              <TimerOff className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>Temps libre ({formatTimeMMSS(elapsedSec)})</span>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-base font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
              {formatTimeMMSS(remainingSec)}
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              setUntimed((prev) => {
                const next = !prev;
                if (next) setPaused(false);
                else if (remainingSec <= 0) setRemainingSec(Math.max(60, totalSec));
                return next;
              })
            }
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{paused ? 'Reprendre' : 'Pause'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={isEvaluating}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
          >
            {isEvaluating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isEvaluating ? 'Correction en cours...' : 'Soumettre les 3 tâches'}</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            Quitter
          </button>
        </div>
      </div>

      {/* Task Switcher */}
      <div className="flex flex-wrap gap-2">
        {tasks.map((task, idx) => {
          const wc = countFrenchWords(texts[task.taskNumber] || '');
          const isActive = idx === activeTaskIdx;
          const ok = wc >= task.minWords && wc <= task.maxWords;
          return (
            <button
              key={task.taskNumber}
              type="button"
              onClick={() => setActiveTaskIdx(idx)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span>Tâche {task.taskNumber}</span>
              <span className="font-mono opacity-85">
                ({wc}/{task.minWords}–{task.maxWords})
              </span>
              {ok && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {evalNotice && (
        <p className="text-xs text-amber-700 dark:text-amber-400">{evalNotice}</p>
      )}

      {/* Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Prompt & Guidelines */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Durée conseillée : {currentTask.recommendedMinutes} min · Consigne : {currentTask.minWords} à{' '}
            {currentTask.maxWords} mots
          </p>
          <h2 className="mt-2 font-display text-xl font-semibold text-slate-950 dark:text-white">
            Consigne officielle
          </h2>
          <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            {currentTask.context}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            {currentTask.prompt}
          </p>

          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Conseils méthodologiques
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {currentTask.tips.map((tip) => (
                <li key={tip}>· {tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Editor & French Keyboard */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Clavier d’accents français
            </span>
            <span
              className={`font-mono text-xs font-semibold tabular-nums ${
                inRange
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : tooLong
                    ? 'text-amber-700 dark:text-amber-400'
                    : tooShort
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {wordCount} mots ({currentTask.minWords}–{currentTask.maxWords} attendus)
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1">
            {FRENCH_CHARS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => insertAccent(ch)}
                className="flex h-8 min-w-8 items-center justify-center rounded border border-slate-200 bg-slate-50 px-2 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                {ch}
              </button>
            ))}
          </div>

          <textarea
            ref={textareaRef}
            value={currentText}
            onChange={(e) =>
              setTexts((prev) => ({ ...prev, [currentTask.taskNumber]: e.target.value }))
            }
            rows={13}
            placeholder="Rédigez votre réponse en français ici..."
            className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950"
          />
        </div>
      </div>
    </div>
  );
};
