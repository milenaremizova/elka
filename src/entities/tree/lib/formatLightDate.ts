/** «31 декабря в 18:00». Время всегда московское, где бы ни был человек. */
export function formatLightDate(lightAt: number): string {
  const date = new Date(lightAt);
  const timeZone = 'Europe/Moscow';
  const day = date.toLocaleDateString('ru-RU', { timeZone, day: 'numeric', month: 'long' });
  const time = date.toLocaleTimeString('ru-RU', { timeZone, hour: '2-digit', minute: '2-digit' });
  return `${day} в ${time}`;
}
