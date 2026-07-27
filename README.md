# BookLib — агрегатор библиотек

SPA для поиска и бронирования книг в библиотеках. Интерфейс сверстан по макетам Figma (`ТЗ/FigmaV2/`).

**Стек:** React, Redux, NestJS, TypeORM, PostgreSQL, WebSocket (чат поддержки), Docker.

---

## Требования

- **Node.js** 18+
- **Docker Desktop** (для запуска через `npm start`)
- **npm** 9+

---

## Быстрый старт (Docker)

```powershell
cd quick-version
copy .env-example .env
npm install
npm start
```

Открой http://localhost:3000

Останавливает контейнеры: `docker compose down`

---

## Локальная разработка (без Docker для приложения)

```powershell
cd quick-version
copy .env-example .env
npm install

# Только PostgreSQL в Docker:
docker compose up postgres -d

# Backend + frontend с hot-reload:
npm run dev
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:3000  

В `.env` для dev укажи `CLIENT_URL=http://localhost:5173`.

---

## Переменные окружения (`.env`)

| Переменная | Описание | По умолчанию |
|------------|----------|--------------|
| `HTTP_HOST` | Хост сервера | `0.0.0.0` |
| `HTTP_PORT` | Порт API | `3000` |
| `POSTGRES_HOST` | Хост БД (`postgres` в Docker, `localhost` локально) | `localhost` |
| `POSTGRES_PORT` | Порт PostgreSQL | `5432` |
| `POSTGRES_USER` | Пользователь БД | `library` |
| `POSTGRES_PASSWORD` | Пароль БД | `library123` |
| `POSTGRES_DB` | Имя базы | `library_db` |
| `SESSION_SECRET` | Секрет сессий | — |
| `CLIENT_URL` | URL фронтенда для CORS | `http://localhost:5173` |

---

## Тестовые аккаунты

**Вход по ФИО** (не по email):

| Роль | ФИО | Пароль |
|------|-----|--------|
| Клиент | Иван Клиентов | `client123` |
| Админ | Администратор | `admin123` |
| Менеджер | Менеджер поддержки | `manager123` |

Seed-данные создаются при первом запуске на пустой БД.

---

## Структура проекта

```
quick-version/
├── client/          # React + Vite + Redux
├── server/          # NestJS + TypeORM
├── docker-compose.yaml
├── .env-example
└── README.md
```

---

## API (основные маршруты)

Базовый URL: `http://localhost:3000`  
Аутентификация: **сессия + cookie** (не JWT). После login cookie отправляется автоматически.

### Auth

| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/auth/login` | Вход (`name`, `password`) |
| POST | `/api/auth/logout` | Выход |
| GET | `/api/auth/me` | Текущий пользователь |
| POST | `/api/client/register` | Регистрация клиента |

### Книги и библиотеки (публичные)

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/common/books` | Поиск книг (query: author, title, library, yearFrom, yearTo) |
| GET | `/api/common/books/:id` | Книга по id |
| GET | `/api/common/libraries` | Список библиотек |

### Бронирование (клиент)

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/client/rentals` | Мои брони |
| GET | `/api/client/rentals/:id` | Одна бронь |
| POST | `/api/client/rentals` | Создать бронь |
| PATCH | `/api/client/rentals/:id` | Изменить даты / статус |
| DELETE | `/api/client/rentals/:id` | Отменить бронь |

### Поддержка (чат)

| Метод | URL | Описание |
|-------|-----|----------|
| GET/POST | `/api/client/support-requests` | Заявки клиента |
| GET/POST | `/api/manager/support-requests` | Менеджер |
| GET | `/api/common/support-requests/:id/messages` | Сообщения чата |
| WebSocket | `/socket.io` | Real-time сообщения |

### Админ

| Метод | URL | Описание |
|-------|-----|----------|
| GET/POST/PATCH/DELETE | `/api/admin/users` | Пользователи |
| GET/POST/PATCH/DELETE | `/api/admin/libraries` | Библиотеки |
| GET/POST/PATCH/DELETE | `/api/admin/books` | Книги |
| GET | `/api/admin/stats` | Статистика |

### Менеджер

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/manager/users` | Пользователи (read-only) |
| GET/POST/PATCH/DELETE | `/api/manager/books` | Книги в библиотеках |
| GET | `/api/manager/stats` | Статистика |

---

## Валидация запросов

Используются **DTO** (`server/src/dto/`) и `class-validator`.  
Глобальный `ValidationPipe` включён в `main.ts` — некорректное тело запроса → **400 Bad Request**.

---

## Страницы (frontend)

- `/` — главная, поиск
- `/search`, `/books/:id`, `/booking-success`
- `/login`, `/register`
- `/account`, `/my-rentals` — ЛК клиента
- `/admin/*` — админ-панель
- `/manager/*` — панель менеджера

---

## Сборка production

```powershell
npm run build
```

---

## Учебная версия

Пошаговое изучение проекта — в папке `../step-by-step/` (отдельный учебный backend).
