const KEY = 'elka-lit-at';

/** Видел ли человек, как зажглась ёлка. Второй раз салют не показываем. */
export function wasIgnitionSeen(lightAt: number): boolean {
  try {
    return localStorage.getItem(KEY) === String(lightAt);
  } catch {
    // хранилище бывает запрещено: тогда просто покажем зажжение ещё раз
    return false;
  }
}

export function rememberIgnition(lightAt: number): void {
  try {
    localStorage.setItem(KEY, String(lightAt));
  } catch {
    // не запомнили - не страшно
  }
}
