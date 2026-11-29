# Развёртывание: лендинг на `бункер-табак.рф` + сайт на `web.бункер-табак.рф`

> ## Статус (выполнено 29.11.2026)
>
> - ✅ Сайт перенесён на `web.бункер-табак.рф`: nginx (`sites-available/bunker-web`,
>   сертификат `live/web.xn----8sbabcv8afu6axg.xn--p1ai`), env
>   `NUXT_PUBLIC_SITE_URL=https://web.xn----8sbabcv8afu6axg.xn--p1ai`,
>   `bunker.service` перезапущен. robots/sitemap/canonical отдают web.-домен.
> - ✅ Лендинг живёт на корневом домене `бункер-табак.рф` (решение владельца,
>   домен уже указывал на сервер — HTTPS заработал сразу на прежнем
>   сертификате с SAN корень+www). nginx `sites-available/bunker`:
>   статика `/var/www/bunker-landing` + fallback `@web` — старые внутренние
>   URL корня (`/catalog`, `/stores`, …), отсутствующие в статике лендинга,
>   уходят 301 на `web.` с сохранением пути.
> - ✅ CI/CD: GitHub Actions — ci.yml (format/typecheck/build на ветках),
>   deploy.yml (push в main → rsync на vapeserver → smoke-проверка).
>   Секреты: `DEPLOY_SSH_KEY` (отдельный ключ `bunker_landing_ci_deploy`),
>   `DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`, `DEPLOY_STAGING`.
>   Рабочие копии nginx-конфигов сервера версионируются в `deploy/nginx/`.
> - ⚠️ **Урок миграции (29.11.2026):** в переходном окне корень отдавал
>   301 на `web.` без кэш-заголовков — браузеры закэшировали редирект и
>   после включения лендинга ещё «уносили» пользователей на web.
>   Теперь 301 на `web.` отдаётся с `Cache-Control: no-cache`
>   (`expires -1` в `location @web`) — редиректы никогда не «залипают».
> - ⬜ Домен `бункера-табак.рф` (с «а») — зарегистрирован, но не используется
>   по решению владельца; A-записи нет. Если когда-нибудь понадобится —
>   см. историю git этого файла.
> - Откат: `/root/nginx-backup-20261129-bunker/` (sites-available/enabled + env.bak),
>   `/var/www/bunker-landing.prev`, штатный `.output.prev` сайта.

Runbook для production-инфраструктуры проекта (VPS **vapeserver**
`5.63.158.22`, SSH-порт `22222`, пользователь `admin`). Основной сайт живёт
на этом сервере: Nuxt-сборка на порту `3001` за nginx + Let's Encrypt,
systemd `bunker.service`, каталог `/var/www/BunkerSite`; субдомены
`miniapp.` и `api.бункер-табак.рф` уже обслуживаются nginx-конфигом
`sites-available/bunker-subdomains`. Vercel остаётся preview-стендом и не
участвует в миграции.

> ⚠️ Изменения действующей production-конфигурации — только после
> отдельного согласования с владельцем. Документ — план, а не разрешение.

## 0. Целевая схема (действующая)

| Домен | Что обслуживает | Куда указывает |
| --- | --- | --- |
| `бункер-табак.рф` (`xn----8sbabcv8afu6axg.xn--p1ai`) + `www` | этот лендинг (статика); старые внутренние URL — 301 на `web.` с сохранением пути | A → vapeserver |
| `web.бункер-табак.рф` (`web.xn----8sbabcv8afu6axg.xn--p1ai`) | существующий сайт (порт `3001`) | A → vapeserver |
| `miniapp.`, `api.бункер-табак.рф` | без изменений | vapeserver |

Ниже — исходный runbook (история планирования; текущее состояние — в блоке
«Статус» выше).

Все домены кириллические: в nginx, certbot и DNS-панели используются
punycode-формы из таблицы. В HTML/sitemap лендинга canonical уже в
punycode (см. `app/config/site.ts`).

## 1. Сборка лендинга

```bash
npm ci
npm run generate          # статика в .output/public (~0.4 МБ)
npm run typecheck && npm run format:check
node tests/visual-check.mjs --base <адрес локального сервера>  # опционально
```

Артефакт — чистая статика (`.output/public`): `index.html`, `200.html`,
`404.html`, `_nuxt/*.js|css`, `brand/`, `og-image.png`, `robots.txt`,
`sitemap.xml`. Никакого серверного рантайма: Nitro-роутов нет, HTTP-заголовки
безопасности (`nitro.routeRules`) при статике Nginx не отдаёт — их
обязательно продублировать в nginx-конфиге (§3).

## 2. DNS

Панель регистратора (домены «Бункера»: `бункер-табак.рф` — REG.RU;
`бункера-табак.рф` — добавить/подтвердить у того же регистратора):

| Имя (punycode) | Тип | Значение | TTL |
| --- | --- | --- | --- |
| `xn----7sbbabdy3bgw9a0ag.xn--p1ai` | A | `5.63.158.22` | 300 |
| `web.xn----8sbabcv8afu6axg.xn--p1ai` | A | `5.63.158.22` | 300 |

Порядок важен: сначала записи с TTL 300, продолжать после резолва
(`dig +short web.xn----8sbabcv8afu6axg.xn--p1ai`). Старые записи корня
`бункер-табак.рф` не трогать до шага §6.

## 3. Nginx: лендинг

Новый файл `/etc/nginx/sites-available/bunker-landing`, симлинк в
`sites-enabled/`. Статика + те же заголовки, что в `nuxt.config.ts`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name xn----7sbbabdy3bgw9a0ag.xn--p1ai www.xn----7sbbabdy3bgw9a0ag.xn--p1ai;
    return 301 https://xn----7sbbabdy3bgw9a0ag.xn--p1ai$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name xn----7sbbabdy3bgw9a0ag.xn--p1ai;

    root /var/www/bunker-landing;
    index index.html;

    # ── Безопасность (зеркало nuxt.config.ts) ─────────────────────────
    add_header Content-Security-Policy "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; script-src 'self' 'unsafe-inline'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # ── Кэш ───────────────────────────────────────────────────────────
    location /_nuxt/ {
        # Хэш в имени файла — кэш навсегда.
        expires 365d;
        add_header Cache-Control "public, immutable";
    }
    location ~* \.(png|svg|webp|woff2)$ {
        expires 30d;
        add_header Cache-Control "public";
    }
    location / {
        # HTML не кэшировать агрессивно: перегенерация должна попадать
        # к пользователям сразу.
        add_header Cache-Control "no-cache";
        try_files $uri $uri/index.html $uri.html /200.html;
    }

    # Сжатие (если ещё не включено глобально)
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1024;

    error_page 404 /404.html;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name www.xn----7sbbabdy3bgw9a0ag.xn--p1ai;
    return 301 https://xn----7sbbabdy3bgw9a0ag.xn--p1ai$request_uri;
}
```

Проверка и применение:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

> `add_header` в `location` перекрывает заголовки уровня `server` —
> там, где добавляется Cache-Control в location, продублируйте
> security-заголовки или вынесите их в `include`.

## 4. Ручной деплой лендинга (и обновления)

```bash
# Локально, из корня проекта:
rsync -az --delete -e "ssh -p 22222" \
  .output/public/ admin@5.63.158.22:/home/admin/bunker-landing-staging/

# На сервере — атомарная публикация через две директории:
ssh -p 22222 admin@5.63.158.22
rsync -a --delete ~/bunker-landing-staging/ /var/www/bunker-landing-new/ \
  && chmod -R a+rX /var/www/bunker-landing-new \
  && rm -rf /var/www/bunker-landing-prev \
  && mv /var/www/bunker-landing /var/www/bunker-landing-prev \
  && mv /var/www/bunker-landing-new /var/www/bunker-landing
```

Автоматизация — тот же порядок в `.github/workflows/deploy.yml`
(секреты `DEPLOY_SSH_KEY`, `DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`,
`DEPLOY_STAGING`).

## 5. SSL-сертификаты (Let's Encrypt / certbot)

```bash
# Сертификат лендинга (новый домен):
sudo certbot --nginx -d xn----7sbbabdy3bgw9a0ag.xn--p1ai -d www.xn----7sbbabdy3bgw9a0ag.xn--p1ai

# Расширить существующий сертификат субдоменов на web. (один на три имени):
sudo certbot --nginx --expand \
  -d miniapp.xn----8sbabcv8afu6axg.xn--p1ai \
  -d api.xn----8sbabcv8afu6axg.xn--p1ai \
  -d web.xn----8sbabcv8afu6axg.xn--p1ai
sudo certbot renew --dry-run
```

Порядок: DNS (§2) → certbot → включение HTTPS-серверов в nginx.

## 6. Перенос существующего сайта на `web.бункер-табак.рф`

Само приложение не меняется: сервер остаётся `:3001`/`bunker.service`,
каталог `/var/www/BunkerSite`. Меняются nginx, DNS и env.

1. **Env.** В `/var/www/BunkerSite/.env` заменить канонический домен:

   ```env
   NUXT_PUBLIC_SITE_URL=https://web.xn----8sbabcv8afu6axg.xn--p1ai
   ```

   От него зависят canonical страниц, `robots.txt` и `sitemap.xml` —
   оба отдаются Nitro-роутами (`server/routes/*.ts`) и подхватят домен
   после перезапуска. Остальные переменные (МойСклад, SmartCaptcha,
   Telegram, Metrika) не меняются.

2. **Nginx.** В `sites-available/bunker-subdomains` (или отдельным файлом):
   сервер `web.xn----8sbabcv8afu6axg.xn--p1ai` с `proxy_pass http://127.0.0.1:3001`
   (скопировать блок основного домена: те же заголовки `Host`,
   `X-Forwarded-*`, security-заголовки, лимиты загрузок).

3. **Редиректы старых URL.** Серверы корня и www `бункер-табак.рф`
   переводятся на 301 с сохранением пути:

   ```nginx
   server {
       listen 443 ssl http2;
       server_name xn----8sbabcv8afu6axg.xn--p1ai www.xn----8sbabcv8afu6axg.xn--p1ai;
       # сертификат прежний, пока имя живёт как редиректор
       return 301 https://web.xn----8sbabcv8afu6axg.xn--p1ai$request_uri;
   }
   ```

   Так все внутренние страницы (`/catalog`, `/stores`, `/contacts`, …),
   закладки и поисковые позиции переезжают на `web.`-домен; лендинг на
   новом домене `бункера-табак.рф` ни с чем не пересекается.

4. **Перезапуск.**

   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   sudo systemctl restart bunker.service
   curl -s https://web.xn----8sbabcv8afu6axg.xn--p1ai/robots.txt   # домен sitemap = web.
   curl -sI https://xn----8sbabcv8afu6axg.xn--p1ai/catalog | head -3  # 301 → web./catalog
   ```

### Абсолютные ссылки в коде

Хардкода домена в коде основного сайта нет (grep по `бункер-табак` — пусто);
все абсолютные ссылки формируются из `NUXT_PUBLIC_SITE_URL`. Проверить после
миграции вручную: sitemap, canonical страниц, OG-мета, письмо/тексты бота
мини-приложения (если ссылаются на сайт — указывать `web.`-домен).

## 7. Cookies, CORS, API

- **Landing → сайт** — только обычные `<a>`-переходы; fetch с лендинга нет,
  поэтому CORS не требуется и не настраивается (CSP `connect-src 'self'`).
- **Cookies основного сайта** (`bunker-consent`, серверные сессии) —
  host-scoped: после переезда на `web.`-домен пользователи перелогинятся
  и повторно подтвердят consent. Это ожидаемо; миграция cookie-домена
  на серверных сессиях не предусмотрена (вход — телефон+пароль, Argon2id).
- **API мини-приложения** (`api.`/`miniapp.бункер-табак.рф`, порт `3008`) —
  не меняются; вебхуки на REG.RU невозможны, бот работает поллингом через
  relay-туннель — домен сайта не участвует.
- **«МойСклад», SmartCaptcha** — серверные интеграции, от домена не зависят.
- **Яндекс.Карты JS API**: если ключ (`NUXT_PUBLIC_YANDEX_MAPS_API_KEY`)
  ограничен HTTP-referer'ами в кабинете developer.tech.yandex.ru —
  добавить `web.xn----8sbabcv8afu6axg.xn--p1ai` в список разрешённых.

## 8. Авторизация (проверка после миграции)

1. Вход существующего пользователя по телефону+паролю на `web.`-домене.
2. Регистрация нового пользователя, выход, восстановление сессии.
3. «Список выбранных» (создание, сохранение между запросами).
4. Бронирование (`/reserve`) → уведомление в Telegram доходит (relay-туннель).
5. Cookie-баннер: выбор сохраняется после перезагрузки страницы.

## 9. Аналитика

- **Яндекс.Метрика 113941581 — единый счётчик сети на всех хостах**:
  основной сайт (web.-домен, грузится после согласия в баннере cookie) и
  лендинг (тот же id, тот же consent-first паттерн, плагин
  `app/plugins/metrika.client.ts` + баннер `LandingConsent`; CSP расширен
  на `mc.yandex.ru` в `nuxt.config.ts` И nginx-конфиге одновременно).
- **Настройка поддоменов в интерфейсе Метрики (владелец, один раз):**
  1. Настройка счётчика → «Дополнительные адреса сайта»: добавить
     `бункер-табак.рф` и `web.бункер-табак.рф` (оба хоста);
  2. включить опцию **«Включая поддомены»** — cookie Метрики (`_ym_uid`)
     ставятся на родительский домен, и посетитель считается одним между
     корнем и web.;
  3. проверить, что отключена опция «Переходы между поддоменами считать
     внешними» (по умолчанию переходы корень ↔ поддомен — внутренние).
     Разрезка данных по хостам — измерение «Сайт» / условие по hostname.
- **miniapp/api**: `api.` — страниц нет, счётчик не нужен; Telegram
  Mini App (`miniapp.`) по желанию владельца (WebView Telegram, данные
  о сайтах там условны) — обычно отдельный счётчик.
- Вебмастер: добавить `web.`-домен, отправить sitemap, подтвердить файлом
  `yandex_637e4d2139cdf333.html` (он в `public/` сайта и переедет сам).
- **152-ФЗ**: на лендинге Метрика подключается только после согласия
  (баннер, решение в localStorage `bunker-consent`); политика ПД
  основного сайта уже описывает Метрику — дополнительно указать в ней,
  что счётчик работает и на лендинге (владелец).

## 10. Откат

- **Лендинг**: `/var/www/bunker-landing-prev` хранит предыдущую версию —
  откат `mv` назад + `systemctl reload nginx` (конфиг не меняется).
  Сборки также остаются в GitHub Actions-артефактах CI.
- **Основной сайт**: штатный механизм `bunker-deploy` хранит
  `.output.prev`; домен откатывается обратной сменой
  `NUXT_PUBLIC_SITE_URL`, возвратом server-блоков nginx и DNS
  (TTL 300 — изменение вступает в силу быстро). Редирект 301
  переключается возвратом прежнего сервер-блока.
- Окно миграции — низкий трафик (ночь), все шаги §6 выполняются за
  один maintenance-заход ≤15 минут.

## 11. Чеклист приёмки

- [ ] `https://бункера-табак.рф/` — 200, «Бункер», замок валиден.
- [ ] Все 6 карточек ведут на рабочие ресурсы; телефон набирается (`tel:`).
- [ ] `curl -I` лендинга: CSP/HSTS/XFO/Referrer-Policy присутствуют.
- [ ] `https://бункера-табак.рф/robots.txt` и `/sitemap.xml` — punycode-домен.
- [ ] `https://web.бункер-табак.рф/` — 200; canonical/OG/sitemap = web.-домен.
- [ ] `https://бункер-табак.рф/catalog` — 301 → `web./catalog` (путь сохранён).
- [ ] Авторизация, резерв, consent — §8 пройден.
- [ ] `miniapp.` и `api.` работают без изменений (мини-приложение открывается).
- [ ] Lighthouse по четырём метрикам ≥ 95 (PageSpeed Insights на проде).
