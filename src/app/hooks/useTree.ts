import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/api/ApiError';
import { useDependencies } from '@/app/providers/dependencies';
import type { BallDraft } from '@/entities/ball';
import type { Tree } from '@/entities/tree';
import { useNow } from '@/shared/lib';

const REFRESH_MS = 20_000;
/** Ёлка зажглась, а итогов розыгрыша ещё нет: спрашиваем чаще. */
const RESULT_REFRESH_MS = 3_000;

export type SaveResult = 'saved' | 'not-subscribed' | 'failed';

export function useTree() {
  const { tree: repository } = useDependencies();
  const [tree, setTree] = useState<Tree | null>(null);
  const [clockShift, setClockShift] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // считаем по часам сервера: на телефоне время может быть неверным
  const now = useNow(clockShift);
  const left = tree ? tree.lightAt - now : 0;
  const isLit = tree !== null && left <= 0;
  const isWaitingResult = isLit && tree.mySlot !== null && tree.result === null;

  const applyTree = useCallback((next: Tree) => {
    // ответы могут прийти не по порядку: старый не должен затереть новый
    setTree((current) => (current && current.now > next.now ? current : next));
    setClockShift(next.now - Date.now());
    setLoadError(null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      applyTree(await repository.load());
    } catch (error) {
      console.error(error);
      setLoadError(getMessage(error));
    }
  }, [repository, applyTree]);

  useEffect(() => {
    let cancelled = false;
    repository
      .load()
      .then((next) => {
        if (!cancelled) applyTree(next);
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) setLoadError(getMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [repository, applyTree]);

  // чужие шары появляются сами, пока ёлка открыта
  useEffect(() => {
    function refreshIfVisible() {
      if (document.visibilityState === 'visible') void refresh();
    }

    const timer = setInterval(refreshIfVisible, isWaitingResult ? RESULT_REFRESH_MS : REFRESH_MS);
    document.addEventListener('visibilitychange', refreshIfVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshIfVisible);
    };
  }, [refresh, isWaitingResult]);

  async function saveBall(draft: BallDraft): Promise<SaveResult> {
    setIsSaving(true);
    setSaveError(null);
    try {
      applyTree(await repository.saveBall(draft));
      return 'saved';
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) return 'not-subscribed';
      console.error(error);
      setSaveError(getMessage(error));
      return 'failed';
    } finally {
      setIsSaving(false);
    }
  }

  const clearSaveError = useCallback(() => setSaveError(null), []);

  return { tree, left, isLit, loadError, saveError, isSaving, refresh, saveBall, clearSaveError };
}

function getMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : 'Нет связи с сервером. Проверь интернет и попробуй ещё раз';
}
