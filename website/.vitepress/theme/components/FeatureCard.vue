<script setup lang="ts">
defineProps<{
  icon: string
  color: string
  badge?: string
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

const tone = (c: string, soft: string, border: string) => ({ bg: soft, text: c, badgeBg: soft, badgeText: c, badgeBorder: border })
const colorMap: Record<string, { bg: string; text: string; badgeBg: string; badgeText: string; badgeBorder: string }> = {
  accent: tone('var(--bb-accent)', 'var(--bb-accent-soft)', 'var(--bb-accent-border)'),
  sand: tone('var(--bb-accent-hover)', 'var(--bb-accent-soft)', 'var(--bb-accent-border)'),
  clay: tone('var(--bb-clay)', 'rgba(201,138,90,0.18)', 'rgba(201,138,90,0.35)'),
  success: tone('var(--bb-success)', 'rgba(72,187,120,0.15)', 'rgba(72,187,120,0.3)'),
}
</script>

<template>
  <div style="background: var(--bb-surface-alpha); backdrop-filter: blur(10px); border: 1px solid var(--bb-line); padding: 2rem; border-radius: var(--bb-radius-xl); position: relative; overflow: hidden; transition: all 0.3s ease;" class="feature-card">
    <div v-if="badge" :style="{ position: 'absolute', top: '0.5rem', right: '0.5rem', padding: '0.125rem 0.5rem', background: colorMap[color]?.badgeBg, color: colorMap[color]?.badgeText, fontSize: '0.75rem', borderRadius: '9999px', border: '1px solid ' + (colorMap[color]?.badgeBorder || 'transparent') }">
      {{ badge }}
    </div>
    <div :style="{ width: '3rem', height: '3rem', background: colorMap[color]?.bg, borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }">
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :style="{ stroke: colorMap[color]?.text }" v-html="icons[icon]"></svg>
    </div>
    <h3 style="font-family: var(--bb-font-display); font-size: 1.25rem; font-weight: 600; color: var(--bb-text-1); margin-bottom: 0.75rem;">{{ title }}</h3>
    <p style="color: var(--bb-muted);">{{ desc }}</p>
  </div>
</template>

<style scoped>
.feature-card:hover {
  transform: translateY(-5px);
  border-color: rgba(212, 165, 116, 0.5) !important;
  background: rgba(45, 41, 38, 0.8) !important;
}
</style>
