// Лендинг-маршрутизатор «Бункер»: самостоятельное статическое приложение
// (nuxt generate), без бэкенда и внешних сервисов — только самодостаточные
// ресурсы. CSP поэтому строже основного сайта: никаких 'unsafe-eval',
// сторонних скриптов и трекеров нет.
// 'unsafe-inline' для script-src обязателен: Nuxt передаёт состояние SSR
// inline-скриптом; для style-src — Vue-стили. Тот же подход в
// Bunker_WebSite/nuxt.config.ts (docs/COMPLIANCE.md).
const contentSecurityPolicy = [
  "default-src 'self'",
  // mc.yandex.ru — Яндекс.Метрика (скрипт, пиксель noscript, beacon-отправка);
  // счётчик грузится только после согласия на аналитические cookie.
  "img-src 'self' data: https://mc.yandex.ru",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "connect-src 'self' https://mc.yandex.ru",
  "script-src 'self' 'unsafe-inline' https://mc.yandex.ru",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export default defineNuxtConfig({
  compatibilityDate: "2026-09-27",
  runtimeConfig: {
    public: {
      // Канонический домен лендинга (кириллический корневой домен сети;
      // в canonical/OG сериализуется в punycode — см. app/config/site.ts).
      // Переменная окружения: NUXT_PUBLIC_SITE_URL.
      siteUrl: "https://бункер-табак.рф",
      // Яндекс.Метрика: тот же счётчик сети, что и на web.-домене
      // (app/utils/metrika.ts). auto — только production-сборка на
      // публичном домене; 0 — никогда; 1 — всегда.
      // Переменная окружения: NUXT_PUBLIC_METRIKA_ENABLED.
      metrikaEnabled: "auto",
      // Переменная окружения: NUXT_PUBLIC_METRIKA_COUNTER_ID. В static-
      // сборке значения читаются на этапе nuxt generate.
      metrikaCounterId: "113941581",
    },
  },
  devtools: { enabled: false },
  components: [{ path: "~/components", pathPrefix: false }],
  // Клиентские route rules не используются; манифест убирает шумный
  // dev-fetch /_nuxt/builds/meta/dev.json (как в основном сайте).
  experimental: { appManifest: false },
  css: ["~/assets/css/main.css"],
  nitro: {
    // Статическая генерация: единственная страница пререндерится в HTML
    // (nuxt generate), отдаётся Nginx'ом без серверного рантайма.
    routeRules: {
      "/**": {
        headers: {
          "Content-Security-Policy": contentSecurityPolicy,
          "X-Frame-Options": "DENY",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Permissions-Policy":
            "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        },
      },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: "ru", class: "js-enter" },
      title: "Бункер — официальный сайт: ресурсы сети магазинов",
      meta: [
        {
          name: "description",
          content:
            "Бункер — сеть вейпшопов в Саратове и Энгельсе. Официальные ресурсы: сайт с каталогом, Telegram, ВКонтакте, адреса магазинов и контакты.",
        },
        {
          name: "robots",
          content: "index, follow",
        },
        // Тема фиксируется токенами (color-scheme: dark) — никаких
        // скачков цвета при загрузке и несовпадений гидратации.
        { name: "theme-color", content: "#1b1b1b" },
      ],
      link: [{ rel: "icon", type: "image/png", href: "/brand/favicon-32.png" }],
    },
  },
});
