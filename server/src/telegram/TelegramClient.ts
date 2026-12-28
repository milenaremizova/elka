import type { SubscriptionChecker } from './SubscriptionChecker.ts';

// с российских серверов часть запросов к Telegram зависает: ждём недолго и пробуем ещё раз
const TIMEOUT_MS = 2000;
const ATTEMPTS = 5;
// так Telegram отвечает про тех, кого в канале никогда не было
const NOT_A_MEMBER = /user not found|member not found|PARTICIPANT_ID_INVALID|USER_ID_INVALID/i;

interface ChatMemberResponse {
  ok: boolean;
  description?: string;
  result?: { status: string; is_member?: boolean };
}

export class TelegramError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TelegramError';
  }
}

export class TelegramClient implements SubscriptionChecker {
  private readonly url: string;
  private readonly channelId: string;
  private readonly fetchFn: typeof fetch;

  constructor(apiUrl: string, botToken: string, channelId: string, fetchFn: typeof fetch = fetch) {
    this.url = `${apiUrl}/bot${botToken}/getChatMember`;
    this.channelId = channelId;
    this.fetchFn = fetchFn;
  }

  async isSubscribed(userId: number): Promise<boolean> {
    const data = await this.request(userId);

    if (!data.ok || !data.result) {
      if (NOT_A_MEMBER.test(data.description ?? '')) return false;
      throw new TelegramError(data.description ?? 'Telegram ответил ошибкой');
    }

    const { status, is_member: isMember } = data.result;
    if (status === 'restricted') return isMember === true;
    return status === 'creator' || status === 'administrator' || status === 'member';
  }

  private async request(userId: number): Promise<ChatMemberResponse> {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      try {
        const resp = await this.fetchFn(this.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: this.channelId, user_id: userId }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        return (await resp.json()) as ChatMemberResponse;
      } catch {
        // саму ошибку не показываем: в адресе запроса лежит токен бота
        console.error(`Telegram API не ответил, попытка ${attempt} из ${ATTEMPTS}`);
      }
    }
    throw new TelegramError('Telegram API не отвечает');
  }
}
