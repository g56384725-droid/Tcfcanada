import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Headphones, Mic, PenTool, Play, Search, TimerOff } from 'lucide-react';
import type { ExamMode, MockTestSeries, SectionId, TopicChallenge } from '../types/tcf';
import { SECTION_LABELS } from '../data/tcfBank';
import { TOPICS_BY_SECTION } from '../data/topicsBank';

interface TestCatalogViewProps {
  seriesList: MockTestSeries[];
  offlinePackIds: string[];
  initialSection?: SectionId;
  onStartSection: (
    seriesId: string,
    section: SectionId,
    mode: ExamMode,
    options?: { expressLimit?: number; untimed?: boolean },
  ) => void;
  onStartTopic: (topic: TopicChallenge, mode: ExamMode, untimed: boolean) => void;
}

const SECTIONS: SectionId[] = ['CO', 'CE', 'EE', 'EO'];

export const TestCatalogView: React.FC<TestCatalogViewProps> = ({
  seriesList,
  offlinePackIds,
  initialSection = 'CO',
  onStartSection,
  onStartTopic,
}) => {
  const [selectedSection, setSelectedSection] = useState<SectionId>(initialSection);
  const [selectedMode, setSelectedMode] = useState<ExamMode>('exam');
  const [untimed, setUntimed] = useState(false);
  const [topicQuery, setTopicQuery] = useState('');
  const [expressMode, setExpressMode] = useState(false);

  useEffect(() => {
    setSelectedSection(initialSection);
  }, [initialSection]);

  const topics = TOPICS_BY_SECTION[selectedSection];
  const filteredTopics = topicQuery.trim()
    ? topics.filter((t) => {
        const q = topicQuery.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.theme.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.levelRange.toLowerCase().includes(q)
        );
      })
    : topics;

  const sectionIcon = (sec: SectionId) => {
    if (sec === 'CO') return <Headphones className="h-4 w-4" aria-hidden="true" />;
    if (sec === 'CE') return <BookOpen className="h-4 w-4" aria-hidden="true" />;
    if (sec === 'EE') return <PenTool className="h-4 w-4" aria-hidden="true" />;
    return <Mic className="h-4 w-4" aria-hidden="true" />;
  };

  return (
    <div className="space-y-12">
      {/* Top Header + Mode & Timer Switchers */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            4 épreuves · 40 sujets complets (39 questions CO/CE · 3 tâches EE/EO) · 3 séries
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-slate-950 dark:text-white">
            Choisir une épreuve et un sujet précis
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Chaque sujet propose le <strong>format officiel complet</strong> (39 questions progressives A1–C2 pour CO/CE, 3 tâches pour EE/EO). Passez-le avec ou sans chronomètre.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Exam vs Practice mode */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setSelectedMode('exam')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedMode === 'exam'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Mode Examen
            </button>
            <button
              type="button"
              onClick={() => setSelectedMode('practice')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedMode === 'practice'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Entraînement guidé
            </button>
          </div>

          {/* Timer Enabled / Disabled Toggle */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setUntimed(false)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                !untimed
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chrono activé</span>
            </button>
            <button
              type="button"
              onClick={() => setUntimed(true)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                untimed
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <TimerOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sans chronomètre</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section Selector Tabs + 10 Topics Grid */}
      <section aria-labelledby="topics-selector-title" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Sélection de l’épreuve"
            className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-900"
          >
            {SECTIONS.map((sec) => {
              const active = selectedSection === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedSection(sec);
                    setTopicQuery('');
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {sectionIcon(sec)}
                  <span>{SECTION_LABELS[sec].name}</span>
                  <span className="font-mono text-[11px] opacity-75">(10)</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              placeholder="Filtrer un sujet (ex. logement, santé...)"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="topics-selector-title" className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            10 sujets complets — {SECTION_LABELS[selectedSection].name}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {SECTION_LABELS[selectedSection].description}
          </span>
        </div>

        {filteredTopics.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Aucun sujet ne correspond à « {topicQuery} ».
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredTopics.map((topic) => {
              const itemCount =
                topic.section === 'CO'
                  ? topic.coQuestions?.length || 0
                  : topic.section === 'CE'
                    ? topic.ceQuestions?.length || 0
                    : topic.section === 'EE'
                      ? topic.eeTasks?.length || 0
                      : topic.eoTasks?.length || 0;
              const unitLabel =
                topic.section === 'CO' || topic.section === 'CE' ? 'questions' : 'tâches officielles';

              return (
                <article
                  key={topic.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                        Sujet {String(topic.topicNumber).padStart(2, '0')} · {topic.theme}
                      </span>
                      <span className="font-mono tabular-nums">
                        {topic.levelRange} · {itemCount} {unitLabel} ·{' '}
                        {untimed ? 'Temps libre' : `${topic.estimatedMinutes} min`}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold text-slate-950 dark:text-white">
                      {topic.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {topic.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedMode === 'exam' ? 'Conditions examen' : 'Entraînement guidé'} ·{' '}
                      {untimed ? 'Chrono désactivé' : 'Chrono officiel'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartTopic(topic, selectedMode, untimed)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Passer ce sujet</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Complete Mock Exam Series */}
      <section className="space-y-6 border-t border-slate-200 pt-10 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
              Examens blancs intégraux (Séries 1 à 3)
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Toutes les séries proposent désormais le format officiel complet (39 CO · 39 CE · 3 EE · 3 EO).
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={expressMode}
              onChange={(e) => setExpressMode(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Format Express (10 questions CO/CE)</span>
          </label>
        </div>

        <div className="space-y-5">
          {seriesList.map((series) => {
            const isCachedOffline = offlinePackIds.includes(series.id);
            return (
              <div
                key={series.id}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {series.subtitle}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-slate-950 dark:text-white">
                      {series.title}
                    </h3>
                  </div>

                  {isCachedOffline && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Disponible hors-ligne
                    </span>
                  )}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {SECTIONS.map((sec) => {
                    const label = SECTION_LABELS[sec];
                    const count =
                      sec === 'CO'
                        ? expressMode
                          ? Math.min(10, series.coQuestions.length)
                          : series.coQuestions.length
                        : sec === 'CE'
                          ? expressMode
                            ? Math.min(10, series.ceQuestions.length)
                            : series.ceQuestions.length
                          : sec === 'EE'
                            ? series.eeTasks.length
                            : series.eoTasks.length;

                    const mins =
                      expressMode && (sec === 'CO' || sec === 'CE')
                        ? 12
                        : series.estimatedMinutes[sec];

                    return (
                      <div
                        key={sec}
                        className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono font-medium">
                              {count} {sec === 'CO' || sec === 'CE' ? 'questions' : 'tâches'} ·{' '}
                              {untimed ? 'Temps libre' : `${mins} min`}
                            </span>
                            <span className="text-blue-700 dark:text-blue-400">{sectionIcon(sec)}</span>
                          </div>
                          <h4 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {label.name}
                          </h4>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onStartSection(series.id, sec, selectedMode, {
                              expressLimit: expressMode && (sec === 'CO' || sec === 'CE') ? 10 : undefined,
                              untimed,
                            })
                          }
                          className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors cursor-pointer"
                        >
                          Démarrer ({untimed ? 'Sans chrono' : selectedMode === 'exam' ? 'Chrono' : 'Guidé'})
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
