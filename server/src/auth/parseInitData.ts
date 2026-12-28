import { createHmac, timingSafeEqual } from 'node:crypto';

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Достаёт id пользователя из строки initData, если её действительно подписал Telegram.
 * Подпись считается с токеном бота, а он есть только у нас и у Telegram: подделать её нельзя.
 * Порядок шагов: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function parseInitData(
  initData: string,
  botToken: string,
  now: number = Date.now(),
): number | null {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (hash === null) return null;
  params.delete('hash');

  const received = Buffer.from(hash, 'hex');
  const expected = signInitData(params, botToken);
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;

  const age = now - Number(params.get('auth_date')) * 1000;
  if (Number.isNaN(age) || age > MAX_AGE_MS) return null;

  return readUserId(params.get('user'));
}

export function signInitData(params: URLSearchParams, botToken: string): Buffer {
  const lines = [...params].map(([key, value]) => `${key}=${value}`).sort();
  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  return createHmac('sha256', secret).update(lines.join('\n')).digest();
}

function readUserId(user: string | null): number | null {
  try {
    const parsed = JSON.parse(user ?? '') as { id?: unknown };
    return Number.isSafeInteger(parsed.id) ? (parsed.id as number) : null;
  } catch {
    return null;
  }
}
