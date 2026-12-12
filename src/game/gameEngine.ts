import type { TestItem } from '../types';
import type {
  DifficultyPhase,
  EnemyEntity,
  EnemyKind,
  GameQuestion,
  GateEntity,
  PlayerState,
} from './gameTypes';

export const PHYSICS_CONFIG = {
  gravity: 780, // gentle floaty fall
  flapImpulse: -300, // smooth lift per click/tap
  maxFallSpeed: 375,
  maxRiseSpeed: -350,
  floatAmpPx: 3.5, // matches mascot gentle float animation
  floatFreqRad: 3.1,
  gateIntervalObstacles: 5, // DNA Knowledge Gate appears every 5 dodged obstacles
} as const;

/**
 * Progressive enemy unlock & difficulty curve matching the exact requested order:
 * 1) Vogel only
 * 2) Großes unbewegliches Virus + Vogel
 * 3) Flaches Auf-und-Ab-Hindernis + Rest
 * 4) Kleines Gasgebilde + Rest + schnelleres Tempo
 */
export function getDifficultyPhase(score: number): DifficultyPhase {
  if (score < 3) {
    return {
      level: 1,
      title: 'Phase 1 · Bio-Vögel',
      subtitle: 'Gleite geschmeidig durch den Wind und weiche den fliegenden Vögeln aus.',
      allowedEnemies: ['bird'],
      scrollSpeed: 215,
      spawnIntervalSec: 2.05,
    };
  }
  if (score < 7) {
    return {
      level: 2,
      title: 'Phase 2 · Riesen-Viren',
      subtitle: 'Große, unbewegliche Viren blockieren jetzt weite Teile des Himmels!',
      allowedEnemies: ['bird', 'virus'],
      scrollSpeed: 245,
      spawnIntervalSec: 1.85,
    };
  }
  if (score < 12) {
    return {
      level: 3,
      title: 'Phase 3 · Schwebende Barrieren',
      subtitle: 'Flache Zell-Schleusen bewegen sich jetzt von oben nach unten.',
      allowedEnemies: ['bird', 'virus', 'flatBar'],
      scrollSpeed: 275,
      spawnIntervalSec: 1.65,
    };
  }

  const extra = Math.min(115, (score - 12) * 5.5);
  const intervalTighten = Math.min(0.45, (score - 12) * 0.02);
  return {
    level: 4,
    title: 'Phase 4 · Toxische Gaswolken',
    subtitle: 'Kleine Gasgebilde & volles Tempo — höchste Reaktions-Stufe!',
    allowedEnemies: ['bird', 'virus', 'flatBar', 'gas'],
    scrollSpeed: 305 + extra,
    spawnIntervalSec: Math.max(1.05, 1.5 - intervalTighten),
  };
}

export function createInitialPlayer(arenaHeight: number, arenaWidth: number): PlayerState {
  const clampedX = Math.max(64, Math.min(190, arenaWidth * 0.22));
  return {
    x: clampedX,
    y: arenaHeight * 0.42,
    vy: -130,
    radius: Math.max(18, Math.min(25, Math.min(arenaWidth, arenaHeight) * 0.048)),
    tiltRad: 0,
    flapBoostTimer: 0,
    invulnTimer: 0.5,
  };
}

export function applyFlapImpulse(player: PlayerState): PlayerState {
  return {
    ...player,
    vy: PHYSICS_CONFIG.flapImpulse,
    flapBoostTimer: 0.24,
  };
}

export function stepPlayerPhysics(
  player: PlayerState,
  dt: number,
  elapsedSec: number
): PlayerState {
  const nextVy = Math.max(
    PHYSICS_CONFIG.maxRiseSpeed,
    Math.min(PHYSICS_CONFIG.maxFallSpeed, player.vy + PHYSICS_CONFIG.gravity * dt)
  );
  // Subtle buoyancy float offset baked into effective feel without drifting vertical equilibrium
  const floatRipple = Math.cos(elapsedSec * PHYSICS_CONFIG.floatFreqRad) * 14 * dt;
  const nextY = player.y + nextVy * dt + floatRipple;
  const targetTilt = Math.max(-0.34, Math.min(0.42, nextVy / 680));
  const nextTilt = player.tiltRad + (targetTilt - player.tiltRad) * Math.min(1, dt * 10);

  return {
    ...player,
    y: nextY,
    vy: nextVy,
    tiltRad: nextTilt,
    flapBoostTimer: Math.max(0, player.flapBoostTimer - dt),
    invulnTimer: Math.max(0, player.invulnTimer - dt),
  };
}

/**
 * Bird flaps calmly rather than frenetically: holds glide (wingsUp) most of the cycle,
 * then dips wingsDown smoothly once or twice.
 */
export function isBirdWingsDown(elapsedSec: number, phaseOffset: number): boolean {
  const cycle = (elapsedSec + phaseOffset) % 1.45;
  return (cycle >= 0.85 && cycle < 1.08) || (cycle >= 1.22 && cycle < 1.42);
}

export function chooseEnemyKindForPhase(
  phase: DifficultyPhase,
  rng: () => number = Math.random
): EnemyKind {
  const pool = phase.allowedEnemies;
  if (pool.length === 1) return pool[0];
  // Emphasize newly unlocked enemy slightly so progression feels tangible right away
  const newest = pool[pool.length - 1];
  if (rng() < 0.42) return newest;
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? pool[0];
}

export function createEnemyEntity(
  id: number,
  kind: EnemyKind,
  arenaWidth: number,
  arenaHeight: number,
  rng: () => number = Math.random
): EnemyEntity {
  const minDim = Math.min(arenaWidth, arenaHeight);
  const baseScale = Math.max(0.72, Math.min(1.22, minDim / 520));
  const spawnX = arenaWidth + 110;
  const safePadTop = Math.max(66, arenaHeight * 0.14);
  const safePadBottom = Math.max(70, arenaHeight * 0.15);
  const usableH = Math.max(120, arenaHeight - safePadTop - safePadBottom);

  if (kind === 'virus') {
    // Large immobile storm-cloud obstacle
    const size = Math.round(138 * baseScale);
    const y = safePadTop + rng() * usableH;
    return {
      id,
      kind,
      x: spawnX + 35,
      y,
      baseY: y,
      width: size,
      height: size,
      hitboxRadiusX: size * 0.34,
      hitboxRadiusY: size * 0.34,
      speedMultiplier: 1.0, // strictly stationary relative to scrolled sky
      oscAmp: 0,
      oscFreq: 0,
      oscPhase: 0,
      wingPhaseOffset: 0,
      scored: false,
    };
  }

  if (kind === 'flatBar') {
    // Flat horizontal capsule moving up and down (not charging toward player)
    const width = Math.round(142 * baseScale);
    const height = Math.round(58 * baseScale);
    const midY = safePadTop + usableH * (0.28 + rng() * 0.44);
    const oscAmp = Math.min(usableH * 0.34, Math.max(54, arenaHeight * 0.18));
    return {
      id,
      kind,
      x: spawnX + 20,
      y: midY,
      baseY: midY,
      width,
      height,
      hitboxRadiusX: width * 0.42,
      hitboxRadiusY: height * 0.32,
      speedMultiplier: 1.0, // matches world scroll — purely vertical obstacle motion
      oscAmp,
      oscFreq: 1.65 + rng() * 0.55,
      oscPhase: rng() * Math.PI * 2,
      wingPhaseOffset: 0,
      scored: false,
    };
  }

  if (kind === 'gas') {
    // Smaller than bird, nimble late-game flying hazard
    const width = Math.round(74 * baseScale);
    const height = Math.round(58 * baseScale);
    const y = safePadTop + rng() * usableH;
    return {
      id,
      kind,
      x: spawnX,
      y,
      baseY: y,
      width,
      height,
      hitboxRadiusX: width * 0.32,
      hitboxRadiusY: height * 0.32,
      speedMultiplier: 1.24,
      oscAmp: 8 * baseScale,
      oscFreq: 2.3,
      oscPhase: rng() * Math.PI * 2,
      wingPhaseOffset: 0,
      scored: false,
    };
  }

  // Default: Bird enemy
  const width = Math.round(88 * baseScale);
  const height = Math.round(82 * baseScale);
  const y = safePadTop + rng() * usableH;
  return {
    id,
    kind: 'bird',
    x: spawnX,
    y,
    baseY: y,
    width,
    height,
    hitboxRadiusX: width * 0.31,
    hitboxRadiusY: height * 0.28,
    speedMultiplier: 1.15,
    oscAmp: 7 * baseScale,
    oscFreq: 1.8,
    oscPhase: rng() * Math.PI * 2,
    wingPhaseOffset: rng() * 1.45,
    scored: false,
  };
}

export function stepEnemies(
  enemies: EnemyEntity[],
  scrollSpeed: number,
  dt: number,
  elapsedSec: number,
  arenaHeight: number
): EnemyEntity[] {
  const minY = 48;
  const maxY = Math.max(120, arenaHeight - 48);
  return enemies
    .map((enemy) => {
      const nextX = enemy.x - scrollSpeed * enemy.speedMultiplier * dt;
      let nextY = enemy.baseY;
      if (enemy.oscAmp > 0) {
        nextY =
          enemy.baseY +
          Math.sin(elapsedSec * enemy.oscFreq + enemy.oscPhase) * enemy.oscAmp;
      }
      nextY = Math.max(minY, Math.min(maxY, nextY));
      return {
        ...enemy,
        x: nextX,
        y: nextY,
      };
    })
    .filter((enemy) => enemy.x > -enemy.width - 80);
}

export function checkPlayerEnemyCollision(
  player: PlayerState,
  enemy: EnemyEntity
): boolean {
  if (player.invulnTimer > 0) return false;
  const dx = Math.abs(player.x - enemy.x);
  const dy = Math.abs(player.y - enemy.y);
  // Elliptical hitbox check with forgiving margin so visual grazing feels fair
  const rx = enemy.hitboxRadiusX + player.radius * 0.85;
  const ry = enemy.hitboxRadiusY + player.radius * 0.85;
  const norm = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
  return norm < 1.0;
}

export function checkPlayerOutOfBounds(
  player: PlayerState,
  arenaHeight: number
): boolean {
  return (
    player.y - player.radius * 0.7 < 6 ||
    player.y + player.radius * 0.7 > arenaHeight - 10
  );
}

export function checkGateCollision(player: PlayerState, gate: GateEntity): boolean {
  if (gate.triggered || gate.cleared) return false;
  return (
    player.x + player.radius * 0.65 >= gate.x - gate.width * 0.5 &&
    player.x - player.radius * 0.65 <= gate.x + gate.width * 0.5
  );
}

/**
 * Generates a shuffled pool of single-choice questions from the selected subunit
 * (PracticeTest singleChoice + 4-choice questions synthesized from flashcardDecks).
 */
export function buildGameQuestionPool(
  tests: TestItem[],
  selectedUnitId: string,
  rng: () => number = Math.random
): GameQuestion[] {
  const activeTests = tests.filter((t) => {
    if (!t.unit) return false;
    return selectedUnitId === 'all' || t.id === selectedUnitId;
  });

  const seenPrompts = new Set<string>();
  const pool: GameQuestion[] = [];

  for (const test of activeTests) {
    const unit = test.unit!;
    const unitLabel =
      test.id === 'anatomie-knochen-1'
        ? 'Anatomie · Knochen'
        : test.id === 'anatomie-bindegewebe-2'
        ? 'Anatomie · Bindegewebe'
        : test.title;

    for (const variant of unit.practiceTests) {
      for (const q of variant.singleChoice) {
        const key = q.prompt.trim().toLowerCase();
        if (seenPrompts.has(key) || q.options.length < 2) continue;
        seenPrompts.add(key);
        pool.push({
          id: q.id,
          unitId: test.id,
          unitLabel,
          prompt: q.prompt,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        });
      }
    }

    // Also include crisp card-based quiz questions from easy/medium flashcard decks
    const cleanText = (s: string) => s.replace(/\*\*/g, '').trim();
    const cardAnswers = unit.flashcardDecks
      .flatMap((d) => d.cards)
      .map((c) => cleanText(c.back))
      .filter((txt) => txt.length > 0 && txt.length <= 95);

    if (cardAnswers.length >= 6) {
      for (const deck of unit.flashcardDecks.slice(0, 2)) {
        for (const card of deck.cards.slice(0, 12)) {
          const prompt = cleanText(card.front);
          const answer = cleanText(card.back);
          const key = prompt.toLowerCase();
          if (seenPrompts.has(key) || answer.length > 95) continue;

          const distractors: string[] = [];
          for (let attempt = 0; attempt < 24 && distractors.length < 3; attempt++) {
            const candidate = cardAnswers[Math.floor(rng() * cardAnswers.length)];
            if (
              candidate &&
              candidate !== answer &&
              !distractors.includes(candidate)
            ) {
              distractors.push(candidate);
            }
          }
          if (distractors.length < 3) continue;

          seenPrompts.add(key);
          const combined = [answer, ...distractors];
          // Deterministic or rng-driven position for correct option
          const targetIdx = Math.floor(rng() * combined.length);
          const swapped = [...combined];
          [swapped[0], swapped[targetIdx]] = [swapped[targetIdx], swapped[0]];

          pool.push({
            id: `fcq-${card.id}`,
            unitId: test.id,
            unitLabel,
            prompt,
            options: swapped,
            correctIndex: targetIdx,
            explanation: `Richtige Antwort: ${answer}`,
          });
        }
      }
    }
  }

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool;
}
