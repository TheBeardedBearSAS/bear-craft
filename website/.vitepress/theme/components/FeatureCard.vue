<script setup lang="ts">
defineProps<{
  icon: string
  color: string
  title: string
  desc: string
}>()

// Icônes Lucide (trait 2, arrondi) : même famille que les icônes de la section outils.
const icons: Record<string, string> = {
  'git-branch': '<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
}

const tones = ['accent', 'sand', 'clay', 'success']
</script>

<template>
  <article class="feature-card" :class="'tone-' + (tones.includes(color) ? color : 'accent')">
    <div class="feature-head">
      <svg class="feature-icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="icons[icon]"></svg>
      <h3>{{ title }}</h3>
    </div>
    <p>{{ desc }}</p>
  </article>
</template>

<style scoped>
.feature-card {
  height: 100%;
  padding: 1.75rem;
  border: 1px solid var(--bb-line);
  border-radius: var(--bb-radius-xl);
  background: var(--bb-surface-alpha);
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s, background-color 0.3s;
}
.feature-card:hover {
  transform: translateY(-4px);
  border-color: var(--bb-accent-border);
  background: var(--bb-surface-alpha-strong);
}
.feature-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}
.feature-icon {
  flex-shrink: 0;
}
.tone-accent .feature-icon { color: var(--bb-accent); }
.tone-sand .feature-icon { color: var(--bb-accent-hover); }
.tone-clay .feature-icon { color: var(--bb-clay); }
.tone-success .feature-icon { color: var(--bb-success); }
h3 {
  margin: 0;
  font-family: var(--bb-font-display);
  font-size: 1.1875rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--bb-text-1);
}
p {
  margin: 0;
  color: var(--bb-muted);
  text-wrap: pretty;
}
@media (prefers-reduced-motion: reduce) {
  .feature-card { transition: none; }
  .feature-card:hover { transform: none; }
}
</style>
