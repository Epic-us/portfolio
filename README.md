# Systems Analyst Portfolio

Портфолио системного аналитика на Next.js и Payload CMS. Приложение, PostgreSQL, файлы и админ-панель разворачиваются на собственном сервере.

## Возможности

- проекты, навыки и связи между ними;
- интерактивные Mermaid-диаграммы, OpenAPI, ссылки и загружаемые файлы;
- черновики, версии, автосохранение и отложенная публикация;
- локализация RU/EN и общие настройки сайта;
- REST API, GraphQL API и защищённая админка `/admin`.

## Локальная разработка

Для базы данных проще всего запустить PostgreSQL через Docker, а Next.js — локально.

```powershell
Copy-Item .env.example .env
# Замените пароли и секрет в .env, затем:
docker compose up -d postgres
$env:DATABASE_URL="postgres://portfolio:ВАШ_ПАРОЛЬ@127.0.0.1:5432/portfolio"
$env:PAYLOAD_SECRET="ВАШ_СЛУЧАЙНЫЙ_СЕКРЕТ_НЕ_КОРОЧЕ_32_СИМВОЛОВ"
npm ci
npm run dev
```

Сайт: `http://localhost:3000`  
Админка: `http://localhost:3000/admin`

При первом открытии админки Payload предложит создать первого владельца. После этого анонимная регистрация автоматически закрывается.

## Редактор проектов

1. В `/admin` откройте «Портфолио» → «Проекты» и выберите проект или создайте новый. Для нового достаточно заполнить название и краткое описание. Адрес создаётся автоматически.
2. Во вкладке «Описание» добавьте подробности и выберите, сворачивать ли их на сайте. Во вкладке «Экраны» добавьте или удалите скриншоты, задайте подписи, описание и ширину. На телефоне скриншоты идут в одну колонку.
3. Опубликуйте проект. Чтобы убрать его с сайта, снимите с публикации или удалите запись через меню проекта.

Для разового переноса макета 2026 года выполните команду в каталоге проекта на сервере. Она пропускает существующие проекты с тем же адресом.

```bash
docker compose --profile content run --rm --build content-import npm run import:projects -- publish
```

## Проверки

```powershell
npm run generate:types
npm run typecheck
npm run lint
npm run build
```

## Развёртывание на Debian

```bash
git clone https://github.com/Epic-us/portfolio.git
cd portfolio
cp .env.example .env
nano .env
docker compose up -d --build
docker compose ps
curl --fail http://127.0.0.1:3000/api/health
```

В `.env` значения `POSTGRES_PASSWORD` и пароль внутри `DATABASE_URL` должны совпадать. `PAYLOAD_SECRET` можно создать командой:

```bash
openssl rand -hex 32
```

Приложение слушает только `127.0.0.1:3000`. Для публичного доступа настройте Caddy или Nginx с HTTPS. Резервное копирование должно включать оба Docker volume: `postgres_data` и `media_data`.

Для Cloudflare Tunnel добавьте `CLOUDFLARE_TUNNEL_TOKEN` в `.env` и запустите профиль:

```bash
docker compose --profile tunnel up -d
```

Туннель подключается напрямую по HTTP/2, без VPN-контейнера и сторонних прокси.
По умолчанию используется глобальный маршрут. Для проверки другого маршрута
можно задать `CLOUDFLARE_TUNNEL_REGION=us` в `.env`; пустое значение возвращает
глобальный маршрут. Состояние контейнера Up не подтверждает доступность сайта:
проверяйте статус туннеля в Cloudflare и публичный `/api/health`.
