// Шарик отвечает в личке на любое сообщение и приглашает на ёлку.

// ждём новое сообщение недолго: зависший запрос не должен держать бота
const WAIT_SEC = 5;
const POLL_TIMEOUT_MS = 8000;
const SEND_TIMEOUT_MS = 3000;
const SEND_ATTEMPTS = 5;
const PAUSE_MS = 3000;

const TEXT = `Гав! Я Шарик, менеджер новогодней ёлки 🎄

Повесь на неё шар с пожеланием, а я откопаю тебе подарок. 31 декабря в 18:00 по Москве ёлка зажжётся, и я разыграю призы среди всех, кто повесил шар и подписан на канал.`;

interface Update {
  update_id: number;
  message?: { chat: { id: number; type: string } };
}

interface UpdatesResponse {
  ok: boolean;
  description?: string;
  result?: Update[];
}

export class InviteBot {
  private readonly url: string;
  private readonly appUrl: string;
  private readonly fetchFn: typeof fetch;
  private offset = 0;

  constructor(apiUrl: string, botToken: string, appUrl: string, fetchFn: typeof fetch = fetch) {
    this.url = `${apiUrl}/bot${botToken}`;
    this.appUrl = appUrl;
    this.fetchFn = fetchFn;
  }

  /** Работает, пока работает сервер. Если Telegram не ответил, ждёт и пробует снова. */
  async run(): Promise<void> {
    for (;;) {
      if (!(await this.poll())) await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
    }
  }

  /** Забирает новые сообщения и отвечает на них. false - Telegram не ответил. */
  async poll(): Promise<boolean> {
    let updates: Update[];
    try {
      const data = await this.call('getUpdates', POLL_TIMEOUT_MS, {
        offset: this.offset,
        timeout: WAIT_SEC,
        allowed_updates: ['message'],
      });
      if (!data.ok) {
        console.error('бот не получил сообщения:', data.description);
        return false;
      }
      updates = data.result ?? [];
    } catch {
      // саму ошибку не показываем: в адресе запроса лежит токен бота
      return false;
    }

    const chats = new Set<number>();
    for (const { update_id: id, message } of updates) {
      this.offset = id + 1;
      if (message?.chat.type === 'private') chats.add(message.chat.id);
    }
    // сколько бы сообщений человек ни прислал подряд, ответ один
    await Promise.all([...chats].map((chatId) => this.invite(chatId)));
    return true;
  }

  private async invite(chatId: number): Promise<void> {
    for (let attempt = 1; attempt <= SEND_ATTEMPTS; attempt++) {
      try {
        await this.call('sendMessage', SEND_TIMEOUT_MS, {
          chat_id: chatId,
          text: TEXT,
          reply_markup: { inline_keyboard: [[{ text: 'Нарядить ёлку 🎄', url: this.appUrl }]] },
        });
        return;
      } catch {
        console.error(`бот не смог ответить, попытка ${attempt} из ${SEND_ATTEMPTS}`);
      }
    }
  }

  private async call(method: string, timeoutMs: number, body: object): Promise<UpdatesResponse> {
    const resp = await this.fetchFn(`${this.url}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    return (await resp.json()) as UpdatesResponse;
  }
}
