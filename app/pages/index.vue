<script setup lang="ts">
// Страница-маршрутизатор: центрированная колонка — шапка, заголовок
// первого экрана и блок крупных ссылок, прижатый подвал.
// Каскадные шаги появления (--enter-step) согласованы между блоками:
// шапка 0, надзаголовок 1, заголовок 2, интро 3, ссылки — с 4-го.
</script>

<template>
  <div class="page">
    <a class="skip-link" href="#navigation">Перейти к ссылкам</a>
    <div class="page__column">
      <LandingHeader />
    </div>
    <main class="landing page__column">
      <p class="landing__eyebrow" data-enter style="--enter-step: 1">
        <span class="landing__mark" aria-hidden="true"></span>
        Саратов · Энгельс
        <!-- Возрастная маркировка до начала просмотра контента
             (436-ФЗ ст. 5): бейдж в первом экране, полный юридический
             блок — в подвале. Паттерн бейджа — как в футере. -->
        <span class="landing__age" aria-label="Только для лиц старше 18 лет"
          >18+</span
        >
      </p>
      <h1 class="landing__title" data-enter style="--enter-step: 2">
        Бункер.<br />
        Официальные ресурсы.
      </h1>
      <p class="landing__intro" data-enter style="--enter-step: 3">
        Выберите, куда перейти:
      </p>
      <div
        id="navigation"
        class="landing__navigation"
        data-enter
        style="--enter-step: 4"
      >
        <LandingNavigation />
      </div>
    </main>
    <div class="page__column page__column--footer">
      <LandingFooter />
    </div>
    <LandingConsent />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
  padding-top: var(--space-10);
}
.page__column {
  width: min(540px, calc(100% - var(--space-8)));
  margin-inline: auto;
}
/* Подвал прижат к нижней кромке окна: между ссылками и подвалом —
   свободное пространство на высоких экранах. */
.page__column--footer {
  margin-top: auto;
}
.landing {
  flex: 1;
  padding-bottom: var(--space-16);
}
/* Надзаголовок «▮ Бункер / …» — фирменный паттерн overline основного
   сайта: uppercase, разрежённый трекинг, коралловая скошенная метка
   (миниатюрный brand-mark). */
.landing__eyebrow {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-12);
  color: var(--color-text-secondary);
  font-size: var(--font-size-overline);
  font-weight: 700;
  letter-spacing: var(--tracking-overline);
  text-transform: uppercase;
}
.landing__mark {
  width: 0.625rem;
  height: 0.75rem;
  background: var(--color-primary);
  clip-path: polygon(0 0, 100% 0, 74% 100%, 0 100%);
  flex-shrink: 0;
}
/* Скошенный бейдж 18+ — тот же паттерн .footer-bottom__age основного
   сайта; прижат к правому краю надзаголовка. */
.landing__age {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 1.25rem;
  margin-left: auto;
  padding-inline: 0.375rem;
  background: var(--color-primary);
  color: var(--color-on-primary);
  font-weight: 800;
  letter-spacing: 0;
  line-height: 1;
  clip-path: polygon(10% 0, 100% 0, 90% 100%, 0 100%);
}
.landing__title {
  margin-top: var(--space-3);
  font-size: clamp(1.75rem, 8vw, 2.5rem);
  color: var(--color-text-primary);
}
.landing__intro {
  margin-top: var(--space-4);
  color: var(--color-text-secondary);
  font-size: var(--font-size-body-sm);
  max-width: 40ch;
}
.landing__navigation {
  margin-top: var(--space-6);
}
@media (max-width: 479px) {
  .page {
    padding-top: var(--space-8);
  }
  .landing__eyebrow {
    margin-top: var(--space-10);
  }
  .landing__title {
    font-size: clamp(1.625rem, 7.5vw, 2rem);
  }
  .landing {
    padding-bottom: var(--space-12);
  }
}
</style>
