# BookLib — мой дипломный проект 📚

Сайт для поиска и бронирования книг в библиотеках. Интерфейс сверстан по макетам Figma из папки `ТЗ/Figma`.

## Что внутри

- `client/` — React (каталог, поиск, бронь, админка, чат)
- `server/` — NestJS + PostgreSQL
- `client/public/assets/` — иконки и иллюстрации из Figma

## Быстрый запуск (Docker — рекомендую)

PostgreSQL **не нужно** настраивать отдельно — всё в Docker.

```powershell
cd quick-version
copy .env-example .env
npm start
```

Открой http://localhost:3000

## Локальная разработка (Node + свой PostgreSQL)

Если PostgreSQL уже установлен на компьютере:

1. Создай базу `library_db` и пользователя (или используй postgres/postgres)
2. Скопируй `.env-example` → `.env` и укажи `POSTGRES_HOST=localhost`
3. Установи зависимости и запусти:

```powershell
cd quick-version
npm install
npm install -w server
npm install -w client
npm run start:dev -w server
# во втором терминале:
npm run dev -w client
```

Фронт: http://localhost:5173 · API: http://localhost:3000

## Docker + локальный PostgreSQL

Если хочешь приложение в Docker, а БД — на хосте:

```powershell
docker compose -f docker-compose.yaml -f docker-compose.local-db.yaml up --build app
```

## Тестовые аккаунты

| Роль     | Email              | Пароль     |
|----------|--------------------|------------|
| Клиент   | client@library.ru  | client123  |
| Админ    | admin@library.ru   | admin123   |
| Менеджер | manager@library.ru | manager123 |

## Страницы по макету Figma

- `/` — главная (поиск, выбор редакции, о нас, новинки, карта)
- `/search` — результаты поиска / «ничего не найдено»
- `/books/:id` — бронирование с выбором библиотеки
- `/booking-success` — подтверждение брони
- `/login`, `/register` — модальные окна
- `/admin` — админ-панель с боковым меню

## Дизайн

Цвета из UI Kit Figma:
- фон: `#f6faf7`
- зелёный: `#6aa378`
- акцент: `#e8a838`
- тёмный текст: `#253529`

Иконки соцсетей и иллюстрации — из `ТЗ/assets/`, Lucide — для UI-иконок.

---

*P.S. Если что-то не работает — напиши, разберёмся :)*
