// Пробные шары, чтобы посмотреть ёлку: npm run seed -- 30
import { SqliteBallRepository } from '../balls/SqliteBallRepository.ts';
import { readConfig } from '../config.ts';
import { openDatabase } from '../database.ts';

const config = readConfig();
if (config.isProduction || config.channelId) {
  console.error('Пробные шары - только для разработки: они попали бы в настоящий розыгрыш');
  process.exit(1);
}

const count = Number(process.argv[2] ?? 30);
const balls = new SqliteBallRepository(openDatabase(config.databaseFile));

for (let i = 1; i <= count; i++) {
  // id от 1000, чтобы не занять пользователя 1 из init-data
  const slot = balls.save(1000 + i, {
    kind: (i * 3) % 8,
    wish: `Пробное пожелание №${i}`,
    author: `Тестер ${i}`,
  });
  if (slot === null) {
    console.log(`Остановились на шаре ${i}: ёлка полная`);
    break;
  }
}
console.log('Готово, обнови страницу');
