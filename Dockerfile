# Один контейнер: Express отдаёт и API, и собранный клиент
# 1. Сборка клиента. Адреса публичные, поэтому передаём их аргументами сборки
FROM node:22-alpine AS client
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY index.html vite.config.ts tsconfig*.json ./
COPY public ./public
COPY src ./src
ARG VITE_APP_URL
ARG VITE_CHANNEL_URL
RUN npm run build

# 2. Сборка сервера
FROM node:22-alpine AS server
WORKDIR /app
COPY server/package.json server/package-lock.json ./
RUN npm ci
COPY server/tsconfig.json server/tsconfig.build.json ./
COPY server/src ./src
RUN npm run build

# 3. Запуск: только собранное и production-зависимости
FROM node:22-alpine
WORKDIR /app/server
ENV NODE_ENV=production
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=server /app/dist ./dist
COPY --from=client /app/dist ../dist

# База и призы лежат снаружи контейнера, иначе они пропадут при обновлении
ENV DATA_DIR=/data
RUN mkdir /data && chown node /data
VOLUME /data

# Не запускаем от root: если сервер взломают, у процесса не будет прав на систему
USER node

ENV PORT=8080
EXPOSE 8080
CMD ["node", "dist/index.js"]
