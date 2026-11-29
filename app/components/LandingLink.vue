<script setup lang="ts">
// Крупная карточка-ссылка основного блока навигации. Язык взаимодействия —
// из дизайн-системы основного сайта: при наведении — светлая поверхность
// (.surface-hover) и усиленная граница, главная карточка — коралловая
// заливка (--color-primary → hover coral-400, как button--primary);
// нажатие — сдвиг вниз (button:active). Hover-эффекты ограничены
// устройствами с курсором, чтобы состояние не «залипало» на таче.
// Относительный импорт типа: резолвер типов @vue/compiler-sfc не знает
// алиас `~` (vite-алиас работает только на этапе сборки).
import type { LandingLinkConfig } from "../config/links";

defineProps<LandingLinkConfig>();
</script>

<template>
  <a
    :href="href"
    class="link"
    :class="{ 'link--primary': primary }"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
  >
    <span class="link__icon">
      <LandingIcon :name="icon" />
    </span>
    <span class="link__body">
      <span class="link__title">{{ title }}</span>
      <span v-if="description" class="link__description">{{
        description
      }}</span>
    </span>
    <LandingArrow class="link__arrow" />
    <span class="sr-only">
      {{ external ? "Откроется в новой вкладке" : "" }}
    </span>
  </a>
</template>

<style scoped>
.link {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-4);
  width: 100%;
  min-height: 4.75rem;
  padding: var(--space-3) var(--space-4);
  background: var(--color-surface-primary);
  border: var(--border-thin) solid var(--color-border-default);
  border-radius: var(--radius-lg);
  text-decoration: none;
  transition:
    background var(--duration-fast) var(--easing-standard),
    border-color var(--duration-fast) var(--easing-standard),
    transform var(--duration-fast) var(--easing-standard);
}
/* Главная ссылка (официальный сайт) — фирменный коралловый, как
   button--primary в дизайн-системе; текст тёмный (--color-on-primary). */
.link--primary {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}
.link__icon {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: var(--radius-md);
  background: var(--color-bg-elevated);
  color: var(--color-text-secondary);
  flex-shrink: 0;
  transition:
    background var(--duration-fast) var(--easing-standard),
    color var(--duration-fast) var(--easing-standard);
}
.link__body {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.link__title {
  font-size: var(--font-size-label);
  font-weight: 700;
  letter-spacing: var(--tracking-label);
  line-height: var(--line-compact);
}
.link__description {
  font-size: var(--font-size-caption);
  line-height: 1.35;
  color: var(--color-text-secondary);
  overflow-wrap: anywhere;
}
/* На коралловой карточке вторичный текст тёмный, а не светло-серый:
   #b5b5b1 на коралле давал бы 1.8:1 (WCAG AA). 90% #111 на #ff5c5c —
   около 5.2:1. */
.link--primary .link__description {
  color: rgb(17 17 17 / 0.9);
}
.link__arrow {
  font-size: 1.25rem;
  color: var(--color-text-muted);
  transition: color var(--duration-fast) var(--easing-standard);
}
@media (hover: hover) and (pointer: fine) {
  .link:hover {
    background: var(--color-surface-hover);
    border-color: var(--color-border-strong);
  }
  .link:hover .link__icon {
    background: var(--color-primary-subtle);
    color: var(--color-primary);
  }
  .link:hover .link__arrow {
    color: var(--color-primary);
    transform: translate(1px, -1px);
  }
  .link--primary:hover {
    background: var(--color-primary-hover);
    border-color: var(--color-primary-hover);
  }
  .link--primary:hover .link__icon {
    background: rgb(17 17 17 / 0.14);
    color: var(--color-on-primary);
  }
  .link--primary:hover .link__arrow {
    color: var(--color-on-primary);
  }
}
/* Нажатие — как button:active основного сайта. */
.link:active {
  transform: translateY(1px);
}
.link--primary:active {
  background: var(--color-primary-active);
  border-color: var(--color-primary-active);
}
@media (max-width: 479px) {
  .link {
    min-height: 4.5rem;
    gap: var(--space-3);
    padding: var(--space-3);
  }
  .link__icon {
    width: 2.75rem;
    height: 2.75rem;
  }
}
</style>
