<script setup lang="ts">
// SEO-метаданные лендинга. Канонический адрес — punycode-форма
// (один домен — одна каноническая запись, как в основном сайте).
// JSON-LD: только проверяемые сведения о продавце — те же правила,
// что в Bunker_WebSite/shared/seo/schema.ts (без товарной разметки,
// без заглушек: почта сети — placeholder и не публикуется).
import { bunkerContacts } from "~/config/links";
import { SITE_URL_ASCII } from "~/config/site";

const title = "Бункер — официальный сайт: ресурсы сети магазинов";
const description =
  "Бункер — сеть вейпшопов в Саратове и Энгельсе. Официальные ресурсы: сайт с каталогом, Telegram, ВКонтакте, адреса магазинов и контакты.";
const ogImage = `${SITE_URL_ASCII}og-image.png`;

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL_ASCII}#organization`,
  name: "Бункер",
  description:
    "Сеть вейпшопов. Сайт — справочный каталог; продажа осуществляется только в магазинах после проверки совершеннолетия.",
  url: SITE_URL_ASCII,
  logo: `${SITE_URL_ASCII}brand/mark.png`,
  telephone: bunkerContacts.phone,
  sameAs: [
    bunkerContacts.vk,
    bunkerContacts.telegram,
    bunkerContacts.instagram,
  ],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: bunkerContacts.phone,
    contactType: "customer service",
    availableLanguage: ["Russian"],
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL_ASCII}#website`,
  name: "Бункер",
  inLanguage: "ru-RU",
  url: SITE_URL_ASCII,
  publisher: { "@id": `${SITE_URL_ASCII}#organization` },
};

useHead({
  title,
  link: [{ rel: "canonical", href: SITE_URL_ASCII }],
  meta: [
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Бункер" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: SITE_URL_ASCII },
    { property: "og:locale", content: "ru_RU" },
    { property: "og:image", content: ogImage },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    {
      property: "og:image:alt",
      content: "Фирменная метка Бункер на тёмном фоне",
    },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
  ],
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify(organizationSchema),
    },
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify(websiteSchema),
    },
  ],
});
</script>

<template>
  <NuxtPage />
</template>
