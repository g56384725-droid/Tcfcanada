import type { MockTestSeries } from '../types/tcf';
import { SERIES_1_CO } from './series1_co';
import { SERIES_1_CE } from './series1_ce';
import { SERIES_1_EE, SERIES_1_EO } from './series1_prod';
import { SERIES_2_AND_3 } from './series2_3';
import { EXTRA_CO_QUESTIONS } from './extra_co_questions';
import { EXTRA_CE_QUESTIONS } from './extra_ce_questions';
import { assembleFullTcfPaper } from './fullExamBuilder';

const CO_POOL = [
  ...SERIES_2_AND_3.flatMap((s) => s.coQuestions),
  ...EXTRA_CO_QUESTIONS,
  ...SERIES_1_CO,
];

const CE_POOL = [
  ...SERIES_2_AND_3.flatMap((s) => s.ceQuestions),
  ...EXTRA_CE_QUESTIONS,
  ...SERIES_1_CE,
];

export const TCF_SERIES: MockTestSeries[] = [
  {
    id: 'serie-1',
    title: 'Série 1 — Vie quotidienne & Intégration au Canada',
    subtitle: 'Examen officiel complet · 39 CO · 39 CE · 3 EE · 3 EO',
    theme: 'Format intégral TCF Canada (A1 à C2) · Contextes canadiens authentiques',
    estimatedMinutes: {
      CO: 35,
      CE: 60,
      EE: 60,
      EO: 12,
    },
    coQuestions: SERIES_1_CO,
    ceQuestions: SERIES_1_CE,
    eeTasks: SERIES_1_EE,
    eoTasks: SERIES_1_EO,
  },
  {
    ...SERIES_2_AND_3[0],
    subtitle: 'Examen complet · 39 CO · 39 CE · 3 EE · 3 EO',
    estimatedMinutes: { CO: 35, CE: 60, EE: 60, EO: 12 },
    coQuestions: assembleFullTcfPaper(
      'serie-2-co',
      SERIES_2_AND_3[0].coQuestions,
      CO_POOL,
      202,
      ['travail', 'emploi', 'administration', 'service', 'bureau', 'marché'],
    ),
    ceQuestions: assembleFullTcfPaper(
      'serie-2-ce',
      SERIES_2_AND_3[0].ceQuestions,
      CE_POOL,
      202,
      ['travail', 'carrière', 'politique', 'gouvernance', 'note interne'],
    ),
  },
  {
    ...SERIES_2_AND_3[1],
    subtitle: 'Examen complet · 39 CO · 39 CE · 3 EE · 3 EO',
    estimatedMinutes: { CO: 35, CE: 60, EE: 60, EO: 12 },
    coQuestions: assembleFullTcfPaper(
      'serie-3-co',
      SERIES_2_AND_3[1].coQuestions,
      CO_POOL,
      303,
      ['culture', 'écologie', 'sciences', 'médias', 'philosophie'],
    ),
    ceQuestions: assembleFullTcfPaper(
      'serie-3-ce',
      SERIES_2_AND_3[1].ceQuestions,
      CE_POOL,
      303,
      ['culture', 'architecture', 'sciences', 'économie culturelle'],
    ),
  },
];

export const SECTION_LABELS = {
  CO: {
    code: 'CO',
    name: 'Compréhension Orale',
    shortName: 'Écoute',
    officialMinutes: 35,
    officialQuestions: 39,
    description: 'Écoute d’extraits authentiques (annonces, conversations, chroniques radio) avec questions progressives A1 à C2.',
  },
  CE: {
    code: 'CE',
    name: 'Compréhension Écrite',
    shortName: 'Lecture',
    officialMinutes: 60,
    officialQuestions: 39,
    description: 'Lecture de documents pratiques, articles de presse, notes administratives et essais argumentatifs.',
  },
  EE: {
    code: 'EE',
    name: 'Expression Écrite',
    shortName: 'Écrit',
    officialMinutes: 60,
    officialQuestions: 3,
    description: '3 tâches progressives : message court (60–120 mots), récit d’expérience (120–150 mots) et synthèse argumentée (120–180 mots).',
  },
  EO: {
    code: 'EO',
    name: 'Expression Orale',
    shortName: 'Oral',
    officialMinutes: 12,
    officialQuestions: 3,
    description: '3 tâches officielles : entretien dirigé (2 min), jeu de rôle en interaction (2 min prép + 3 min 30) et point de vue (4 min 30).',
  },
} as const;
