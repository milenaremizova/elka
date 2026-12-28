import { Router } from 'express';

import type { BallRepository } from '../balls/BallRepository.ts';
import { parseBall } from '../balls/parseBall.ts';
import type { SubscriptionChecker } from '../telegram/SubscriptionChecker.ts';
import type { TreeReader } from '../tree/TreeReader.ts';

export interface TreeRouterDeps {
  balls: BallRepository;
  tree: TreeReader;
  subscriptions: SubscriptionChecker;
  lightAt: number;
}

export function treeRouter({ balls, tree, subscriptions, lightAt }: TreeRouterDeps) {
  const router = Router();
  const isLit = () => Date.now() >= lightAt;

  router.get('/', (_req, res) => {
    res.json(tree.read(res.locals.userId));
  });

  router.put('/ball', async (req, res) => {
    const userId: number = res.locals.userId;

    const draft = parseBall(req.body);
    if (draft === null) {
      res.status(400).json({ error: 'Проверь пожелание (до 140 знаков) и подпись (до 60 знаков)' });
      return;
    }

    let isSubscribed: boolean;
    try {
      isSubscribed = await subscriptions.isSubscribed(userId);
    } catch (error) {
      console.error(error);
      res.status(502).json({ error: 'Не получилось проверить подписку. Попробуй ещё раз' });
      return;
    }

    if (!isSubscribed) {
      res.status(403).json({ error: 'Нужна подписка на канал' });
      return;
    }

    // ниже нет ни одного await: между проверкой и записью никто не вклинится
    if (isLit()) {
      res.status(410).json({ error: 'Ёлка уже зажглась, теперь пожелания можно только читать' });
      return;
    }

    if (balls.save(userId, draft) === null) {
      res.status(409).json({ error: 'Пока пожелание писалось, на ёлке закончились места' });
      return;
    }

    res.json(tree.read(userId));
  });

  return router;
}
