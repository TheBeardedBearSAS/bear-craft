<template>
  <dl class="stats-grid" style="margin-top: 4rem; display: grid; grid-template-columns: repeat(6, 1fr); gap: 2rem; border-top: 1px solid var(--bb-line-soft); border-bottom: 1px solid var(--bb-line-soft); padding: 2rem 0; background: rgba(250,248,245,0.02);">
    <div v-for="stat in stats" :key="stat.label" style="display: flex; flex-direction: column; align-items: center;">
      <dd style="font-size: 1.875rem; font-weight: 800; color: var(--bb-text-1);">{{ stat.value }}</dd>
      <dt style="margin-top: 0.5rem; font-size: 0.875rem; font-weight: 500; color: var(--bb-muted);">{{ stat.label }}</dt>
    </div>
  </dl>
</template>

<script setup>
const stats = [
  { value: '17', label: 'Tech Stacks' },
  { value: '33', label: 'AI Agents' },
  { value: '143', label: 'Slash Commands' },
  { value: '55', label: 'Skills' },
  { value: '21', label: 'Templates' },
  { value: '10', label: 'Checklists' },
]
</script>

<style scoped>
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 1.5rem !important;
  }
}
@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 1rem !important;
  }
}
</style>
