/**
 * Яндекс.Метрика 113941581 — единый счётчик сети на всех хостах
 * (бункер-табак.рф, web.бункер-табак.рф; см. DEPLOY.md), только клиент.
 *
 * Модель согласия — та же, что в основном сайте (152-ФЗ): счётчик
 * подключается ТОЛЬКО после согласия на аналитические cookie
 * (баннер LandingConsent, решение в localStorage "bunker-consent").
 * Без согласия счётчик не грузится и не отправляет ничего; при согласии
 * в середине сеанса подключается в момент клика; при отказе — никогда.
 *
 * Один и тот же id на корне и поддоменах: в настройках счётчика включена
 * опция «Включая поддомены» — cookie Метрики ставятся на родительский
 * домен, посетитель не «разбивается» между хостами (см. DEPLOY.md §Аналитика).
 */
declare global {
  interface Window {
    /** Очередь/объект Метрики: создаётся официальным загрузчиком. */
    ym?: ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const config = nuxtApp.$config.public;
  const enabled = resolveMetrika({
    setting: config.metrikaEnabled,
    prod: process.env.NODE_ENV === "production",
    hostname: window.location.hostname,
  });
  if (!enabled) return;

  // Приоритет: переменная окружения NUXT_PUBLIC_METRIKA_COUNTER_ID,
  // затем счётчик сети по умолчанию из кода.
  const counterId =
    String(config.metrikaCounterId || "").trim() || METRIKA_COUNTER_ID;
  if (!counterId) return;

  const scriptSrc = `https://mc.yandex.ru/metrika/tag.js?id=${counterId}`;
  let loaded = false;

  function loadCounter() {
    if (loaded) return;
    loaded = true;

    // Официальный загрузчик (как в основном сайте): очередь ym.a работает
    // ещё до загрузки tag.js, повторная вставка скрипта исключена.
    (function (m: Window, e: Document, t: "script", r: string) {
      m.ym =
        m.ym ||
        function (...args: unknown[]) {
          m.ym!.a = m.ym!.a || [];
          m.ym!.a.push(args);
        };
      m.ym!.l = Date.now();
      for (const script of Array.from(e.scripts)) {
        if (script.src === r) return;
      }
      const k = e.createElement(t);
      const a = e.getElementsByTagName(t)[0];
      k.async = true;
      k.src = r;
      a?.parentNode?.insertBefore(k, a);
    })(window, document, "script", scriptSrc);

    const ym = (...args: unknown[]) => window.ym?.(...args);
    // Единственная страница лендинга — первичный просмотр учитывает init;
    // SPA-переходов нет, hit-досылка не требуется.
    ym(Number(counterId), "init", {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: "dataLayer",
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce: true,
      trackLinks: true,
    });
  }

  // Согласие уже было дано ранее — подключаем сразу.
  try {
    if (localStorage.getItem("bunker-consent") === "analytics") loadCounter();
  } catch {
    // localStorage недоступен (приватный режим) — баннер покажется снова.
  }

  // Решение из баннера LandingConsent.
  window.addEventListener("bunker:consent", (event) => {
    if ((event as CustomEvent<string>).detail === "analytics") loadCounter();
  });
});
