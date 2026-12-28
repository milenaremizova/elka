# Новогодняя ёлка code coded

Telegram Mini App для канала. Подписчик вешает на общую ёлку шар с пожеланием, такса откапывает ему подарок, а 31 декабря в 18:00 ёлка зажигается и 10 случайных шаров получают призы. Остальным достаётся новогоднее пожелание.

## Правила

- один аккаунт Telegram = один шар, шар можно исправить до зажжения
- повесить шар может только подписчик канала. Подписка проверяется ещё раз в момент розыгрыша
- автор канала в розыгрыше не участвует
- на ёлке помещается 100 шаров
- код приза сервер отдаёт только победителю

## Стек

- TypeScript, React 19, React Router 7
- Feature-Sliced Design
- SCSS-модули, Vite
- Canvas для сцены с ёлкой
- Node.js, Express, SQLite
- Vitest, node:test
- GitHub Actions, Docker

## Архитектура

```
src/
├── app/            # провайдеры, роутер, глобальные стили
│   ├── flows/      # TreeFlow: какой экран показать и куда идти дальше
│   └── hooks/      # useTree: загрузка ёлки, сохранение шара
├── pages/          # экраны
├── widgets/
│   ├── Scene/      # ёлка, такса, снег и салют на canvas
│   └── ResultCard/ # приз или пожелание после розыгрыша
├── features/
│   ├── hangBall/   # форма шара
│   ├── readWishes/ # окно с пожеланиями
│   └── subscribe/  # просьба подписаться на канал
├── entities/
│   ├── ball/       # шар и игрушки
│   └── tree/       # ёлка целиком
├── shared/
│   ├── ui/         # Button, Panel, Dialog, Countdown…
│   └── lib/        # telegram, plural, время
└── api/            # TreeRepository и его HTTP-реализация

server/src/
├── auth/           # проверка, что запрос пришёл из Telegram
├── balls/          # шары в SQLite
├── telegram/       # подписан ли человек на канал
├── raffle/         # призы и розыгрыш
├── tree/           # что показать конкретному человеку
├── routes/         # адреса API
└── scripts/        # пробные шары, вход для разработки, скрытие пожеланий
```

### API

| Запрос               | Что делает                                         |
| -------------------- | -------------------------------------------------- |
| `GET /api/tree`      | ёлка: шары, моё место, мой подарок, итог розыгрыша |
| `PUT /api/tree/ball` | повесить свой шар или исправить его                |

К каждому запросу клиент прикладывает `initData`, строку с данными пользователя, которую подписал Telegram. Сервер сверяет подпись и берёт id только оттуда.

## Запуск

Node.js 22.13 или новее.

```bash
npm install
npm --prefix server install

cp .env.example .env.local
npm --prefix server run init-data

npm run dev:server                     # сервер - http://localhost:3001
npm run dev                            # клиент - http://localhost:5173
```

В разработке без `CHANNEL_ID` подписанными считаются все. Строка входа живёт сутки, потом её нужно получить заново.

Для проверки:

```bash
npm --prefix server run seed -- 30         # повесить 30 пробных шаров
npm --prefix server run init-data -- 2     # войти другим человеком
rm server/data/elka.db*                    # очистить ёлку, сначала остановив сервер
```

Чтобы увидеть зажжение, поставь в `server/.env` время `LIGHT_AT` на пару минут вперёд.

## Модерация

```bash
npm --prefix server run wishes             # все пожелания с номерами
npm --prefix server run wishes -- hide 12  # скрыть от остальных
npm --prefix server run wishes -- show 12  # вернуть
```

Скрытый шар видит только его автор, и в розыгрыше он участвует.
В контейнере: `docker exec elka node dist/scripts/wishes.js hide 12`.

## Выкладка

1. В [@BotFather](https://t.me/BotFather) создать бота (`/newbot`) и мини-аппу (`/newapp`) с адресом сервера. Адрес обязательно `https://`.
2. Добавить бота администратором канала. Права на публикацию ему не нужны, но без роли администратора Telegram не скажет, кто подписан.
3. Скопировать `server/data/prizes.example.json` в `prizes.json` и вписать настоящие призы. Если `secret` начинается с `https://`, у победителя будет кнопка «Забрать приз», иначе код с кнопкой «Скопировать».
4. Собрать и запустить контейнер:

```bash
docker build -t elka \
  --build-arg VITE_APP_URL=https://t.me/имя_бота/elka \
  --build-arg VITE_CHANNEL_URL=https://t.me/имя_канала .

docker volume create elka-data
docker run -d --name elka --restart unless-stopped \
  --env-file server/.env -e PORT=8080 -e TRUST_PROXY=1 \
  -p 127.0.0.1:8080:8080 -v elka-data:/data elka
```

Призы лежат в том же хранилище, что и база: перед первым запуском их нужно положить туда.

```bash
docker run --rm -u root -v elka-data:/data -v "$PWD/server/data/prizes.json:/prizes.json:ro" \
  elka sh -c "cp /prizes.json /data/ && chown -R node /data"
```

5. В логах (`docker logs elka`) должно появиться «проверка подписки работает».

Серверу нужны постоянный диск и работа без пауз: на диске лежат шары, а розыгрыш запускается по времени. Поэтому подойдёт виртуальная машина, а бессерверный контейнер не подойдёт.
