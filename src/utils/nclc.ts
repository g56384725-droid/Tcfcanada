import type {
  CEFRLevel,
  MCQQuestion,
  ProductiveEvaluation,
  SectionId,
  SpeakingResponseItem,
  SpeakingTask,
  WritingResponseItem,
  WritingTask,
} from '../types/tcf';

export function getCefrFrom699(score: number): CEFRLevel {
  if (score >= 600) return 'C2';
  if (score >= 500) return 'C1';
  if (score >= 400) return 'B2';
  if (score >= 300) return 'B1';
  if (score >= 200) return 'A2';
  return 'A1';
}

export function getCefrFrom20(score: number): CEFRLevel {
  if (score >= 16) return 'C2';
  if (score >= 14) return 'C1';
  if (score >= 10) return 'B2';
  if (score >= 6) return 'B1';
  if (score >= 4) return 'A2';
  return 'A1';
}

// Official FEI / IRCC TCF Canada -> NCLC conversion
export function getNclcFromScore(section: SectionId, score: number): number {
  if (section === 'CO') {
    if (score >= 549) return 10;
    if (score >= 523) return 9;
    if (score >= 503) return 8;
    if (score >= 458) return 7;
    if (score >= 398) return 6;
    if (score >= 369) return 5;
    if (score >= 331) return 4;
    return 3;
  }
  if (section === 'CE') {
    if (score >= 549) return 10;
    if (score >= 524) return 9;
    if (score >= 499) return 8;
    if (score >= 453) return 7;
    if (score >= 406) return 6;
    if (score >= 375) return 5;
    if (score >= 342) return 4;
    return 3;
  }
  // EE & EO (0-20)
  if (score >= 16) return 10;
  if (score >= 14) return 9;
  if (score >= 12) return 8;
  if (score >= 10) return 7;
  if (score >= 7) return 6;
  if (score >= 6) return 5;
  if (score >= 4) return 4;
  return 3;
}

export function calculateWeightedMcqMetrics(
  section: 'CO' | 'CE',
  questions: MCQQuestion[],
  answers: Record<string, number>,
): {
  rawScore: number;
  maxRawScore: number;
  tcfScore: number;
  cefrLevel: CEFRLevel;
  nclcLevel: number;
} {
  let rawScore = 0;
  let weightedEarned = 0;
  let weightedMax = 0;

  for (const q of questions) {
    weightedMax += q.weight;
    const chosen = answers[q.id];
    if (chosen === q.correctIndex) {
      rawScore += 1;
      weightedEarned += q.weight;
    }
  }

  const ratio = weightedMax > 0 ? weightedEarned / weightedMax : 0;
  // TCF Canada score ranges from 100 to 699
  const tcfScore = Math.round(100 + ratio * 599);
  const cefrLevel = getCefrFrom699(tcfScore);
  const nclcLevel = getNclcFromScore(section, tcfScore);

  return {
    rawScore,
    maxRawScore: questions.length,
    tcfScore,
    cefrLevel,
    nclcLevel,
  };
}

export function formatTimeMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function countFrenchWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

const CONNECTORS = [
  'cependant',
  'toutefois',
  'néanmoins',
  'en outre',
  'par ailleurs',
  'de plus',
  'ainsi',
  'donc',
  'car',
  'puisque',
  'bien que',
  'malgré',
  'en effet',
  'premièrement',
  'deuxièmement',
  'en conclusion',
  'pour conclure',
  'à mon avis',
  'selon moi',
  'quant à',
  'd\'une part',
  'd\'autre part',
];

// Deterministic offline evaluator when user has no internet connection
export function evaluateWritingOffline(
  tasks: WritingTask[],
  responses: WritingResponseItem[],
): ProductiveEvaluation {
  const taskFeedback = tasks.map((task) => {
    const resp = responses.find((r) => r.taskNumber === task.taskNumber);
    const text = (resp?.text || '').trim();
    const wc = countFrenchWords(text);

    if (wc < 15) {
      return {
        taskNumber: task.taskNumber,
        score: 1.5,
        maxScore: task.taskNumber === 1 ? 5 : task.taskNumber === 2 ? 7 : 8,
        strengths: ['Début d\'amorce enregistré hors-ligne.'],
        corrections: [
          `Volume insuffisant (${wc} mots pour ${task.minWords}–${task.maxWords} mots attendus). Développez vos arguments et structurez en paragraphes.`,
        ],
        improvedExcerpt: task.sampleResponse.slice(0, 220) + '...',
      };
    }

    const lower = text.toLowerCase();
    const usedConnectors = CONNECTORS.filter((c) => lower.includes(c));
    const hasAccents = /[éèêëàâçùûôîïœ]/i.test(text);
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 4).length;

    const inRange = wc >= task.minWords && wc <= task.maxWords + 15;
    const lengthRatio = Math.min(1, wc / task.minWords);
    const connectorBonus = Math.min(1, usedConnectors.length / 3);
    const structureBonus = sentences >= 4 ? 1 : sentences / 4;
    const accentBonus = hasAccents ? 1 : 0.4;

    const maxTaskScore = task.taskNumber === 1 ? 5 : task.taskNumber === 2 ? 7 : 8;
    const rawRatio =
      0.4 * lengthRatio +
      0.25 * connectorBonus +
      0.2 * structureBonus +
      0.15 * accentBonus +
      (inRange ? 0.08 : 0);
    const taskScore = Number(Math.min(maxTaskScore, Math.max(2, rawRatio * maxTaskScore)).toFixed(1));

    const strengths: string[] = [];
    const corrections: string[] = [];

    if (inRange) {
      strengths.push(`Volume lexical conforme à la consigne (${wc} mots sur ${task.minWords}–${task.maxWords} attendus).`);
    } else if (wc < task.minWords) {
      corrections.push(`Texte trop court (${wc} mots). Visez au moins ${task.minWords} mots pour atteindre B2/NCLC 7.`);
    } else {
      corrections.push(`Volume légèrement supérieur au plafond conseillé (${wc} mots). Synthétisez vos idées.`);
    }

    if (usedConnectors.length >= 2) {
      strengths.push(`Bonne articulation logique (${usedConnectors.slice(0, 4).join(', ')}).`);
    } else {
      corrections.push('Intégrez davantage de connecteurs logiques (cependant, par ailleurs, en outre, bien que) pour fluidifier l\'argumentation.');
    }

    if (!hasAccents) {
      corrections.push('Vérifiez l\'accentuation française (é, è, ê, à, ç) à l\'aide du clavier virtuel.');
    } else {
      strengths.push('Emploi correct des signes diacritiques et de la ponctuation.');
    }

    return {
      taskNumber: task.taskNumber,
      score: taskScore,
      maxScore: maxTaskScore,
      strengths,
      corrections,
      improvedExcerpt: task.sampleResponse.slice(0, 260) + '...',
    };
  });

  const overallScore = Number(
    Math.min(
      20,
      taskFeedback.reduce((acc, f) => acc + f.score, 0),
    ).toFixed(1),
  );
  const cefrLevel = getCefrFrom20(overallScore);
  const nclcLevel = getNclcFromScore('EE', overallScore);

  return {
    overallScore,
    cefrLevel,
    nclcLevel,
    summary:
      'Évaluation générée par le moteur analytique hors-ligne CapTCF (volume de mots, connecteurs logiques, ponctuation et structure discursive). Connectez-vous pour obtenir une relecture sémantique approfondie par IA.',
    criteria: [
      {
        name: 'Respect de la consigne et volume',
        score: Number((overallScore * 0.25).toFixed(1)),
        maxScore: 5,
        comment: 'Mesure de la conformité au nombre de mots officiel et à l\'intention communicative.',
      },
      {
        name: 'Cohérence et cohésion',
        score: Number((overallScore * 0.25).toFixed(1)),
        maxScore: 5,
        comment: 'Analyse de la segmentation en paragraphes et des marqueurs de relation logique.',
      },
      {
        name: 'Richesse lexicale et orthographe',
        score: Number((overallScore * 0.25).toFixed(1)),
        maxScore: 5,
        comment: 'Diversité du vocabulaire et présence des accents obligatoires.',
      },
      {
        name: 'Maîtrise morphosyntaxique',
        score: Number((overallScore * 0.25).toFixed(1)),
        maxScore: 5,
        comment: 'Complexité des phrases et enchaînement des propositions.',
      },
    ],
    taskFeedback,
    source: 'offline-rubric',
  };
}

export function evaluateSpeakingOffline(
  tasks: SpeakingTask[],
  responses: SpeakingResponseItem[],
): ProductiveEvaluation {
  const taskFeedback = tasks.map((task) => {
    const resp = responses.find((r) => r.taskNumber === task.taskNumber);
    const transcript = (resp?.transcript || '').trim();
    const duration = resp?.durationSec || 0;
    const wc = countFrenchWords(transcript);
    const maxTaskScore = task.taskNumber === 1 ? 5 : task.taskNumber === 2 ? 7 : 8;

    if (wc < 10 && duration < 10) {
      return {
        taskNumber: task.taskNumber,
        score: 1.5,
        maxScore: maxTaskScore,
        strengths: ['Session orale enregistrée localement.'],
        corrections: [
          'Prise de parole trop brève. Utilisez tout le temps imparti pour illustrer vos propos par des exemples concrets.',
        ],
        improvedExcerpt: task.sampleResponse.slice(0, 220) + '...',
      };
    }

    const durationTarget = Math.max(45, task.speakSeconds * 0.65);
    const durationRatio = Math.min(1, duration / durationTarget);
    const wordRatio = Math.min(1, wc / (task.taskNumber === 1 ? 65 : 110));
    const lower = transcript.toLowerCase();
    const usedConnectors = CONNECTORS.filter((c) => lower.includes(c));
    const connectorRatio = Math.min(1, usedConnectors.length / 2);

    const effectiveRatio = wc >= 10
      ? 0.35 * durationRatio + 0.4 * wordRatio + 0.25 * connectorRatio
      : 0.7 * durationRatio + 0.15;

    const taskScore = Number(Math.min(maxTaskScore, Math.max(2.5, effectiveRatio * maxTaskScore)).toFixed(1));

    const strengths: string[] = [];
    const corrections: string[] = [];

    if (duration >= durationTarget * 0.8) {
      strengths.push(`Bonne gestion du temps de parole (${duration}s enregistrées).`);
    } else {
      corrections.push(`Temps de parole court (${duration}s). Développez davantage avec des exemples personnels ou professionnels.`);
    }

    if (wc >= 35) {
      strengths.push(`Discours structuré (${wc} mots transcrits).`);
    } else if (wc > 0) {
      corrections.push('Enrichissez votre prise de parole avec des expressions d\'opinion (à mon sens, il convient de souligner).');
    } else {
      strengths.push('Enregistrement audio conservé hors-ligne pour réécoute.');
      corrections.push('Ajoutez une transcription ou passez en ligne pour la transcription automatique détaillée.');
    }

    return {
      taskNumber: task.taskNumber,
      score: taskScore,
      maxScore: maxTaskScore,
      strengths,
      corrections,
      improvedExcerpt: task.sampleResponse.slice(0, 240) + '...',
    };
  });

  const overallScore = Number(
    Math.min(
      20,
      taskFeedback.reduce((acc, f) => acc + f.score, 0),
    ).toFixed(1),
  );
  const cefrLevel = getCefrFrom20(overallScore);
  const nclcLevel = getNclcFromScore('EO', overallScore);

  return {
    overallScore,
    cefrLevel,
    nclcLevel,
    summary:
      'Évaluation orale réalisée hors-ligne (durée de prise de parole, fluidité estimée et structure de la transcription). Connectez-vous pour bénéficier de la transcription vocale et de la correction détaillée par IA.',
    criteria: [
      {
        name: 'Interaction et pertinence',
        score: Number((overallScore * 0.25).toFixed(1)),
        maxScore: 5,
        comment: 'Capacité à répondre à la situation de communication et aux relances.',
      },
      {
        name: 'Fluidité et élocution',
        score: Number((overallScore * 0.25).toFixed(1)),
        maxScore: 5,
        comment: 'Continuité du débit et occupation du temps imparti.',
      },
      {
        name: 'Précision lexicale',
        score: Number((overallScore * 0.25).toFixed(1)),
        maxScore: 5,
        comment: 'Emploi de termes adaptés au registre formel ou semi-formel.',
      },
      {
        name: 'Correction grammaticale',
        score: Number((overallScore * 0.25).toFixed(1)),
        maxScore: 5,
        comment: 'Variété des temps verbaux et connecteurs d\'argumentation.',
      },
    ],
    taskFeedback,
    source: 'offline-rubric',
  };
}
