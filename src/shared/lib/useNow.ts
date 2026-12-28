import { useEffect, useState } from 'react';

/** Текущее время, обновляется раз в секунду. shift - насколько часы сервера впереди наших. */
export function useNow(shift: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return now + shift;
}
