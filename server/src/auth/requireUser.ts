import type { RequestHandler } from 'express';

import { parseInitData } from './parseInitData.ts';

const PREFIX = 'tma ';

/** Пускает дальше только тех, кто открыл ёлку из Telegram. id кладёт в res.locals.userId. */
export function requireUser(botToken: string): RequestHandler {
  return (req, res, next) => {
    const header = req.get('authorization') ?? '';
    const initData = header.startsWith(PREFIX) ? header.slice(PREFIX.length) : '';
    const userId = parseInitData(initData, botToken);

    if (userId === null) {
      res.status(401).json({ error: 'Закрой ёлку и открой её заново через бота' });
      return;
    }

    res.locals.userId = userId;
    next();
  };
}
