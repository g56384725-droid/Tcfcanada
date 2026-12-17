import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import type {
  ActiveExamDraft,
  ExamAttempt,
  ExamMode,
  ProductiveEvaluation,
  SectionId,
  SpeakingResponseItem,
  TopicChallenge,
  UserAccount,
  WritingResponseItem,
} from './types/tcf';
import { TCF_SERIES } from './data/tcfBank';
import { findTopicById } from './data/topicsBank';
import {
  DEMO_USER,
  deleteDraft,
  deleteExamAttempt,
  getCachedAudioCount,
  getOfflinePacks,
  getSavedTheme,
  getUserAttempts,
  getUserDrafts,
  initializeUserSession,
  saveDraft,
  saveExamAttempt,
  saveOfflinePack,
  setSavedTheme,
  updateUserTargetNclc,
} from './services/offlineStore';
import { calculateWeightedMcqMetrics } from './utils/nclc';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { Header, type AppView } from './components/Header';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { TestCatalogView } from './components/TestCatalogView';
import { ExamRunnerMCQ } from './components/ExamRunnerMCQ';
import { ExamRunnerWriting } from './components/ExamRunnerWriting';
import { ExamRunnerSpeaking } from './components/ExamRunnerSpeaking';
import { CorrectionView } from './components/CorrectionView';
import { OfflineHubView } from './components/OfflineHubView';
import { NclcGuideView } from './components/NclcGuideView';

interface ActiveExamSession {
  draftId: string;
  seriesId: string;
  topicId?: string;
  section: SectionId;
  mode: ExamMode;
  expressLimit?: number;
  untimed?: boolean;
  initialDraft?: ActiveExamDraft;
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());
  const [user, setUser] = useState<UserAccount>(DEMO_USER);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [drafts, setDrafts] = useState<ActiveExamDraft[]>([]);
  const [offlinePackIds, setOfflinePackIds] = useState<string[]>([]);
  const [cachedAudioCount, setCachedAudioCount] = useState(0);

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [catalogSection, setCatalogSection] = useState<SectionId>('CO');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeExam, setActiveExam] = useState<ActiveExamSession | null>(null);
  const [selectedAttempt, setSelectedAttempt] = useState<ExamAttempt | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const refreshUserData = useCallback(async (userId: string) => {
    const [att, drf, packs, audioCnt] = await Promise.all([
      getUserAttempts(userId),
      getUserDrafts(userId),
      getOfflinePacks(),
      getCachedAudioCount(),
    ]);
    setAttempts(att);
    setDrafts(drf);
    setOfflinePackIds(packs.map((p) => p.id));
    setCachedAudioCount(audioCnt);
  }, []);

  useEffect(() => {
    setSavedTheme(theme);
  }, [theme]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const active = await initializeUserSession();
        // Ensure series 1 is always pre-cached for instant offline training
        const existingPacks = await getOfflinePacks();
        if (existingPacks.length === 0) {
          await saveOfflinePack(TCF_SERIES[0]);
        }
        if (!mounted) return;
        setUser(active);
        await refreshUserData(active.id);
      } finally {
        if (mounted) setHydrated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshUserData]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleAuthSuccess = async (account: UserAccount) => {
    setUser(account);
    await refreshUserData(account.id);
  };

  const handleChangeTargetNclc = async (target: number) => {
    setUser((prev) => ({ ...prev, targetNclc: target }));
    await updateUserTargetNclc(user.id, target);
  };

  const handleStartSection = (
    seriesId: string,
    section: SectionId,
    mode: ExamMode = 'exam',
    options?: { expressLimit?: number; untimed?: boolean },
  ) => {
    const draftId = `draft_${user.id}_${seriesId}_${section}`;
    setActiveExam({
      draftId,
      seriesId,
      section,
      mode,
      expressLimit: options?.expressLimit,
      untimed: options?.untimed,
    });
    setActiveView('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTopic = (topic: TopicChallenge, mode: ExamMode = 'exam', untimed = false) => {
    const draftId = `draft_${user.id}_${topic.id}`;
    setActiveExam({
      draftId,
      seriesId: 'topic-bank',
      topicId: topic.id,
      section: topic.section,
      mode,
      untimed,
    });
    setActiveView('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeDraft = (draft: ActiveExamDraft) => {
    setActiveExam({
      draftId: draft.id,
      seriesId: draft.seriesId,
      topicId: draft.topicId,
      section: draft.section,
      mode: draft.mode,
      untimed: draft.untimed,
      initialDraft: draft,
    });
    setActiveView('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeTopic = useMemo(() => findTopicById(activeExam?.topicId), [activeExam?.topicId]);

  const handleSaveDraft = useCallback(
    (patch: Partial<ActiveExamDraft>) => {
      if (!activeExam) return;
      const series = TCF_SERIES.find((s) => s.id === activeExam.seriesId) || TCF_SERIES[0];
      const defaultRemaining = activeTopic
        ? activeTopic.estimatedMinutes * 60
        : series.estimatedMinutes[activeExam.section] * 60;
      const draft: ActiveExamDraft = {
        id: activeExam.draftId,
        userId: user.id,
        seriesId: activeExam.seriesId,
        topicId: activeExam.topicId,
        section: activeExam.section,
        mode: activeExam.mode,
        startedAt: activeExam.initialDraft?.startedAt || new Date().toISOString(),
        remainingSec: patch.remainingSec ?? activeExam.initialDraft?.remainingSec ?? defaultRemaining,
        elapsedSec: patch.elapsedSec ?? activeExam.initialDraft?.elapsedSec ?? 0,
        untimed: patch.untimed ?? activeExam.initialDraft?.untimed ?? activeExam.untimed ?? false,
        currentIndex: patch.currentIndex ?? activeExam.initialDraft?.currentIndex ?? 0,
        mcqAnswers: patch.mcqAnswers ?? activeExam.initialDraft?.mcqAnswers ?? {},
        flaggedIds: patch.flaggedIds ?? activeExam.initialDraft?.flaggedIds ?? [],
        playCounts: patch.playCounts ?? activeExam.initialDraft?.playCounts ?? {},
        writingTexts: patch.writingTexts ?? activeExam.initialDraft?.writingTexts ?? {},
        speakingTranscripts:
          patch.speakingTranscripts ?? activeExam.initialDraft?.speakingTranscripts ?? {},
        speakingDurations:
          patch.speakingDurations ?? activeExam.initialDraft?.speakingDurations ?? {},
        updatedAt: new Date().toISOString(),
      };
      void saveDraft(draft);
    },
    [activeExam, activeTopic, user.id],
  );

  const activeSeries = useMemo(() => {
    if (!activeExam) return TCF_SERIES[0];
    return TCF_SERIES.find((s) => s.id === activeExam.seriesId) || TCF_SERIES[0];
  }, [activeExam]);

  const activeExamTitle = activeTopic
    ? `Sujet ${activeTopic.topicNumber} — ${activeTopic.title}`
    : activeSeries.title;

  const handleMcqSubmit = async (result: {
    answers: Record<string, number>;
    flaggedIds: string[];
    durationUsedSec: number;
    untimed: boolean;
  }) => {
    if (!activeExam || (activeExam.section !== 'CO' && activeExam.section !== 'CE')) return;
    const rawQuestions = activeTopic
      ? (activeExam.section === 'CO' ? activeTopic.coQuestions : activeTopic.ceQuestions) || []
      : activeExam.section === 'CO'
        ? activeSeries.coQuestions
        : activeSeries.ceQuestions;
    const questions = activeExam.expressLimit
      ? rawQuestions.slice(0, activeExam.expressLimit)
      : rawQuestions;

    const metrics = calculateWeightedMcqMetrics(activeExam.section, questions, result.answers);

    const attempt: ExamAttempt = {
      id: `att_${crypto.randomUUID()}`,
      userId: user.id,
      seriesId: activeExam.topicId ? 'topic-bank' : activeSeries.id,
      topicId: activeExam.topicId,
      seriesTitle: activeExamTitle,
      section: activeExam.section,
      mode: activeExam.mode,
      startedAt: activeExam.initialDraft?.startedAt || new Date().toISOString(),
      completedAt: new Date().toISOString(),
      durationUsedSec: result.durationUsedSec,
      rawScore: metrics.rawScore,
      maxRawScore: metrics.maxRawScore,
      tcfScore: metrics.tcfScore,
      cefrLevel: metrics.cefrLevel,
      nclcLevel: metrics.nclcLevel,
      mcqAnswers: result.answers,
      flaggedIds: result.flaggedIds,
      completedOffline: !isOnline,
      untimed: result.untimed,
    };

    await saveExamAttempt(attempt);
    await deleteDraft(activeExam.draftId);
    await refreshUserData(user.id);
    setActiveExam(null);
    setSelectedAttempt(attempt);
    setActiveView('correction');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWritingSubmit = async (result: {
    responses: WritingResponseItem[];
    evaluation: ProductiveEvaluation;
    durationUsedSec: number;
    untimed: boolean;
  }) => {
    if (!activeExam) return;
    const attempt: ExamAttempt = {
      id: `att_${crypto.randomUUID()}`,
      userId: user.id,
      seriesId: activeExam.topicId ? 'topic-bank' : activeSeries.id,
      topicId: activeExam.topicId,
      seriesTitle: activeExamTitle,
      section: 'EE',
      mode: activeExam.mode,
      startedAt: activeExam.initialDraft?.startedAt || new Date().toISOString(),
      completedAt: new Date().toISOString(),
      durationUsedSec: result.durationUsedSec,
      rawScore: result.evaluation.overallScore,
      maxRawScore: 20,
      tcfScore: result.evaluation.overallScore,
      cefrLevel: result.evaluation.cefrLevel,
      nclcLevel: result.evaluation.nclcLevel,
      writingResponses: result.responses,
      evaluation: result.evaluation,
      completedOffline: !isOnline || result.evaluation.source === 'offline-rubric',
      untimed: result.untimed,
    };

    await saveExamAttempt(attempt);
    await deleteDraft(activeExam.draftId);
    await refreshUserData(user.id);
    setActiveExam(null);
    setSelectedAttempt(attempt);
    setActiveView('correction');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSpeakingSubmit = async (result: {
    responses: SpeakingResponseItem[];
    evaluation: ProductiveEvaluation;
    durationUsedSec: number;
    untimed: boolean;
  }) => {
    if (!activeExam) return;
    const attempt: ExamAttempt = {
      id: `att_${crypto.randomUUID()}`,
      userId: user.id,
      seriesId: activeExam.topicId ? 'topic-bank' : activeSeries.id,
      topicId: activeExam.topicId,
      seriesTitle: activeExamTitle,
      section: 'EO',
      mode: activeExam.mode,
      startedAt: activeExam.initialDraft?.startedAt || new Date().toISOString(),
      completedAt: new Date().toISOString(),
      durationUsedSec: result.durationUsedSec,
      rawScore: result.evaluation.overallScore,
      maxRawScore: 20,
      tcfScore: result.evaluation.overallScore,
      cefrLevel: result.evaluation.cefrLevel,
      nclcLevel: result.evaluation.nclcLevel,
      speakingResponses: result.responses,
      evaluation: result.evaluation,
      completedOffline: !isOnline || result.evaluation.source === 'offline-rubric',
      untimed: result.untimed,
    };

    await saveExamAttempt(attempt);
    await deleteDraft(activeExam.draftId);
    await refreshUserData(user.id);
    setActiveExam(null);
    setSelectedAttempt(attempt);
    setActiveView('correction');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteAttempt = async (attemptId: string) => {
    await deleteExamAttempt(attemptId);
    await refreshUserData(user.id);
  };

  const handleExitExam = () => {
    setActiveView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onQuickStart={() => {
          if (activeExam) {
            setActiveView('exam');
          } else {
            setActiveView('catalog');
          }
        }}
        isInExam={Boolean(activeExam)}
      />

      {activeView !== 'exam' && (
        <WorkspaceToolbar
          user={user}
          theme={theme}
          isOnline={isOnline}
          onToggleTheme={handleToggleTheme}
          onOpenAuth={() => setAuthModalOpen(true)}
          onChangeTargetNclc={(t) => void handleChangeTargetNclc(t)}
        />
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {!hydrated ? (
          <div className="space-y-4">
            <div className="h-44 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-36 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
              ))}
            </div>
          </div>
        ) : activeView === 'exam' && activeExam ? (
          <>
            {(activeExam.section === 'CO' || activeExam.section === 'CE') && (
              <ExamRunnerMCQ
                seriesTitle={activeExamTitle}
                section={activeExam.section}
                mode={activeExam.mode}
                questions={(activeTopic
                  ? (activeExam.section === 'CO'
                      ? activeTopic.coQuestions
                      : activeTopic.ceQuestions) || []
                  : activeExam.section === 'CO'
                    ? activeSeries.coQuestions
                    : activeSeries.ceQuestions
                ).slice(0, activeExam.expressLimit || 39)}
                initialRemainingSec={
                  activeTopic
                    ? activeTopic.estimatedMinutes * 60
                    : activeExam.expressLimit
                      ? 12 * 60
                      : activeSeries.estimatedMinutes[activeExam.section] * 60
                }
                initialUntimed={Boolean(activeExam.untimed)}
                initialDraft={activeExam.initialDraft}
                onSaveDraft={handleSaveDraft}
                onSubmit={(res) => void handleMcqSubmit(res)}
                onExit={handleExitExam}
              />
            )}

            {activeExam.section === 'EE' && (
              <ExamRunnerWriting
                seriesTitle={activeExamTitle}
                mode={activeExam.mode}
                tasks={activeTopic?.eeTasks || activeSeries.eeTasks}
                initialRemainingSec={
                  (activeTopic?.estimatedMinutes ?? activeSeries.estimatedMinutes.EE) * 60
                }
                initialUntimed={Boolean(activeExam.untimed)}
                initialDraft={activeExam.initialDraft}
                isOnline={isOnline}
                onSaveDraft={handleSaveDraft}
                onSubmit={(res) => void handleWritingSubmit(res)}
                onExit={handleExitExam}
              />
            )}

            {activeExam.section === 'EO' && (
              <ExamRunnerSpeaking
                seriesTitle={activeExamTitle}
                mode={activeExam.mode}
                tasks={activeTopic?.eoTasks || activeSeries.eoTasks}
                initialUntimed={Boolean(activeExam.untimed)}
                initialDraft={activeExam.initialDraft}
                isOnline={isOnline}
                onSaveDraft={handleSaveDraft}
                onSubmit={(res) => void handleSpeakingSubmit(res)}
                onExit={handleExitExam}
              />
            )}
          </>
        ) : activeView === 'correction' && selectedAttempt ? (
          <CorrectionView
            attempt={selectedAttempt}
            series={TCF_SERIES.find((s) => s.id === selectedAttempt.seriesId)}
            topic={findTopicById(selectedAttempt.topicId)}
            targetNclc={user.targetNclc}
            onBack={() => setActiveView('dashboard')}
          />
        ) : activeView === 'catalog' ? (
          <TestCatalogView
            seriesList={TCF_SERIES}
            offlinePackIds={offlinePackIds}
            initialSection={catalogSection}
            onStartSection={handleStartSection}
            onStartTopic={handleStartTopic}
          />
        ) : activeView === 'offline' ? (
          <OfflineHubView
            user={user}
            isOnline={isOnline}
            seriesList={TCF_SERIES}
            offlinePackIds={offlinePackIds}
            cachedAudioCount={cachedAudioCount}
            onPacksUpdated={() => refreshUserData(user.id)}
            onProgressImported={() => refreshUserData(user.id)}
          />
        ) : activeView === 'nclc-guide' ? (
          <NclcGuideView />
        ) : (
          <DashboardView
            user={user}
            attempts={attempts}
            drafts={drafts}
            onStartQuickExam={(sec) => {
              setCatalogSection(sec);
              setActiveView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCatalog={() => {
              setCatalogSection('CO');
              setActiveView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onViewCorrection={(att) => {
              setSelectedAttempt(att);
              setActiveView('correction');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteAttempt={(id) => void handleDeleteAttempt(id)}
            onResumeDraft={handleResumeDraft}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span>PrépaTCF Canada — Simulation et préparation aux épreuves du TCF Canada</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('nclc-guide')}
              className="hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
            >
              Équivalences NCLC
            </button>
            <button
              type="button"
              onClick={() => setActiveView('offline')}
              className="hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
            >
              Stockage hors-ligne
            </button>
          </div>
        </div>
      </footer>

      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 shadow-lg dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mode hors-ligne actif · Données et tests locaux utilisés</span>
        </div>
      )}

      <AuthModal
        isOpen={authModalOpen}
        currentUser={user}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(acc) => void handleAuthSuccess(acc)}
      />
    </div>
  );
}
