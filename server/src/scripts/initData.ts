// Подписанный вход для разработки: npm run init-data -- 1
// Строку из вывода впиши в .env.local клиента и перезапусти npm run dev.
import { signInitData } from '../auth/parseInitData.ts';

const userId = Number(process.argv[2] ?? 1);

const params = new URLSearchParams({
  auth_date: String(Math.floor(Date.now() / 1000)),
  user: JSON.stringify({ id: userId, first_name: 'Тест' }),
});
params.set('hash', signInitData(params, process.env.BOT_TOKEN || 'dev-token').toString('hex'));

console.log(`VITE_DEV_INIT_DATA="${params}"`);
