<!-- Шапка лендинга: фирменная метка (та же коралловая трапеция с
     подсветкой, что .brand-mark основного сайта) и название бренда
     дисплейным шрифтом, по центру, минимальное оформление. -->
<template>
  <header class="header">
    <p class="header__brand" data-enter>
      <span class="header__mark" aria-hidden="true"></span>
      <span class="header__text">
        <span class="header__name">Бункер</span>
        <span class="caption header__tagline">Сеть вейпшопов</span>
      </span>
    </p>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  justify-content: center;
}
.header__brand {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin: 0;
}
/* Фирменная метка: геометрия и подсветка 1:1 из .brand-mark основного
   сайта (pages.css), масштаб увеличен до роли лого шапки. */
.header__mark {
  width: 2.75rem;
  height: 3rem;
  flex-shrink: 0;
  background: var(--color-primary);
  clip-path: polygon(0 0, 100% 0, 74% 100%, 0 100%);
  box-shadow: 0 0 18px rgb(255 92 92 / 0.52);
}
.header__text {
  display: grid;
  gap: 2px;
}
.header__name {
  font-family: var(--font-display);
  font-size: 1.625rem;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  line-height: 1;
  color: var(--color-text-primary);
}
.header__tagline {
  font-size: var(--font-size-caption);
  line-height: 1.2;
}
@media (max-width: 479px) {
  .header__mark {
    width: 2.375rem;
    height: 2.625rem;
  }
  .header__name {
    font-size: 1.375rem;
  }
}
</style>
