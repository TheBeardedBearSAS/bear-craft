<script setup lang="ts">
import { useData } from 'vitepress'

defineProps<{
  title: string
  desc: string
  showAllLabel: string
}>()

// Distill (critique F4/F13): the 8 most-used stacks stay visible, the rest folds into <details>.
const VISIBLE = 8

const { site } = useData()
const base = site.value.base || '/'

const appTechs = [
  { name: 'Symfony', logo: `${base}logos/symfony.svg`, desc: 'Clean Arch, DDD, API Platform' },
  { name: 'Flutter', logo: `${base}logos/flutter.svg`, desc: 'BLoC, Material, Cupertino' },
  { name: 'Python', logo: `${base}logos/python.svg`, desc: 'FastAPI, Async, Typing' },
  { name: 'React', logo: `${base}logos/react.svg`, desc: 'Hooks, A11y, State Mgmt' },
  { name: 'React Native', logo: `${base}logos/react.svg`, desc: 'Navigation, Native Modules' },
  { name: 'Angular', logo: `${base}logos/angular.svg`, desc: 'Standalone, Signals, OnPush' },
  { name: 'C#/.NET', logo: `${base}logos/dotnet.svg`, desc: 'Clean Arch, CQRS, EF Core' },
  { name: 'Laravel', logo: `${base}logos/laravel.svg`, desc: 'Clean Arch, Pest PHP, Sanctum' },
  { name: 'Vue.js', logo: `${base}logos/vuejs.svg`, desc: 'Composition API, Pinia, Vitest' },
  { name: 'PHP', logo: `${base}logos/php.svg`, desc: 'Clean Arch, PSR-12, PHPStan' },
  { name: 'Ruby / Rails', logo: `${base}logos/ruby.svg`, desc: 'Rails Way, Hotwire, RSpec' },
  { name: 'Rust / Axum', logo: `${base}logos/rust.svg`, desc: 'Axum, Tokio, SQLx' },
  { name: 'Vite', logo: `${base}logos/vite.svg`, desc: 'Vanilla, Library mode, Multi-page' },
  { name: 'Vercel', logo: `${base}logos/vercel.svg`, desc: 'Functions, ISR, Cron Jobs' },
  { name: 'Tauri', logo: `${base}logos/tauri.svg`, desc: 'Desktop & mobile, Rust core, Capabilities' },
  { name: 'WordPress', logo: `${base}logos/wordpress.svg`, desc: 'Plugins, block themes, WooCommerce opt-in' },
  { name: 'Paperclip', logo: `${base}logos/paperclip.svg`, desc: 'Control plane + adapters, governance-first' },
]

const infraTechs = [
  { name: 'Docker', logo: `${base}logos/docker.svg`, desc: 'Dockerfile, Compose, CI/CD' },
  { name: 'Coolify', logo: `${base}logos/coolify.svg`, desc: 'Self-hosted, Auto-deploy' },
  { name: 'Kubernetes', logo: `${base}logos/kubernetes.svg`, desc: 'Orchestration, Scaling' },
  { name: 'OpenTofu', logo: `${base}logos/opentofu.svg`, desc: 'IaC, State, Modules' },
  { name: 'Ansible', logo: `${base}logos/ansible.svg`, desc: 'Playbooks, Roles, Vault' },
  { name: 'Hetzner Cloud', logo: `${base}logos/hetzner.svg`, desc: 'Servers, Networks, LB' },
  { name: 'PgBouncer', logo: `${base}logos/pgbouncer.svg`, desc: 'Connection Pooling' },
  { name: 'FrankenPHP', logo: `${base}logos/frankenphp.svg`, desc: 'App Server, Worker Mode' },
]
</script>

<template>
  <section id="technologies" class="bb-section bb-section-alt">
    <div class="bb-container">
      <div class="bb-section-head">
        <h2>{{ title }}</h2>
        <p>{{ desc }}</p>
      </div>
      <ul class="tech-grid">
        <li v-for="tech in appTechs.slice(0, VISIBLE)" :key="tech.name" class="tech-card">
          <span class="tech-logo"><img :src="tech.logo" alt="" width="40" height="40" loading="lazy" /></span>
          <h3>{{ tech.name }}</h3>
          <p>{{ tech.desc }}</p>
        </li>
      </ul>
      <details class="tech-more">
        <summary>{{ showAllLabel.replace('{n}', String(appTechs.length)) }}</summary>
        <ul class="tech-grid">
          <li v-for="tech in appTechs.slice(VISIBLE)" :key="tech.name" class="tech-card">
            <span class="tech-logo"><img :src="tech.logo" alt="" width="40" height="40" loading="lazy" /></span>
            <h3>{{ tech.name }}</h3>
            <p>{{ tech.desc }}</p>
          </li>
        </ul>
      </details>

      <h3 class="tech-infra-title">Infrastructure</h3>
      <ul class="tech-grid tech-grid-compact">
        <li v-for="tech in infraTechs" :key="tech.name" class="tech-card">
          <span class="tech-logo"><img :src="tech.logo" alt="" width="40" height="40" loading="lazy" /></span>
          <h3>{{ tech.name }}</h3>
          <p>{{ tech.desc }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.tech-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.tech-card {
  display: grid;
  grid-template-columns: 2.5rem 1fr;
  column-gap: 0.875rem;
  align-items: center;
  padding: 1rem 1.25rem;
  border: 1px solid var(--bb-line-soft);
  border-radius: var(--bb-radius-lg);
  background: var(--bb-surface-alpha);
  transition: border-color 0.3s;
}
.tech-card:hover {
  border-color: var(--bb-accent-border);
}
/* Logos monochromes (F4), y compris au survol : la couleur d'origine rendrait les
   logos blancs (Vercel) invisibles sur crème. Le filtre s'appliquant aussi au fond,
   la pastille du mode sombre (--bb-logo-chip) est portée par le conteneur, pas par l'img. */
.tech-logo {
  grid-row: span 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  box-sizing: border-box;
  padding: var(--bb-logo-pad, 0);
  border-radius: var(--bb-radius-md);
  background: var(--bb-logo-chip);
}
.tech-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: var(--bb-logo-filter);
}
h3 {
  margin: 0;
  font-family: var(--bb-font-display);
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--bb-text-1);
}
p {
  margin: 0.125rem 0 0;
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--bb-muted);
}
.tech-more {
  margin-top: 1rem;
}
.tech-more > summary {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin: 0 auto 1rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--bb-accent-border);
  border-radius: var(--bb-radius-md);
  color: var(--bb-accent);
  font-weight: 600;
  cursor: pointer;
  list-style-position: inside;
}
.tech-more > summary:hover {
  background: var(--bb-accent-soft);
}
.tech-more[open] > summary {
  margin-bottom: 1rem;
}
.tech-infra-title {
  margin: 3rem 0 1.25rem;
  font-size: 1.125rem;
  text-align: center;
  color: var(--bb-muted);
}
@media (max-width: 1024px) {
  .tech-grid { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 768px) {
  .tech-grid { grid-template-columns: repeat(2, 1fr); gap: 0.75rem; }
  .tech-card { grid-template-columns: 2rem 1fr; padding: 0.75rem; column-gap: 0.625rem; }
  .tech-logo { width: 2rem; height: 2rem; }
  .tech-card p { display: none; }
  .tech-logo { grid-row: auto; }
}
@media (max-width: 380px) {
  .tech-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .tech-card { transition: none; }
}
</style>
