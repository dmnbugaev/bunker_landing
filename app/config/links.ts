/**
 * Все ссылки и контакты лендинга — единственный источник правды
 * (KISS/DRY: компоненты не дублируют данные). Данные взяты из
 * основного сайта Bunker_WebSite: shared/content/bunker.ts и
 * shared/content/legal.ts — не придумывать свои значения.
 *
 * Почта сети в основном сайте — заглушка info@bunker.example
 * (TODO владельца, docs/NEEDS-DATA.md), поэтому на лендинге не
 * публикуется вовсе.
 */

import { WEB_BASE } from "./site";

/** Контакты сети (Bunker_WebSite → shared/content/bunker.ts). */
export const bunkerContacts = {
  // Единый телефон сети (подтверждён владелицей 26.10.2026).
  phone: "+7 (8452) 99-15-59",
  phoneHref: "tel:+78452991559",
  vk: "https://vk.ru/bunker_vape",
  telegram: "https://t.me/bunker_store",
  instagram: "https://www.instagram.com/bunker_srtv/",
} as const;

/** Сведения о продавце для подвала (Bunker_WebSite → legal.ts). */
export const sellerRequisites = {
  inn: "645332157743",
  ogrnip: "326645700028020",
} as const;

/** Лицензии магазинов (Bunker_WebSite → server/data/store-licenses.ts). */
export const licensedStores = [
  {
    name: "Рахова, 64/70а",
    address: "ул. Рахова, 64/70а",
    license: {
      number: "Л138-01576-64/08622600",
      issuedOn: "03.12.2026",
      validUntil: "03.12.2027",
      authority: "Министерством экономического развития Саратовской области",
    },
  },
  {
    name: "Горького, 30",
    address: "ул. имени А.М. Горького, 30",
    license: {
      number: "Л138-01576-64/08366559",
      issuedOn: "23.11.2026",
      validUntil: "23.11.2028",
      authority: "Министерством экономического развития Саратовской области",
    },
  },
] as const;

/** Имена иконок LandingIcon (фирменный набор основного сайта). */
export type LandingIconName =
  "site" | "telegram" | "vk" | "contact" | "stores" | "instagram";

export interface LandingLinkConfig {
  /** Иконка из набора LandingIcon. */
  icon: LandingIconName;
  /** Понятное название раздела. */
  title: string;
  /** Краткое нейтральное описание под названием. */
  description?: string;
  /** Адрес перехода. */
  href: string;
  /** Внешняя ссылка — target="_blank" + rel="noopener noreferrer". */
  external?: boolean;
  /** Первая, главная ссылка (официальный сайт) — коралловая карточка. */
  primary?: boolean;
}

/**
 * Основной блок навигации. Только реально существующие ресурсы:
 * раздела «Вакансии» в проекте нет — пункт не добавлен; почта —
 * заглушка, поэтому «Связаться с нами» ведёт на страницу контактов
 * основного сайта (там актуальные телефон и сообщества).
 */
export const landingLinks: readonly LandingLinkConfig[] = [
  {
    icon: "site",
    title: "Основной сайт",
    description: "Каталог товаров, наличие и цены",
    href: WEB_BASE,
    external: true,
    primary: true,
  },
  {
    icon: "telegram",
    title: "Telegram",
    description: "Официальный канал",
    href: bunkerContacts.telegram,
    external: true,
  },
  {
    icon: "vk",
    title: "ВКонтакте",
    description: "Официальное сообщество",
    href: bunkerContacts.vk,
    external: true,
  },
  {
    icon: "instagram",
    title: "Instagram",
    description: "Официальный аккаунт",
    href: bunkerContacts.instagram,
    external: true,
  },
  {
    icon: "contact",
    title: "Связаться с нами",
    description: bunkerContacts.phone,
    href: `${WEB_BASE}/contacts`,
    external: true,
  },
  {
    icon: "stores",
    title: "Адреса магазинов",
    description: "Саратов и Энгельс",
    href: `${WEB_BASE}/stores`,
    external: true,
  },
] as const;

/**
 * Юридические страницы основного сайта для подвала (все три существуют
 * в Bunker_WebSite: /information, /privacy, /personal-data).
 */
export const legalLinks: readonly { title: string; href: string }[] = [
  { title: "Информация о сайте", href: `${WEB_BASE}/information` },
  {
    title: "Политика обработки персональных данных",
    href: `${WEB_BASE}/privacy`,
  },
  {
    title: "Согласие на обработку персональных данных",
    href: `${WEB_BASE}/personal-data`,
  },
] as const;
