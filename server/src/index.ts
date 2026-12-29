import path from 'node:path';

import { createApp } from './app.ts';
import { SqliteBallRepository } from './balls/SqliteBallRepository.ts';
import { readConfig, type Config } from './config.ts';
import { openDatabase } from './database.ts';
import { Raffle } from './raffle/Raffle.ts';
import { readPrizes } from './raffle/readPrizes.ts';
import { SqlitePrizeRepository } from './raffle/SqlitePrizeRepository.ts';
import { InviteBot } from './telegram/InviteBot.ts';
import type { SubscriptionChecker } from './telegram/SubscriptionChecker.ts';
import { TelegramClient } from './telegram/TelegramClient.ts';
import { TreeReader } from './tree/TreeReader.ts';

const RAFFLE_CHECK_MS = 10_000;
const DEV_TOKEN = 'dev-token';

const config = readConfig();

if (config.isProduction && (!config.botToken || !config.channelId || !config.ownerId)) {
  console.error('Задай BOT_TOKEN, CHANNEL_ID и OWNER_ID');
  process.exit(1);
}

const db = openDatabase(config.databaseFile);
const balls = new SqliteBallRepository(db);
const prizes = new SqlitePrizeRepository(db);
prizes.load(readPrizes(findPrizesFile(config)));

const botToken = config.botToken ?? DEV_TOKEN;
const subscriptions = createSubscriptions(config, botToken);
const raffle = new Raffle(balls, prizes, subscriptions, config);
const tree = new TreeReader(balls, prizes, config.lightAt, config.stickersUrl);

const app = createApp(
  { trustProxy: config.trustProxy, botToken, clientDir: config.clientDir },
  { balls, tree, subscriptions, lightAt: config.lightAt },
);

// без настоящего токена вход может подделать кто угодно: такой сервер виден только с этого компьютера
const host = config.botToken ? '0.0.0.0' : '127.0.0.1';

app.listen(config.port, host, () => {
  console.log(`elka server → http://localhost:${config.port}`);
  console.log(`зажжётся: ${new Date(config.lightAt).toLocaleString('ru-RU')}`);
});

void checkTelegram();
void runRaffle();
setInterval(() => void runRaffle(), RAFFLE_CHECK_MS);

// на своём компьютере бот молчит: иначе две копии отбирали бы друг у друга сообщения
if (config.isProduction && config.appUrl) {
  void new InviteBot(config.telegramApiUrl, botToken, config.appUrl).run();
  console.log('бот отвечает в личке');
}

async function runRaffle(): Promise<void> {
  try {
    const winners = await raffle.run();
    if (winners !== null) console.log(`розыгрыш прошёл, призов вручено: ${winners}`);
  } catch (error) {
    console.error('розыгрыш не прошёл, попробую ещё раз:', error);
  }
}

/** Сразу при запуске видно, доступен ли Telegram и администратор ли бот в канале. */
async function checkTelegram(): Promise<void> {
  if (!config.ownerId) return;
  try {
    await subscriptions.isSubscribed(config.ownerId);
    console.log('проверка подписки работает');
  } catch (error) {
    console.error('проверка подписки НЕ работает:', error);
  }
}

function createSubscriptions({ channelId, telegramApiUrl }: Config, token: string) {
  if (channelId) return new TelegramClient(telegramApiUrl, token, channelId);

  console.log('CHANNEL_ID не задан: в разработке считаем подписанными всех');
  const everyone: SubscriptionChecker = { isSubscribed: async () => true };
  return everyone;
}

function findPrizesFile({ isProduction, prizesFile }: Config): string {
  if (isProduction) return prizesFile;
  return config.botToken
    ? prizesFile
    : path.join(import.meta.dirname, '../data/prizes.example.json');
}
