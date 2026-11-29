/**
 * Общая часть интеграции Яндекс.Метрики — зеркало
 * Bunker_WebSite/shared/analytics/metrika.ts в части, нужной лендингу.
 *
 * Один счётчик сети (113941581) на корневом домене и поддоменах;
 * переопределяется переменной окружения NUXT_PUBLIC_METRIKA_COUNTER_ID
 * (в static-сборке читается на этапе nuxt generate). Пустое значение —
 * счётчик не установлен (см. plugins/metrika.client.ts).
 */
export const METRIKA_COUNTER_ID = "113941581";

export type MetrikaMode = "auto" | "0" | "1";

export interface MetrikaDecisionInput {
  /** NUXT_PUBLIC_METRIKA_ENABLED: auto | 0 | 1. */
  setting: string | undefined;
  /** import.meta.prod (production-сборка). */
  prod: boolean;
  /** Имя хоста, с которого открыт сайт. */
  hostname: string;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

export function resolveMetrika(input: MetrikaDecisionInput): boolean {
  // NUXT_PUBLIC_METRIKA_ENABLED="1"/"0" приходит из env как number —
  // Nuxt приводит числовые значения переменных окружения.
  const setting = String(input.setting ?? "auto").trim() as MetrikaMode;
  if (setting === "1") return true;
  if (setting === "0") return false;
  // auto: только production-сборка на публичном домене — dev-сервер и
  // локальный preview не отправляют данных в счётчик.
  return input.prod && !LOCAL_HOSTS.has(input.hostname.toLowerCase());
}
