# TravelHorizon — фронтенд

Фронтенд на React (Vite) для бэкенда TravelHorizon.
Сваггер бэкенда: https://travelhorizon-1.onrender.com/api-docs

## Запуск

```bash
npm install
npm run dev          # http://localhost:5173
```

Продакшен-сборка с локальным сервером:

```bash
npm run build
npm start            # http://localhost:3000
```

## Что реализовано

| Страница | Адрес | Эндпоинты API |
|---|---|---|
| Главная | `/` | `GET /api/catalog`, `GET /api/content` |
| Туры с фильтром и поиском | `/tours` | `GET /api/catalog` |
| Страница тура | `/tours/:id` | `GET /api/catalog` |
| Впечатления | `/experiences`, `/experiences/:id` | `GET /api/catalog` |
| Заявка | `/contact` | `POST /api/contact` |
| Регистрация | `/register` | `GET /api/customer/csrf`, `POST /api/customer/register` |
| Подтверждение email | `/verify` | `POST /api/customer/verify-email`, `POST /api/customer/resend-code` |
| Вход | `/login` | `POST /api/customer/login` |
| Личный кабинет и выход | `/account` | `GET /api/customer/me`, `POST /api/customer/logout` |
| Забыли пароль | `/forgot-password` | `POST /api/customer/password-reset/request` |
| Новый пароль | `/reset-password?token=…` | `POST /api/customer/password-reset/confirm` |
| Админ-панель | `/admin` | `POST /api/admin/login`, `GET /api/admin/session`, `PUT/DELETE /api/admin/catalog`, `PUT/DELETE /api/admin/content`, `POST /api/admin/logout` |

Дополнительно:

- Переключение языков RU / EN / KY. Тексты туров берутся из `fields[язык]`, тексты интерфейса — из `/api/content`, а если там пусто — из `src/i18n/dictionary.js`.
- Админка: визуальный редактор каталога (добавление, удаление, порядок, фото, тексты на 3 языках), редактор текстов сайта, JSON-режим с экспортом и импортом. Перед сохранением всё проверяется по правилам из сваггера.
- Понятные сообщения об ошибках для всех кодов из сваггера (400, 401, 403, 429, 503…) и подсказка, когда сервер на Render «просыпается».

## Почему нужен прокси

Бэкенд:
1. не отдаёт CORS-заголовки, поэтому браузер не даст обратиться к нему напрямую с другого домена;
2. для POST-запросов проверяет заголовок `Origin` (он должен быть равен адресу бэкенда), иначе отвечает `403`;
3. хранит сессию в cookie `SameSite=Strict`.

Поэтому фронт обращается к `/api/...` на своём же домене, а прокси пересылает запросы бэкенду и подменяет `Origin`:
- в разработке это делает Vite (`vite.config.js`);
- в продакшене — `server.js` (Express + http-proxy-middleware).

Общая логика лежит в `proxy-utils.js`. Адрес бэкенда можно поменять переменной окружения `API_TARGET`.

## Деплой (Render)

Статический хостинг (Netlify, Vercel, GitHub Pages) **не подойдёт**: там нельзя подменить заголовок `Origin`, и вход, регистрация и заявки получат 403.

Render → New → **Web Service** → подключить репозиторий:
- Build Command: `npm install && npm run build`
- Start Command: `npm start`

## Структура

```
proxy-utils.js        общие настройки прокси
server.js             продакшен-сервер
vite.config.js        dev-прокси
src/
  api.js              все запросы к API
  context.jsx         язык, каталог, авторизация (React Context)
  i18n/dictionary.js  тексты интерфейса RU/EN/KY
  components/         шапка, подвал, карточки, общие элементы
  pages/              публичные страницы
  pages/auth/         вход, регистрация, пароль, кабинет
  admin/              админ-панель
```
