export interface SubscriptionChecker {
  /** Ошибка (Telegram не ответил) - это не «не подписан»: метод бросает исключение. */
  isSubscribed(userId: number): Promise<boolean>;
}
