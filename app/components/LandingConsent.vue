<!-- Баннер согласия на файлы cookie (152-ФЗ) — минимизированное зеркало
     CookieConsent основного сайта, формулировка дословно оттуда:
     аналитические cookie (Яндекс.Метрика) — только с согласия.
     Решение хранится в localStorage "bunker-consent"
     ("analytics" | "denied"); событие bunker:consent слушает
     plugins/metrika.client.ts. Баннер появляется снизу, не перекрывая
     контент колонки; при prefers-reduced-motion появляется без анимации. -->
<script setup lang="ts">
import { WEB_BASE } from "~/config/site";

const CONSENT_KEY = "bunker-consent";
const visible = ref(false);

onMounted(() => {
  try {
    visible.value = !localStorage.getItem(CONSENT_KEY);
  } catch {
    // localStorage недоступен — показываем баннер, решение не сохранится.
    visible.value = true;
  }
});

function decide(choice: "analytics" | "denied") {
  visible.value = false;
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Решение не сохранится — баннер появится при следующем визите.
  }
  window.dispatchEvent(new CustomEvent("bunker:consent", { detail: choice }));
}
</script>

<template>
  <Transition name="consent">
    <aside
      v-if="visible"
      class="consent"
      role="region"
      aria-label="Использование файлов cookie"
    >
      <p class="consent__text">
        Мы используем файлы cookie: необходимые — для работы сайта,
        аналитические (Яндекс Метрика) — только с вашего согласия.
        <a
          :href="`${WEB_BASE}/privacy`"
          target="_blank"
          rel="noopener noreferrer"
          >Подробнее</a
        >
      </p>
      <div class="consent__actions">
        <button
          type="button"
          class="consent__btn consent__btn--primary"
          @click="decide('analytics')"
        >
          Принять
        </button>
        <button type="button" class="consent__btn" @click="decide('denied')">
          Отклонить
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.consent {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: var(--space-4);
  z-index: 100;
  display: grid;
  gap: var(--space-3);
  width: min(540px, calc(100% - var(--space-8)));
  box-sizing: border-box;
  padding: var(--space-4);
  background: var(--color-bg-elevated);
  border: var(--border-thin) solid var(--color-border-default);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}
.consent__text {
  font-size: var(--font-size-caption);
  line-height: 1.5;
  color: var(--color-text-secondary);
}
.consent__text a {
  color: var(--color-link);
  font-weight: 700;
  text-decoration: none;
}
@media (hover: hover) and (pointer: fine) {
  .consent__text a:hover {
    color: var(--color-link-hover);
    text-decoration: underline;
    text-decoration-thickness: 0.08em;
    text-underline-offset: 0.2em;
  }
}
.consent__actions {
  display: flex;
  gap: var(--space-3);
}
/* Кнопки — язык button основного сайта: коралловая primary с тёмным
   текстом и тихая вторичная; нажатие — сдвиг вниз. */
.consent__btn {
  flex: 1;
  min-height: 2.75rem;
  padding-inline: var(--space-4);
  background: var(--color-surface-primary);
  color: var(--color-text-primary);
  border: var(--border-thin) solid var(--color-border-default);
  border-radius: var(--radius-md);
  font-family: inherit;
  font-size: var(--font-size-button);
  font-weight: 700;
  cursor: pointer;
  transition:
    background var(--duration-fast) var(--easing-standard),
    border-color var(--duration-fast) var(--easing-standard),
    transform var(--duration-fast) var(--easing-standard);
}
.consent__btn--primary {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}
@media (hover: hover) and (pointer: fine) {
  .consent__btn:hover {
    background: var(--color-surface-hover);
    border-color: var(--color-border-strong);
  }
  .consent__btn--primary:hover {
    background: var(--color-primary-hover);
    border-color: var(--color-primary-hover);
  }
}
.consent__btn:active {
  transform: translateY(1px);
}
.consent__btn--primary:active {
  background: var(--color-primary-active);
  border-color: var(--color-primary-active);
}
.consent__btn:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}
/* Появление снизу; при reduced-motion transition отключён глобально. */
.consent-enter-from,
.consent-leave-to {
  transform: translateX(-50%) translateY(calc(100% + var(--space-8)));
  opacity: 0;
}
.consent-enter-active,
.consent-leave-active {
  transition:
    transform var(--duration-normal) var(--easing-standard),
    opacity var(--duration-normal) var(--easing-standard);
}
@media (max-width: 479px) {
  .consent {
    bottom: 0;
    width: 100%;
    border-radius: 0;
    border-inline: 0;
    border-bottom: 0;
  }
  .consent-enter-from,
  .consent-leave-to {
    transform: translateY(110%);
  }
}
</style>
