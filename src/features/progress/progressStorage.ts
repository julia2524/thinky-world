import AsyncStorage from "@react-native-async-storage/async-storage";
import type { GameId } from "../../design-system";

/**
 * 게임별 진행도 저장소
 *
 * - 레벨별 최고 별점 저장
 * - 클리어한 레벨 수 계산
 * - 다음 레벨 해금
 * - 재도전 시 기존 최고 별점 유지
 */

const STORAGE_KEY = "@thinky_world/game_progress_v1";

export const MAX_STARS = 3;
export const DEFAULT_TOTAL_LEVELS = 25;

export type GameProgress = {
  unlockedLevel: number;
  clearedLevels: Record<string, number>;
  totalStars: number;
  clearedCount: number;
};

type ProgressDatabase = {
  version: 1;
  games: Partial<Record<GameId, GameProgress>>;
};

function createEmptyProgress(): GameProgress {
  return {
    unlockedLevel: 1,
    clearedLevels: {},
    totalStars: 0,
    clearedCount: 0,
  };
}

function normalizeProgress(progress?: Partial<GameProgress>): GameProgress {
  const clearedLevels = progress?.clearedLevels ?? {};

  const validEntries = Object.entries(clearedLevels).filter(
    ([level, stars]) =>
      Number(level) >= 1 &&
      Number.isInteger(Number(level)) &&
      Number.isInteger(stars) &&
      stars >= 1 &&
      stars <= MAX_STARS,
  );

  const normalizedLevels = Object.fromEntries(validEntries);

  const totalStars = Object.values(normalizedLevels).reduce(
    (sum, stars) => sum + stars,
    0,
  );

  return {
    unlockedLevel: Math.max(1, Math.floor(progress?.unlockedLevel ?? 1)),
    clearedLevels: normalizedLevels,
    totalStars,
    clearedCount: validEntries.length,
  };
}

async function readDatabase(): Promise<ProgressDatabase> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return { version: 1, games: {} };
  }

  try {
    const parsed = JSON.parse(raw) as ProgressDatabase;

    if (parsed.version !== 1 || !parsed.games) {
      return { version: 1, games: {} };
    }

    return parsed;
  } catch {
    return { version: 1, games: {} };
  }
}

async function writeDatabase(database: ProgressDatabase): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(database));
}

/** 특정 게임의 진행도 조회 */
export async function getGameProgress(gameId: GameId): Promise<GameProgress> {
  const database = await readDatabase();

  return normalizeProgress(database.games[gameId]);
}

/** 여러 게임의 진행도 조회 */
export async function getAllGameProgress(): Promise<
  Partial<Record<GameId, GameProgress>>
> {
  const database = await readDatabase();

  const result: Partial<Record<GameId, GameProgress>> = {};

  for (const [gameId, progress] of Object.entries(database.games)) {
    result[gameId as GameId] = normalizeProgress(progress);
  }

  return result;
}

/**
 * 레벨 클리어 기록 저장
 *
 * 같은 레벨을 다시 클리어하면 최고 별점만 유지한다.
 * 다음 레벨은 현재 레벨을 클리어했을 때 해금한다.
 */
export async function saveLevelResult({
  gameId,
  levelNumber,
  stars,
  totalLevels = DEFAULT_TOTAL_LEVELS,
}: {
  gameId: GameId;
  levelNumber: number;
  stars: number;
  totalLevels?: number;
}): Promise<GameProgress> {
  const safeLevel = Math.min(totalLevels, Math.max(1, Math.floor(levelNumber)));

  const safeStars = Math.min(MAX_STARS, Math.max(1, Math.floor(stars)));

  const database = await readDatabase();

  const current = normalizeProgress(database.games[gameId]);

  const levelKey = String(safeLevel);
  const previousStars = current.clearedLevels[levelKey] ?? 0;

  const clearedLevels = {
    ...current.clearedLevels,
    [levelKey]: Math.max(previousStars, safeStars),
  };

  const nextProgress = normalizeProgress({
    unlockedLevel: Math.min(
      totalLevels,
      Math.max(current.unlockedLevel, safeLevel + 1),
    ),
    clearedLevels,
  });

  database.games[gameId] = nextProgress;

  await writeDatabase(database);

  return nextProgress;
}

/** 한 게임의 진행도만 지운다 (설정 > 부모님 영역) */
export async function resetGameProgress(gameId: GameId): Promise<void> {
  const database = await readDatabase();
  delete database.games[gameId];
  await writeDatabase(database);
}

/** 모든 게임의 진행도를 지운다 — 별·클리어 기록이 모두 처음 상태로 */
export async function resetAllProgress(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
