import type { TestItem } from '../types';
import { BONE_LEARNING_UNIT } from './boneUnitData';

/**
 * Kuratierte Klassen-Tests & Lerneinheiten für 3BT1.
 */
export const CURATED_TESTS: TestItem[] = [
  {
    id: 'anatomie-knochen-1',
    title: 'Aufbau & Funktion unserer Knochen',
    subject: 'anatomie',
    date: 'Lerneinheit 1',
    desc: 'Komplette Prüfungsvorbereitung: Lernzusammenfassung, Audio-Podcast, Mindmap, 3-Level-Karteikarten (Grün/Orange/Rot) und mehrere Probetests mit Bilder-Beschriftung & Noten-Auswertung.',
    summary: BONE_LEARNING_UNIT.summaryIntro,
    tasks: 'Interaktive Probetests (Single Choice, Multiple Answer, Offene Fragen & Bilder beschriften) im Lernstudio öffnen.',
    mindmap: 'Interaktive Mindmap & NotebookLM-Verknüpfung im Lernstudio öffnen.',
    visibility: 'class',
    authorUid: 'curated',
    unit: BONE_LEARNING_UNIT,
  },
];
