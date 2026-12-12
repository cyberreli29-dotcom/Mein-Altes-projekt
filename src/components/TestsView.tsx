import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Headphones,
  Layers,
  Network,
} from 'lucide-react';
import { SUBJECTS, SUBJECT_MAP } from '../constants/subjects';
import type { SubjectId, TestItem } from '../types';
import { filterTestsBySubject } from '../utils/validation';
import { MascotAvatar } from './MascotAvatar';
import type { StudioStepId } from './studio/LearningUnitStudio';

interface TestsViewProps {
  tests: TestItem[];
  loading: boolean;
  onSelectTest: (test: TestItem, initialStep?: StudioStepId) => void;
}

const ANATOMY_HERO_IMAGE = '/src/assets/images/anatomy_bone_hero_1797007995497.jpg';

const STUDIO_QUICK_TILES: {
  step: StudioStepId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    step: 'media',
    title: 'Audio & 12 Folien',
    subtitle: 'Podcast + PowerPoint 1:1',
    icon: Headphones,
  },
  {
    step: 'summary',
    title: 'Zusammenfassung',
    subtitle: 'Aufbau, B-K-B & 5 Typen',
    icon: BookOpen,
  },
  {
    step: 'flashcards',
    title: '3-Level Karten',
    subtitle: 'Grün · Orange · Rot',
    icon: Layers,
  },
  {
    step: 'practice',
    title: 'Probetests & Note',
    subtitle: 'Fragen, Bilder & Maskottchen',
    icon: ClipboardCheck,
  },
];

export function TestsView({
  tests,
  loading,
  onSelectTest,
}: TestsViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const filteredTests = useMemo(
    () => filterTestsBySubject(tests, selectedSubject),
    [tests, selectedSubject]
  );

  return (
    <section aria-label="Tests und Lernmaterial" className="space-y-5 sm:space-y-6">
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-5 sm:p-7 rounded-2xl sm:rounded-3xl shadow-md">
        <p className="text-xs font-semibold text-emerald-200 mb-1">
          Klasse 3BT1 · Prüfungsvorbereitung
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold mb-1.5 text-balance">
          Tests &amp; Interaktive Lernstudios
        </h2>
        <p className="text-xs sm:text-sm text-white/90 max-w-2xl leading-relaxed">
          Wähle ein Fach oder starte direkt eine Lerneinheit mit PowerPoint-Folien,
          Audio-Podcast, Mindmap, 3-Level-Karteikarten und Probetests.
        </p>
      </div>

      {/* Mobile horizontal scroll rail, wraps cleanly on tablet/desktop */}
      <div
        id="test-filters"
        className="flex sm:flex-wrap gap-2 overflow-x-auto sm:overflow-visible no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1"
        role="group"
        aria-label="Fächer filtern"
      >
        <button
          type="button"
          onClick={() => setSelectedSubject('all')}
          className={`px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            selectedSubject === 'all'
              ? 'bg-[#0b2545] text-white border-transparent shadow-xs'
              : 'bg-white text-slate-700 border-[#d8e6df] hover:text-[#0b2545]'
          }`}
        >
          Alle Fächer
        </button>
        {SUBJECTS.map((subj) => (
          <button
            key={subj.id}
            type="button"
            onClick={() => setSelectedSubject(subj.id)}
            className={`px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedSubject === subj.id
                ? 'bg-[#0b2545] text-white border-transparent shadow-xs'
                : 'bg-white text-slate-700 border-[#d8e6df] hover:text-[#0b2545]'
            }`}
          >
            {subj.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white border border-[#d8e6df] rounded-2xl p-10 text-center text-slate-500 text-sm">
          Tests werden geladen...
        </div>
      ) : filteredTests.length === 0 ? (
        <div
          id="test-grid"
          className="bg-white border-2 border-dashed border-[#d8e6df] rounded-2xl p-8 sm:p-10 text-center"
        >
          <div className="w-20 h-24 mx-auto mb-3 flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
            <MascotAvatar mood="neutral" className="w-full h-full" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#0b2545] mb-1">
            Noch keine Tests vorhanden
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Sobald ein Test in diesem Fach ansteht, werden hier Zusammenfassungen,
            Aufgaben und Mindmaps veröffentlicht.
          </p>
        </div>
      ) : (
        <div
          id="test-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filteredTests.map((test) => {
            const meta = SUBJECT_MAP[test.subject];

            /* Visual Showcase Layout for full interactive Learning Units (like Anatomie) */
            if (test.unit) {
              return (
                <article
                  key={test.id}
                  className="md:col-span-2 lg:col-span-3 bg-white rounded-3xl border border-[#d8e6df] shadow-sm overflow-hidden transition-all"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    {/* Visual Anatomical Illustration Stage */}
                    <button
                      type="button"
                      onClick={() => onSelectTest(test, 'media')}
                      aria-label={`${test.title} öffnen`}
                      className="lg:col-span-5 relative min-h-[220px] sm:min-h-[280px] lg:min-h-full bg-[#f1f5f9] overflow-hidden group cursor-pointer text-left"
                    >
                      {!heroImgFailed ? (
                        <img
                          src={ANATOMY_HERO_IMAGE}
                          alt="Anatomischer Querschnitt eines menschlichen Röhrenknochens"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgFailed(true)}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-[#0b2545] to-[#0d9488] flex flex-col items-center justify-center p-6 text-white">
                          <BookOpen className="w-12 h-12 opacity-90 mb-2" />
                          <span className="font-display font-bold text-base">
                            {test.title}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b2545]/85 via-[#0b2545]/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                          <span>{meta?.label || test.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{test.date}</span>
                        </div>
                        <div className="font-mono text-xs text-white/90 tabular-nums mt-0.5">
                          {test.unit.slides.length} Folien · 3 Karten-Level ·{' '}
                          {test.unit.practiceTests.length} Probetests
                        </div>
                      </div>
                    </button>

                    {/* Structured Interactive Module Deck */}
                    <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1.5">
                          <span className="text-[#0d9488]">
                            {meta?.label || test.subject}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{test.unit.unitCode}</span>
                        </div>

                        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0b2545] text-balance leading-tight">
                          {test.title}
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed mt-2 max-w-2xl">
                          Wähle direkt einen Lernbereich oder starte Schritt für Schritt
                          mit Audio, PowerPoint-Folien und Probetest.
                        </p>

                        {/* 4 Visual Interactive Quick-Jump Tiles */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 mt-5">
                          {STUDIO_QUICK_TILES.map((tile) => {
                            const Icon = tile.icon;
                            return (
                              <button
                                key={tile.step}
                                type="button"
                                onClick={() => onSelectTest(test, tile.step)}
                                className="flex items-center gap-3 p-3.5 min-h-[56px] rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/60 hover:border-[#0d9488] text-left transition-colors cursor-pointer group"
                              >
                                <span className="w-10 h-10 rounded-xl bg-white border border-slate-200 group-hover:border-[#0d9488] flex items-center justify-center text-[#0d9488] shrink-0">
                                  <Icon className="w-5 h-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-display text-sm font-bold text-[#0b2545] truncate">
                                    {tile.title}
                                  </span>
                                  <span className="block text-xs text-slate-500 truncate">
                                    {tile.subtitle}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectTest(test, 'mindmap')}
                          className="inline-flex items-center justify-center sm:justify-start gap-2 min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0b2545] cursor-pointer whitespace-nowrap"
                        >
                          <Network className="w-4 h-4 text-[#0d9488]" />
                          <span>Interaktive Mindmap öffnen</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectTest(test, 'media')}
                          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap"
                        >
                          <span>Lernstudio öffnen</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            }

            /* Standard Firestore Test Card */
            return (
              <article
                key={test.id}
                onClick={() => onSelectTest(test)}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-[#d8e6df] shadow-xs hover:shadow-md hover:border-[#0d9488] transition-all flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2 text-xs text-slate-500 font-semibold">
                    <span className="text-[#0d9488] uppercase tracking-wide">
                      {meta?.label || test.subject}
                    </span>
                    <span className="tabular-nums">{test.date}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0b2545] mb-1.5">
                    {test.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {test.desc}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTest(test);
                    }}
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#0d9488] hover:text-[#0b2545] cursor-pointer whitespace-nowrap"
                  >
                    <span>Lernmaterial öffnen</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
