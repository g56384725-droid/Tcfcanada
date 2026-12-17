import React, { useEffect, useRef, useState } from 'react';
import { Clock, Loader2, Mic, MicOff, Square, TimerOff, Volume2 } from 'lucide-react';
import type {
  ActiveExamDraft,
  ExamMode,
  ProductiveEvaluation,
  SpeakingResponseItem,
  SpeakingTask,
} from '../types/tcf';
import { evaluateSpeakingOffline, formatTimeMMSS } from '../utils/nclc';

interface ExamRunnerSpeakingProps {
  seriesTitle: string;
  mode: ExamMode;
  tasks: SpeakingTask[];
  initialUntimed?: boolean;
  initialDraft?: ActiveExamDraft;
  isOnline: boolean;
  onSaveDraft: (patch: Partial<ActiveExamDraft>) => void;
  onSubmit: (result: {
    responses: SpeakingResponseItem[];
    evaluation: ProductiveEvaluation;
    durationUsedSec: number;
    untimed: boolean;
  }) => void;
  onExit: () => void;
}

export const ExamRunnerSpeaking: React.FC<ExamRunnerSpeakingProps> = ({
  seriesTitle,
  tasks,
  initialUntimed = false,
  initialDraft,
  isOnline,
  onSaveDraft,
  onSubmit,
  onExit,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [untimed, setUntimed] = useState(initialDraft?.untimed ?? initialUntimed);
  const [phase, setPhase] = useState<'idle' | 'prep' | 'recording' | 'done'>('idle');
  const [phaseSec, setPhaseSec] = useState(0);
  const [transcripts, setTranscripts] = useState<Record<number, string>>(
    initialDraft?.speakingTranscripts ?? { 1: '', 2: '', 3: '' },
  );
  const [durations, setDurations] = useState<Record<number, number>>(
    initialDraft?.speakingDurations ?? { 1: 0, 2: 0, 3: 0 },
  );
  const [audioUrls, setAudioUrls] = useState<Record<number, string>>({});
  const [audioBase64Map, setAudioBase64Map] = useState<Record<number, { data: string; mime: string }>>({});
  const [micError, setMicError] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const totalElapsedRef = useRef(initialDraft?.elapsedSec ?? 0);
  const untimedRef = useRef(untimed);
  untimedRef.current = untimed;

  const currentTask = tasks[activeIdx];

  useEffect(() => {
    const t = window.setInterval(() => {
      totalElapsedRef.current += 1;
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (phase !== 'prep' && phase !== 'recording') return;
    const id = window.setInterval(() => {
      if (untimedRef.current) {
        setPhaseSec((prev) => prev + 1);
      } else {
        setPhaseSec((prev) => {
          if (prev <= 1) {
            if (phase === 'prep') {
              setPhase('idle');
            } else {
              stopRecording();
            }
            return 0;
          }
          return prev - 1;
        });
      }
      if (phase === 'recording') {
        setDurations((prev) => ({
          ...prev,
          [currentTask.taskNumber]: (prev[currentTask.taskNumber] || 0) + 1,
        }));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, currentTask.taskNumber]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      onSaveDraft({
        untimed,
        elapsedSec: totalElapsedRef.current,
        speakingTranscripts: transcripts,
        speakingDurations: durations,
      });
    }, 700);
    return () => window.clearTimeout(t);
  }, [untimed, transcripts, durations, onSaveDraft]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (speechRecRef.current) {
        speechRecRef.current.stop();
      }
    };
  }, []);

  const startPrep = () => {
    setPhase('prep');
    setPhaseSec(untimed ? 0 : currentTask.prepSeconds);
  };

  const startRecording = async () => {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioUrls((prev) => ({ ...prev, [currentTask.taskNumber]: url }));

        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64 = result.split(',')[1];
          if (base64) {
            setAudioBase64Map((prev) => ({
              ...prev,
              [currentTask.taskNumber]: { data: base64, mime: mimeType },
            }));
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(500);

      // Optional live Web Speech French recognition
      const SpeechRecognitionCtor =
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

      if (typeof SpeechRecognitionCtor === 'function') {
        try {
          const rec = new (SpeechRecognitionCtor as new () => {
            lang: string;
            continuous: boolean;
            interimResults: boolean;
            onresult: (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
            start: () => void;
            stop: () => void;
          })();
          rec.lang = 'fr-FR';
          rec.continuous = true;
          rec.interimResults = true;
          rec.onresult = (event) => {
            let finalChunk = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              if (event.results[i].isFinal) {
                finalChunk += event.results[i][0].transcript + ' ';
              }
            }
            if (finalChunk.trim()) {
              setTranscripts((prev) => ({
                ...prev,
                [currentTask.taskNumber]: (
                  (prev[currentTask.taskNumber] || '') +
                  ' ' +
                  finalChunk.trim()
                ).trim(),
              }));
            }
          };
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // SpeechRecognition optional
        }
      }

      setPhase('recording');
      setPhaseSec(untimed ? 0 : currentTask.speakSeconds);
    } catch {
      setMicError(
        'Accès au microphone refusé ou indisponible. Vous pouvez saisir ou dicter manuellement votre réponse ci-dessous.',
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    }
    setPhase('done');
  };

  const handleSubmit = async () => {
    if (phase === 'recording') stopRecording();
    setIsEvaluating(true);

    const responses: SpeakingResponseItem[] = tasks.map((t) => ({
      taskNumber: t.taskNumber,
      transcript: transcripts[t.taskNumber] || '',
      durationSec: durations[t.taskNumber] || 0,
      audioDataUrl: audioUrls[t.taskNumber],
    }));

    if (isOnline) {
      try {
        const res = await fetch('/api/evaluate-speaking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tasks: tasks.map((t) => ({
              taskNumber: t.taskNumber,
              title: t.title,
              prompt: t.prompt,
              transcript: transcripts[t.taskNumber] || '',
              audioBase64: audioBase64Map[t.taskNumber]?.data,
              mimeType: audioBase64Map[t.taskNumber]?.mime,
              durationSec: durations[t.taskNumber] || 0,
            })),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as Omit<ProductiveEvaluation, 'source'> & {
            transcripts?: Array<{ taskNumber: number; transcript: string }>;
          };
          const enrichedResponses = responses.map((r) => {
            const matched = data.transcripts?.find((tr) => tr.taskNumber === r.taskNumber);
            return matched && matched.transcript ? { ...r, transcript: matched.transcript } : r;
          });
          onSubmit({
            responses: enrichedResponses,
            evaluation: {
              overallScore: data.overallScore,
              cefrLevel: data.cefrLevel,
              nclcLevel: data.nclcLevel,
              summary: data.summary,
              criteria: data.criteria,
              taskFeedback: data.taskFeedback,
              source: 'ai',
            },
            durationUsedSec: Math.max(10, totalElapsedRef.current),
            untimed,
          });
          return;
        }
      } catch {
        // fallback offline
      }
    }

    const offlineEval = evaluateSpeakingOffline(tasks, responses);
    onSubmit({
      responses,
      evaluation: offlineEval,
      durationUsedSec: Math.max(10, totalElapsedRef.current),
      untimed,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {seriesTitle} · Expression Orale{untimed ? ' (sans chronomètre)' : ' (12 minutes)'}
          </p>
          <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            {currentTask.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {(phase === 'prep' || phase === 'recording') ? (
            <div className="rounded-lg border border-blue-300 bg-blue-50 px-3.5 py-2 font-mono text-sm font-bold tabular-nums text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200">
              {phase === 'prep'
                ? untimed
                  ? 'Prép libre : '
                  : 'Prép : '
                : untimed
                  ? 'Parole libre : '
                  : 'Parole : '}
              {formatTimeMMSS(phaseSec)}
            </div>
          ) : untimed ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
              <TimerOff className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>Temps libre</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() =>
              setUntimed((prev) => {
                const next = !prev;
                if (!next && phase === 'recording') {
                  setPhaseSec(currentTask.speakSeconds);
                } else if (!next && phase === 'prep') {
                  setPhaseSec(currentTask.prepSeconds);
                } else if (next && (phase === 'prep' || phase === 'recording')) {
                  setPhaseSec(0);
                }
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

          <button
            type="button"
            disabled={isEvaluating}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
          >
            {isEvaluating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isEvaluating ? 'Analyse en cours...' : 'Soumettre l’épreuve orale'}</span>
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

      {/* Task Tabs */}
      <div className="flex flex-wrap gap-2">
        {tasks.map((t, idx) => {
          const isActive = idx === activeIdx;
          const recordedSec = durations[t.taskNumber] || 0;
          return (
            <button
              key={t.taskNumber}
              type="button"
              onClick={() => {
                if (phase === 'recording') stopRecording();
                setPhase('idle');
                setActiveIdx(idx);
              }}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              Tâche {t.taskNumber}{' '}
              <span className="font-mono opacity-80">({formatTimeMMSS(recordedSec)})</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Examiner Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {currentTask.subtitle}
          </p>
          <h2 className="mt-2 font-display text-xl font-semibold text-slate-950 dark:text-white">
            Sujet de l’examinateur
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            {currentTask.prompt}
          </p>

          {currentTask.rolePlayContext && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <strong>Mise en situation :</strong> {currentTask.rolePlayContext}
            </div>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Relances possibles du jury
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {currentTask.examinerFollowUps.map((q) => (
                <li key={q}>· {q}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recording & Transcript Studio */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            Studio d’enregistrement vocal
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Enregistrez votre réponse au microphone (sauvegardée localement) ou rédigez votre prise de parole pour correction immédiate.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {currentTask.prepSeconds > 0 && phase === 'idle' && (
              <button
                type="button"
                onClick={startPrep}
                className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
              >
                Lancer la préparation ({formatTimeMMSS(currentTask.prepSeconds)})
              </button>
            )}

            {phase !== 'recording' ? (
              <button
                type="button"
                onClick={() => void startRecording()}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                <span>Enregistrer ma réponse</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Arrêter l’enregistrement</span>
              </button>
            )}
          </div>

          {micError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              <MicOff className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{micError}</span>
            </div>
          )}

          {audioUrls[currentTask.taskNumber] && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <Volume2 className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              <audio controls src={audioUrls[currentTask.taskNumber]} className="h-8 w-full" />
            </div>
          )}

          <div className="mt-5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Transcription vocale (éditable ou saisie directe hors-ligne)
            </label>
            <textarea
              value={transcripts[currentTask.taskNumber] || ''}
              onChange={(e) =>
                setTranscripts((prev) => ({ ...prev, [currentTask.taskNumber]: e.target.value }))
              }
              rows={8}
              placeholder="Votre prise de parole apparaît ici automatiquement lors de la dictée, ou saisissez vos notes/propos..."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
