// Посмотреть все пожелания и скрыть неуместное. Сервер останавливать не нужно.
//   npm run wishes
//   npm run wishes -- hide 12
//   npm run wishes -- show 12
import { readConfig } from '../config.ts';
import { openDatabase } from '../database.ts';

const db = openDatabase(readConfig().databaseFile);
const [command, slot] = process.argv.slice(2);

if (command === 'hide' || command === 'show') {
  const { changes } = db
    .prepare('UPDATE balls SET hidden = ? WHERE slot = ?')
    .run(command === 'hide' ? 1 : 0, Number(slot));
  console.log(changes === 0 ? `Нет шара с номером ${slot}` : 'Готово');
} else {
  const rows = db.prepare('SELECT slot, wish, author, hidden FROM balls ORDER BY created_at').all();
  for (const row of rows) {
    console.log(`${row.slot}  ${row.hidden ? '[скрыт] ' : ''}${row.author}: ${row.wish}`);
  }
  console.log(`\nНа ёлке: ${rows.filter((row) => !row.hidden).length}`);
}
