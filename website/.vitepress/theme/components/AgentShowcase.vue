<script setup lang="ts">
defineProps<{
  title: string
  desc: string
}>()

const agents = [
  { name: 'bmad-master', desc: 'BMAD orchestrator: routing, gates enforcement, sprint lifecycle, batch processing.', color: 'var(--bb-accent)' },
  { name: 'ralph-conductor', desc: 'v2.0: Adaptive profiles, hooks integration, health monitoring, and DoD templates.', color: 'var(--bb-clay)' },
  { name: 'uiux-orchestrator', desc: 'Coordinates UI, UX, and Accessibility experts for holistic design solutions.', color: 'var(--bb-accent-hover)' },
  { name: 'product-owner', desc: 'Helps with user stories, backlog prioritization, and sprint planning.', color: 'var(--bb-success)' },
  { name: 'accessibility-expert', desc: 'Ensures WCAG 2.2 AAA compliance and ARIA best practices.', color: 'var(--bb-accent)' },
  { name: 'tech-lead', desc: 'Technical task decomposition, architecture decisions, and risk assessment.', color: 'var(--bb-clay)' },
  { name: 'api-designer', desc: 'Expert in REST/GraphQL design, ensuring consistency and best practices in API contracts.', color: 'var(--bb-accent-hover)' },
  { name: 'devops-engineer', desc: 'Assists with Docker configurations, CI/CD pipelines, and deployment strategies.', color: 'var(--bb-success)' },
]
</script>

<template>
  <section id="agents" class="bb-section">
    <div class="bb-container">
      <div class="bb-section-head">
        <h2>{{ title }}</h2>
        <p>{{ desc }}</p>
      </div>
      <ul class="agent-grid">
        <li v-for="agent in agents" :key="agent.name" class="agent-card">
          <h3><span class="agent-dot" :style="{ background: agent.color }" aria-hidden="true"></span>{{ agent.name }}</h3>
          <p>{{ agent.desc }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.agent-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.agent-card {
  padding: 1.5rem;
  border: 1px solid var(--bb-line);
  border-radius: var(--bb-radius-md);
  background: var(--bb-surface-alpha-strong);
}
h3 {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin: 0 0 0.75rem;
  font-family: var(--vp-font-family-mono);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--bb-text-1);
}
.agent-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  flex-shrink: 0;
}
p {
  margin: 0;
  font-size: 0.875rem;
  color: var(--bb-muted);
  text-wrap: pretty;
}
@media (max-width: 768px) {
  .agent-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 480px) {
  .agent-grid {
    grid-template-columns: 1fr;
  }
}
</style>
