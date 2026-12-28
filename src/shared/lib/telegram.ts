// Единственное место, которое знает про Telegram.
// Объект window.Telegram создаёт скрипт из index.html: https://core.telegram.org/bots/webapps
import type { Telegram } from '@twa-dev/types';

declare global {
  interface Window {
    readonly Telegram: Telegram;
  }
}

const { WebApp } = window.Telegram;

const NIGHT = '#0d1236';

export function initTelegram(): void {
  if (WebApp.initData === '') return;

  WebApp.ready();
  WebApp.expand();
  if (WebApp.isVersionAtLeast('6.1')) {
    WebApp.setHeaderColor(NIGHT);
    WebApp.setBackgroundColor(NIGHT);
  }
  // чтобы ёлка не закрывалась, когда проводишь пальцем по шарам
  if (WebApp.isVersionAtLeast('7.7')) WebApp.disableVerticalSwipes();
}

/** Подписанные данные о пользователе. Пустая строка - страницу открыли не из Telegram. */
export function getInitData(): string {
  if (WebApp.initData !== '') return WebApp.initData;
  return import.meta.env.DEV ? (import.meta.env.VITE_DEV_INIT_DATA ?? '') : '';
}

export function openLink(url: string): void {
  if (WebApp.initData === '') {
    window.open(url, '_blank', 'noopener');
  } else if (url.startsWith('https://t.me/')) {
    WebApp.openTelegramLink(url);
  } else {
    WebApp.openLink(url);
  }
}
