# LEVEL UP: Положения + Рассылки + CRM-Канбан

Полностью готовый проект (Vite + React + TypeScript + Tailwind) с Edge Function для Supabase (Deno + Hono) и использованием Supabase KV.

## Быстрый старт

```bash
npm i
npm run dev
```

> Фронтенд запускается на http://localhost:5173

## Как собрать ZIP со всей структурой

Из корня репозитория:

```bash
zip -r levelup-app.zip . -x "node_modules/*" -x "dist/*" -x ".git/*"
```

После этого файл `levelup-app.zip` будет лежать рядом с проектом.

## Edge Function (Supabase)

Функция находится в `supabase/functions/levelup/index.ts` и готова к деплою.

### Локальный запуск функций

```bash
supabase start
supabase functions serve levelup --no-verify-jwt
```

По умолчанию фронт обращается к:

```
http://localhost:54321/functions/v1/levelup
```

Можно переопределить:

```bash
VITE_API_URL=https://<project>.functions.supabase.co/levelup
```

## Тестовые учетные записи

- **Admin:** admin@levelup.ru / 0000
- **User:** shilonosov97@mail.ru / 0000

## Проверка сценария

1. Админ заходит → создаёт положение (с файлом).
2. В CRM-Канбан выбирает “Активные” → “Создать рассылку этой группе”.
3. В Рассылке отправляет уведомление.
4. Пользователь видит уведомление → открывает.
5. Админ в истории рассылок видит `readAt` у получателя.

## Структура данных

Данные хранятся в KV:

- `user:${id}`
- `users` (список id)
- `regulation:${id}`
- `regulations`
- `notification:${id}`
- `notifications:${userId}`
- `broadcast:${id}`
- `broadcasts`
