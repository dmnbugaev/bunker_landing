<!-- Подвал лендинга: возрастная маркировка 18+ с предупреждением о вреде
     никотина, оговорка «не публичная оферта», телефон сети, копирайт с
     автоматически обновляемым годом, реквизиты продавца (ИНН, ОГРНИП),
     лицензии магазинов и ссылки на юридические страницы основного сайта.
     Юридический срез: 436-ФЗ и 15-ФЗ ст. 19 (маркировка и предупреждение),
     ЗоЗПП ст. 8–10 и 149-ФЗ ст. 10 (реквизиты и контакты продавца);
     формулировки — дословно по образцу AppFooter/LegalNotice основного
     сайта. Бейдж 18+ — та же скошенная плашка, что в футере основного
     сайта (.footer-bottom__age). -->
<script setup lang="ts">
import {
  bunkerContacts,
  legalLinks,
  licensedStores,
  sellerRequisites,
} from "~/config/links";

// Год копирайта вычисляется и на сервере, и на клиенте одинаково
// (значение совпадает, кроме полуночи 31 декабря — редкий кейс,
// за которым следит перегенерация).
const year = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div class="footer__age">
      <span class="footer__badge" aria-hidden="true">18+</span>
      <div class="footer__age-texts">
        <p class="footer__age-text">
          Информация на сайте предназначена для лиц старше 18 лет.
        </p>
        <p class="footer__age-text">
          Никотин вызывает зависимость и вредит здоровью.
        </p>
      </div>
    </div>
    <p class="footer__note caption">
      Сайт носит информационно-справочный характер и не является публичной
      офертой. Продажа и оплата — только в магазинах сети.
    </p>
    <p class="footer__contacts">
      <a :href="bunkerContacts.phoneHref">{{ bunkerContacts.phone }}</a>
    </p>
    <p class="footer__requisites caption">
      © {{ year }} Бункер<br />
      ИНН {{ sellerRequisites.inn }} · ОГРНИП {{ sellerRequisites.ogrnip }}
    </p>
    <section class="footer__licenses caption" aria-labelledby="licenses-title">
      <h2 id="licenses-title">Лицензирование розничной продажи</h2>
      <p>
        Розничная продажа табачной и никотинсодержащей продукции осуществляется
        на основании лицензий:
      </p>
      <ul>
        <li v-for="store in licensedStores" :key="store.license.number">
          {{ store.name }} ({{ store.address }}) — лицензия №
          {{ store.license.number }}, выдана {{ store.license.issuedOn }}
          {{ store.license.authority }}, действительна до
          {{ store.license.validUntil }}.
        </li>
      </ul>
    </section>
    <nav class="footer__legal" aria-label="Юридическая информация">
      <a
        v-for="link in legalLinks"
        :key="link.href"
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
        >{{ link.title }}</a
      >
    </nav>
    <p class="footer__disclaimer caption">
      Instagram принадлежит компании Meta, признанной экстремистской
      организацией, деятельность которой запрещена на территории РФ.
    </p>
  </footer>
</template>

<style scoped>
.footer {
  display: grid;
  justify-items: center;
  gap: var(--space-4);
  padding: var(--space-6) 0 var(--space-8);
  border-top: var(--border-thin) solid var(--color-border-default);
  text-align: center;
}
/* Скошенный коралловый бейдж — точный паттерн .footer-bottom__age
   основного сайта (clip-path-параллелограмм). */
.footer__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 1.5rem;
  padding-inline: 0.375rem;
  background: var(--color-primary);
  color: var(--color-on-primary);
  font-weight: 800;
  font-size: var(--font-size-caption);
  line-height: 1;
  clip-path: polygon(10% 0, 100% 0, 90% 100%, 0 100%);
}
.footer__age {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  text-align: left;
}
.footer__age-texts {
  display: grid;
  gap: 4px;
}
.footer__age-text {
  font-size: 0.8125rem;
  line-height: 1.35;
  color: var(--color-text-secondary);
  max-width: 34ch;
}
.footer__note {
  max-width: 46ch;
}
/* Телефон — светлая ссылка по токенам --color-link основного сайта. */
.footer__contacts {
  font-size: var(--font-size-body-sm);
}
.footer__contacts a {
  font-weight: 700;
  color: var(--color-link);
  text-decoration: none;
}
@media (hover: hover) and (pointer: fine) {
  .footer__contacts a:hover {
    color: var(--color-link-hover);
  }
}
.footer__requisites {
  font-size: var(--font-size-body-sm);
}
.footer__licenses {
  max-width: 46ch;
}
.footer__licenses h2 {
  margin-bottom: var(--space-2);
  font-size: var(--font-size-body-sm);
}
.footer__licenses ul {
  display: grid;
  gap: var(--space-2);
  margin: var(--space-2) 0 0;
  padding-left: var(--space-5);
  text-align: left;
}
.footer__legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2) var(--space-4);
}
.footer__legal a {
  font-size: var(--font-size-body-sm);
  font-weight: 700;
  color: var(--color-link);
  text-decoration: none;
  transition: color var(--duration-fast) var(--easing-standard);
}
@media (hover: hover) and (pointer: fine) {
  /* Паттерн ссылок основного сайта: подчёркивание при наведении. */
  .footer__legal a:hover {
    color: var(--color-link-hover);
    text-decoration: underline;
    text-decoration-thickness: 0.08em;
    text-underline-offset: 0.2em;
  }
}
.footer__disclaimer {
  max-width: 46ch;
}
</style>
