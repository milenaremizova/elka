import path from 'node:path';

const SERVER_DIR = path.resolve(import.meta.dirname, '..');

/** Больше шаров не вешаем. Мест на ёлке чуть больше: скрытый шар своё место не освобождает. */
export const MAX_BALLS = 100;
export const SLOTS_COUNT = 108;

export interface Config {
  port: number;
  trustProxy: number;
  isProduction: boolean;
  botToken: string | null;
  channelId: string | null;
  ownerId: number | null;
  telegramApiUrl: string;
  lightAt: number;
  databaseFile: string;
  prizesFile: string;
  clientDir: string;
  /** Ссылка на набор стикеров, который получает каждый, кто повесил шар. */
  stickersUrl: string | null;
  /** Ссылка на мини-аппу: её бот присылает в личке. */
  appUrl: string | null;
}

export function readConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const dataDir = env.DATA_DIR ?? path.join(SERVER_DIR, 'data');
  const lightAt = Date.parse(env.LIGHT_AT || '2026-12-31T18:00:00+03:00');
  if (Number.isNaN(lightAt)) throw new Error(`LIGHT_AT: не получается прочитать «${env.LIGHT_AT}»`);

  return {
    port: Number(env.PORT ?? 3001),
    trustProxy: Number(env.TRUST_PROXY ?? 0),
    isProduction: env.NODE_ENV === 'production',
    botToken: env.BOT_TOKEN || null,
    channelId: env.CHANNEL_ID || null,
    ownerId: Number(env.OWNER_ID) || null,
    telegramApiUrl: env.TELEGRAM_API_URL || 'https://api.telegram.org',
    lightAt,
    databaseFile: path.join(dataDir, 'elka.db'),
    prizesFile: path.join(dataDir, 'prizes.json'),
    clientDir: env.CLIENT_DIR ?? path.join(SERVER_DIR, '../dist'),
    stickersUrl: env.STICKERS_URL || null,
    appUrl: env.APP_URL || null,
  };
}
