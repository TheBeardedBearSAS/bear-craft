<template>
  <dl class="stats-grid">
    <div v-for="stat in stats" :key="stat.label" class="stat">
      <dt>{{ stat.label }}</dt>
      <dd>{{ stat.value }}</dd>
    </div>
  </dl>
</template>

<script setup>
const stats = [
  { value: '17', label: 'Tech Stacks' },
  { value: '33', label: 'AI Agents' },
  { value: '82', label: 'Slash Commands' },
  { value: '55', label: 'Skills' },
  { value: '21', label: 'Templates' },
  { value: '10', label: 'Checklists' },
]
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 2rem;
  margin: 4rem 0 0;
  padding: 2rem 0;
  border-top: 1px solid var(--bb-line-soft);
  border-bottom: 1px solid var(--bb-line-soft);
}
.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}
dd {
  margin: 0;
  font-family: var(--bb-font-display);
  font-size: 1.875rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--bb-text-1);
}
dt {
  order: 1;
  margin-top: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--bb-muted);
}
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
  }
}
@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }
}
</style>
