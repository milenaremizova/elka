import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router';

import { useTree } from '@/app/hooks/useTree';
import type { BallDraft } from '@/entities/ball';
import { WishDialog } from '@/features/readWishes';
import { SubscribeDialog } from '@/features/subscribe';
import { DigPage } from '@/pages/DigPage';
import { ErrorPage } from '@/pages/ErrorPage';
import { GiftPage } from '@/pages/GiftPage';
import { HangPage } from '@/pages/HangPage';
import { LitPage } from '@/pages/LitPage';
import { LoadingPage } from '@/pages/LoadingPage';
import { TreePage } from '@/pages/TreePage';
import { openLink } from '@/shared/lib/telegram';

const CHANNEL_URL = import.meta.env.VITE_CHANNEL_URL ?? 'https://t.me';

/** Какой шар читаем. slot: null - с начала списка. */
interface Reading {
  slot: number | null;
}

export function TreeFlow() {
  const navigate = useNavigate();
  const { tree, left, isLit, loadError, saveError, isSaving, refresh, saveBall, clearSaveError } =
    useTree();
  const [reading, setReading] = useState<Reading | null>(null);
  /** Шар, который ждёт подписки на канал. */
  const [waiting, setWaiting] = useState<BallDraft | null>(null);
  const [isStillMissing, setIsStillMissing] = useState(false);

  if (tree === null) {
    return loadError ? (
      <ErrorPage message={loadError} onRetry={() => void refresh()} />
    ) : (
      <LoadingPage />
    );
  }

  const { balls, mySlot, gift, stickersUrl, lightAt, prizesCount, isFull } = tree;
  const myBall = balls.find((ball) => ball.slot === mySlot);
  const canHang = !isLit && (myBall !== undefined || !isFull);

  function handleOpenForm() {
    clearSaveError();
    navigate('/hang');
  }

  async function handleSave(draft: BallDraft) {
    const isFirst = myBall === undefined;
    const result = await saveBall(draft);

    if (result === 'not-subscribed') {
      setIsStillMissing(waiting !== null);
      setWaiting(draft);
      return;
    }

    setWaiting(null);
    if (result === 'saved') navigate(isFirst ? '/dig' : '/', { replace: true });
    // места могли закончиться, а ёлка - зажечься, пока писали пожелание
    else void refresh();
  }

  function handleRead(slot?: number) {
    setReading({ slot: slot ?? null });
  }

  function handleHome() {
    navigate('/', { replace: true });
  }

  return (
    <>
      <Routes>
        <Route
          index
          element={
            isLit ? (
              <LitPage tree={tree} onRead={handleRead} onOpenGift={() => navigate('/gift')} />
            ) : (
              <TreePage
                tree={tree}
                left={left}
                onHang={handleOpenForm}
                onOpenGift={() => navigate('/gift')}
                onRead={handleRead}
              />
            )
          }
        />
        <Route
          path="hang"
          element={
            canHang ? (
              <HangPage
                myBall={myBall}
                prizesCount={prizesCount}
                isSaving={isSaving}
                error={saveError}
                onSubmit={(draft) => void handleSave(draft)}
                onBack={handleHome}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="dig"
          element={
            gift ? (
              <DigPage onOpen={() => navigate('/gift', { replace: true })} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="gift"
          element={
            gift ? (
              <GiftPage
                gift={gift}
                stickersUrl={stickersUrl}
                lightAt={lightAt}
                prizesCount={prizesCount}
                isLit={isLit}
                onClose={handleHome}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {reading && balls.length > 0 && (
        <WishDialog
          balls={balls}
          startSlot={reading.slot}
          mySlot={mySlot}
          onClose={() => setReading(null)}
        />
      )}

      {waiting && (
        <SubscribeDialog
          isChecking={isSaving}
          isStillMissing={isStillMissing}
          onOpenChannel={() => openLink(CHANNEL_URL)}
          onCheck={() => void handleSave(waiting)}
          onClose={() => setWaiting(null)}
        />
      )}
    </>
  );
}
