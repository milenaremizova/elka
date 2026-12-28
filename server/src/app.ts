import path from 'node:path';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';

import { requireUser } from './auth/requireUser.ts';
import { treeRouter, type TreeRouterDeps } from './routes/tree.ts';

interface AppOptions {
  trustProxy: number;
  botToken: string;
  /** Папка со сборкой клиента. */
  clientDir: string;
}

export function createApp(options: AppOptions, deps: TreeRouterDeps) {
  const app = express();
  app.set('trust proxy', options.trustProxy);
  app.use(
    helmet({
      // веб-версия Telegram открывает мини-аппу внутри своей страницы
      contentSecurityPolicy: {
        directives: { frameAncestors: ["'self'", 'https://web.telegram.org'] },
      },
      frameguard: false,
    }),
  );

  // с запасом: за одним VPN может сидеть несколько человек с общим адресом
  const limiter = rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Слишком много запросов, попробуй через минуту' },
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use(
    '/api/tree',
    limiter,
    requireUser(options.botToken),
    express.json({ limit: '10kb' }),
    treeRouter(deps),
  );

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Нет такого адреса' });
  });

  // сборка клиента; любой другой адрес - страница приложения, её разберёт React Router
  app.use(express.static(options.clientDir));
  app.use((_req, res) => {
    res.sendFile(path.join(options.clientDir, 'index.html'));
  });

  return app;
}
