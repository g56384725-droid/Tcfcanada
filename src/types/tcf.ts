export type SectionId = 'CO' | 'CE' | 'EE' | 'EO';

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type ExamMode = 'exam' | 'practice';

export interface MCQQuestion {
  id: string;
  number: number;
  level: CEFRLevel;
  weight: number; // 1 (A1-A2), 2 (B1-B2), 3 (C1-C2)
  category: string;
  prompt: string;
  // For Compréhension Écrite
  passageTitle?: string;
  passageSource?: string;
  passageText?: string;
  // For Compréhension Orale
  audioScript?: string;
  audioVoice?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  audioStyle?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  justificationQuote?: string;
}

export interface WritingTask {
  taskNumber: 1 | 2 | 3;
  title: string;
  context: string;
  prompt: string;
  minWords: number;
  maxWords: number;
  recommendedMinutes: number;
  tips: string[];
  sampleResponse: string;
}

export interface SpeakingTask {
  taskNumber: 1 | 2 | 3;
  title: string;
  subtitle: string;
  prepSeconds: number;
  speakSeconds: number;
  prompt: string;
  rolePlayContext?: string;
  examinerFollowUps: string[];
  tips: string[];
  sampleResponse: string;
}

export interface MockTestSeries {
  id: string;
  title: string;
  subtitle: string;
  theme: string;
  estimatedMinutes: {
    CO: number;
    CE: number;
    EE: number;
    EO: number;
  };
  coQuestions: MCQQuestion[];
  ceQuestions: MCQQuestion[];
  eeTasks: WritingTask[];
  eoTasks: SpeakingTask[];
}

export interface TopicChallenge {
  id: string;
  section: SectionId;
  topicNumber: number;
  title: string;
  theme: string;
  levelRange: string;
  estimatedMinutes: number;
  description: string;
  coQuestions?: MCQQuestion[];
  ceQuestions?: MCQQuestion[];
  eeTasks?: WritingTask[];
  eoTasks?: SpeakingTask[];
}

export interface EvaluationCriterion {
  name: string;
  score: number;
  maxScore: number;
  comment: string;
}

export interface TaskFeedback {
  taskNumber: number;
  score: number;
  maxScore: number;
  strengths: string[];
  corrections: string[];
  improvedExcerpt: string;
}

export interface ProductiveEvaluation {
  overallScore: number; // /20
  cefrLevel: CEFRLevel;
  nclcLevel: number;
  summary: string;
  criteria: EvaluationCriterion[];
  taskFeedback: TaskFeedback[];
  source: 'ai' | 'offline-rubric';
}

export interface WritingResponseItem {
  taskNumber: 1 | 2 | 3;
  text: string;
  wordCount: number;
}

export interface SpeakingResponseItem {
  taskNumber: 1 | 2 | 3;
  transcript: string;
  durationSec: number;
  audioDataUrl?: string;
}

export interface ExamAttempt {
  id: string;
  userId: string;
  seriesId: string;
  topicId?: string;
  seriesTitle: string;
  section: SectionId;
  mode: ExamMode;
  startedAt: string;
  completedAt: string;
  durationUsedSec: number;
  rawScore: number;
  maxRawScore: number;
  tcfScore: number; // 100-699 for CO/CE, 0-20 for EE/EO
  cefrLevel: CEFRLevel;
  nclcLevel: number;
  mcqAnswers?: Record<string, number>;
  flaggedIds?: string[];
  writingResponses?: WritingResponseItem[];
  speakingResponses?: SpeakingResponseItem[];
  evaluation?: ProductiveEvaluation;
  completedOffline?: boolean;
  untimed?: boolean;
}

export interface ActiveExamDraft {
  id: string;
  userId: string;
  seriesId: string;
  topicId?: string;
  section: SectionId;
  mode: ExamMode;
  startedAt: string;
  remainingSec: number;
  currentIndex: number;
  mcqAnswers: Record<string, number>;
  flaggedIds: string[];
  playCounts: Record<string, number>;
  writingTexts: Record<number, string>;
  speakingTranscripts: Record<number, string>;
  speakingDurations: Record<number, number>;
  untimed?: boolean;
  elapsedSec?: number;
  updatedAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  targetNclc: number;
  createdAt: string;
  isDemo?: boolean;
  passwordHash?: string;
  salt?: string;
}
