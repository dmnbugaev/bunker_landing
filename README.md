# Бункер — лендинг-маршрутизатор бункера-табак.рф

Самостоятельное статическое Nuxt-приложение: компактная страница-маршрутизатор
по официальным ресурсам сети вейпшопов «Бункер» (по аналогии с Taplink).
Без бэкенда, базы данных и внешних API — единственная страница пререндерится
в HTML (`nuxt generate`) и отдаётся Nginx'ом без серверного рантайма.

## Архитектура развертывания (решение владельца 29.11.2026)

| Ресурс | Домен |
| --- | --- |
| Этот лендинг | `https://бункер-табак.рф` (`xn----8sbabcv8afu6axg.xn--p1ai`) — корневой домен сети |
| Основной сайт (существующий) | `https://web.бункер-табак.рф` (`web.xn----8sbabcv8afu6axg.xn--p1ai`) |

Лендинг не нарушает архитектуру основного сайта: он лишь ссылается на него
и разворачивается независимо. Старые внутренние URL корня (`/catalog`,
`/stores`, …) nginx отдаёт 301 на `web.` с сохранением пути. Порядок
миграции и состояние сервера — [DEPLOY.md](./DEPLOY.md).

## Стек

- Nuxt 4 (Vue 3, TypeScript, Composition API, `<script setup>`).
- Собственный CSS по токенам дизайн-системы «Бункера» (без Tailwind и
  UI-фреймворков — их нет и в основном сайте).
- Иконки — фирменный набор основного сайта (заполненные глифы соцсетей из
  `SocialIcon.vue`, линейные функциональные 24×24 из шапки сайта).

## Структура

```
app/
  app.vue            # SEO-метаданные, JSON-LD (Organization, WebSite)
  pages/index.vue    # страница-маршрутизатор: шапка, заголовок, ссылки, подвал
  components/
    LandingHeader.vue      # фирменная метка + название бренда
    LandingNavigation.vue  # список карточек-ссылок
    LandingLink.vue        # крупная карточка-ссылка (hover/active/focus)
    LandingFooter.vue      # 18+, оферта, контакты, реквизиты, юрдокументы
    LandingIcon.vue        # фирменные иконки
    LandingArrow.vue       # диагональная стрелка (UiArrow основного сайта)
  assets/css/
    tokens.css       # зеркало токенов основного сайта (цвета, шрифты, отступы)
    main.css         # reset, типографика, каскадное появление, a11y
  config/
    site.ts          # домены (кириллица → punycode через URL)
    links.ts         # ЕДИНСТВЕННЫЙ источник ссылок и контактов (типизирован)
public/
  brand/             # favicon-набор и метка — из основного сайта
  fonts/             # лицензионные шрифты владельца (README внутри)
  og-image.png       # генерируется scripts/gen-og-image.mjs
  robots.txt, sitemap.xml
scripts/gen-og-image.mjs
tests/               # локальные проверки (visual/state/perf) — Playwright
.github/workflows/   # CI (format+typecheck+build), Deploy (rsync на vapeserver)
```

## Данные: единственный источник правды

Все ссылки, телефон, реквизиты и лицензии лежат в `app/config/links.ts` и взяты
из основного сайта (`shared/content/bunker.ts`, `shared/content/legal.ts`,
`server/data/store-licenses.ts`, `server/data/store-names.ts`,
`server/data/store-addresses.ts`). Компоненты данные не дублируют. Осознанные
исключения:

- **Почты нет**: `info@bunker.example` в основном сайте — заглушка
  (TODO владельца, `docs/NEEDS-DATA.md`), поэтому на лендинге не публикуется;
  «Связаться с нами» ведёт на страницу контактов основного сайта.
- **Вакансий нет**: раздела не существует — пункт не добавлен (запрещено ТЗ).
- **Шрифтов нет**: файлы BICUBIK/Akzentica — лицензионные, в репозиториях
  их нет (как в основном сайте). Подключены `@font-face` на
  `/fonts/*.woff2` с теми же fallback-цепочками; владелец кладёт файлы в
  `public/fonts/` (см. `public/fonts/README.md`).

## Проверки

```bash
npm run generate        # сборка (.output/public)
npm run typecheck       # vue-tsc
npm run format:check    # prettier

# Локальные проверки после generate (нужен сервер на :4173, Playwright
# берётся из ../Bunker_WebSite/node_modules):
python3 -m http.server 4173 --bind 127.0.0.1 -d .output/public &
node tests/visual-check.mjs   # скриншоты 390/768/1280 + axe (WCAG 2.1 AA)
node tests/state-check.mjs    # hover/фокус/prefers-reduced-motion
node tests/perf-check.mjs     # LCP/CLS/FCP/TTFB через PerformanceObserver
```

Результаты последнего прогона (см. `test-artifacts/`): violations axe — 0;
ошибок консоли — 0 (кроме ожидаемых 404 отсутствующих шрифтов);
CLS — 0; LCP — 60–108 мс; JS-бандл — ~70 КиБ gzip.

## Согласованность с брендом

Токены (`tokens.css`) — дословное подмножество `app/assets/css/tokens.css`
основного сайта: тёмная тема `#1b1b1b`, коралловый `#ff5c5c`, тёмный текст
на коралле (AA), шрифтовые пары BICUBIK/Akzentica с fallback, радиусы,
длительности 120/220 мс. Фирменные элементы: трапеция-метка (CSS
clip-path с подсветкой, как `.brand-mark`), скошенный бейдж 18+ (как
`.footer-bottom__age`), диагональная стрелка UiArrow. Стиль «ПроХука»
(жёлтый, круглая метка, Golos Text) не используется.
