<script setup>
import { onMounted, ref, onUnmounted } from 'vue'
import { withBase, useData } from 'vitepress'
import StatsGrid from './components/StatsGrid.vue'
import FeatureCard from './components/FeatureCard.vue'
import TechGrid from './components/TechGrid.vue'
import AgentShowcase from './components/AgentShowcase.vue'
import TerminalAnimation from './components/TerminalAnimation.vue'

const currentLang = ref('en')
const mobileMenuOpen = ref(false)
const availableLangs = ['en', 'fr', 'es', 'de', 'pt']
const langOptions = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'de', label: 'Deutsch' },
  { code: 'pt', label: 'Português' },
]

// Theme: same source of truth as the doc pages (VitePress isDark + vitepress-theme-appearance).
const { isDark } = useData()
function toggleTheme() {
  isDark.value = !isDark.value
}

const INSTALL_CMD = 'npx @the-bearded-bear/bear-craft install . --tech=react'
const copied = ref(false)
let copiedTimer = null
async function copyCmd() {
  try {
    await navigator.clipboard.writeText(INSTALL_CMD)
  } catch {
    return
  }
  copied.value = true
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => { copied.value = false }, 2000)
}
onUnmounted(() => clearTimeout(copiedTimer))

const translations = {
  en: {
    cmd_copy: "Copy",
    cmd_copied: "Copied",
    tech_show_all: "Show all {n} stacks",
    theme_toggle: "Toggle dark mode",
    term_play: "Play",
    term_pause: "Pause",
    nav_features: "Features",
    nav_tools: "Tools",
    nav_install: "Install",
    nav_tech: "Tech Stack",
    hero_badge: "v11.2.1 - Claude Code 2.1.353",
    hero_title_1: "Supercharge",
    hero_title_2: "with Expert Knowledge",
    hero_desc: "A comprehensive framework for AI-assisted development. Install standardized rules, agents, and commands for your projects across multiple technology stacks.",
    cta_get_started: "Get Started",
    cta_docs: "Documentation",
    feat_main_title: "What do you need to scale AI coding?",
    feat_main_desc: "Stop prompting from scratch. Equip Claude with context-aware tools.",
    feat_bmad_title: "BMAD v6 Framework",
    feat_bmad_desc: "Run a full sprint, from backlog to merge — 9 Agent-as-Code personas, 5 Quality Gates with thresholds, status-based routing, and batch processing.",
    feat_ralph_title: "Ralph Wiggum v2.0",
    feat_ralph_desc: "Let Claude loop until the task is truly done — adaptive circuit breaker, Claude Code hooks, auto-detection, real-time dashboard, and health monitoring.",
    feat_1_title: "Multi-Language Support",
    feat_1_desc: "Native support for English, French, Spanish, German, and Portuguese. Install rules in your team's preferred language.",
    feat_2_title: "Specialized Agents",
    feat_2_desc: "Deploy virtual reviewers, architects, and coaches. From api-designer to tdd-coach, get expert feedback instantly.",
    feat_skills_title: "55 Skills",
    feat_skills_desc: "Best practices in official Claude Code format. Architecture, testing, security patterns for all technologies.",
    feat_3_title: "Automated Workflows",
    feat_3_desc: "Use 82 slash commands to automate tedious tasks. Generate components, check architecture, and run pre-commit audits.",
    tools_title: "What developer experience tools does Bear Craft include?",
    tools_desc: "Enhance your terminal workflow with power tools designed for daily use.",
    tool_status_title: "Custom Status Line",
    tool_status_desc: "Rich status bar with profile, model, git branch, and context usage tracking.",
    tool_account_title: "Multi-Account Manager",
    tool_account_desc: "Switch easily between different Claude Code profiles and accounts with a single command.",
    tool_ralph_title: "Ralph Wiggum v2.0",
    tool_ralph_desc: "Adaptive circuit breaker, Claude Code hooks, auto-detection, dashboard, and health monitoring.",
    term_preview_label: "Terminal Preview",
    install_methods_title: "Flexible Installation Methods",
    install_method_1_title: "Makefile",
    install_method_1_desc: "Best for quick setup on single projects.",
    install_method_2_title: "YAML Config",
    install_method_2_desc: "Perfect for Monorepos and complex setups.",
    install_method_3_title: "Direct Script",
    install_method_3_desc: "Granular control without Make dependencies.",
    tech_title: "Which technologies does Bear Craft support?",
    tech_desc: "Tailored rulesets for your favorite stacks.",
    qs_title: "How do you get up and running in seconds?",
    qs_step1_title: "Clone the repository",
    qs_step1_desc: "Get the framework on your local machine.",
    qs_step2_title: "Install rules to your project",
    qs_step2_desc: "Use the Makefile to inject rules into specific project directories.",
    qs_lang_note: "Supports: en, fr, es, de, pt",
    qs_step3_title: "Use in Claude Code",
    qs_step3_desc: "Start using slash commands and agents immediately.",
    agents_title: "Who are the AI agents in Bear Craft?",
    agents_desc: "Specialized personas ready to assist you.",
    footer_copyright: "\u00a9 2026 Bear Craft \u00b7 MIT License",
    footer_built: "Open source by The Bearded Bear, for Claude Code.",
    cta_view_github: "View on GitHub",
    trust_stars_alt: "GitHub stars",
    trust_license_alt: "MIT License",
    trust_changelog: "Changelog",
  },
  fr: {
    cmd_copy: "Copier",
    cmd_copied: "Copi\u00e9",
    tech_show_all: "Voir les {n} stacks",
    theme_toggle: "Basculer le mode sombre",
    term_play: "Lecture",
    term_pause: "Pause",
    nav_features: "Fonctionnalit\u00e9s",
    nav_tools: "Outils",
    nav_install: "Installation",
    nav_tech: "Technologies",
    hero_badge: "v11.2.1 - Claude Code 2.1.353",
    hero_title_1: "Superchargez",
    hero_title_2: "d'une Expertise Technique",
    hero_desc: "Un framework complet pour le d\u00e9veloppement assist\u00e9 par IA. Installez des r\u00e8gles, agents et commandes standardis\u00e9s pour vos projets.",
    cta_get_started: "Commencer",
    cta_docs: "Documentation",
    feat_main_title: "De quoi avez-vous besoin pour passer \u00e0 l'\u00e9chelle avec l'IA\u00a0?",
    feat_main_desc: "Arr\u00eatez de prompter de z\u00e9ro. \u00c9quipez Claude d'outils conscients du contexte.",
    feat_bmad_title: "Framework BMAD v6",
    feat_bmad_desc: "Menez un sprint complet, du backlog au merge — 9 personas Agent-as-Code, 5 Quality Gates avec seuils, routage par statut et traitement par lot.",
    feat_ralph_title: "Ralph Wiggum v2.0",
    feat_ralph_desc: "Laissez Claude boucler jusqu'\u00e0 ce que la t\u00e2che soit vraiment termin\u00e9e — circuit breaker adaptatif, hooks Claude Code, auto-d\u00e9tection, dashboard temps r\u00e9el et monitoring.",
    feat_1_title: "Support Multi-Langues",
    feat_1_desc: "Support natif pour l'anglais, le fran\u00e7ais, l'espagnol, l'allemand et le portugais.",
    feat_2_title: "Agents Sp\u00e9cialis\u00e9s",
    feat_2_desc: "D\u00e9ployez des r\u00e9viseurs, architectes et coachs virtuels.",
    feat_skills_title: "55 Skills",
    feat_skills_desc: "Bonnes pratiques au format officiel Claude Code.",
    feat_3_title: "Flux Automatis\u00e9s",
    feat_3_desc: "Utilisez 82 commandes pour automatiser les t\u00e2ches fastidieuses.",
    tools_title: "Quels outils d'exp\u00e9rience d\u00e9veloppeur Bear Craft propose-t-il ?",
    tools_desc: "Am\u00e9liorez votre flux de travail terminal avec des outils puissants.",
    tool_status_title: "Barre d'\u00c9tat Personnalis\u00e9e",
    tool_status_desc: "Barre d'\u00e9tat riche avec profil, mod\u00e8le, git et suivi du contexte.",
    tool_account_title: "Gestionnaire Multi-Comptes",
    tool_account_desc: "Basculez facilement entre diff\u00e9rents profils et comptes Claude Code.",
    tool_ralph_title: "Ralph Wiggum v2.0",
    tool_ralph_desc: "Circuit breaker adaptatif, hooks Claude Code, auto-d\u00e9tection, dashboard et monitoring.",
    term_preview_label: "Aper\u00e7u du Terminal",
    install_methods_title: "M\u00e9thodes d'Installation Flexibles",
    install_method_1_title: "Makefile",
    install_method_1_desc: "Id\u00e9al pour configurer rapidement des projets uniques.",
    install_method_2_title: "Config YAML",
    install_method_2_desc: "Parfait pour les Monorepos et configurations complexes.",
    install_method_3_title: "Script Direct",
    install_method_3_desc: "Contr\u00f4le granulaire sans d\u00e9pendance \u00e0 Make.",
    tech_title: "Quelles technologies Bear Craft prend-il en charge ?",
    tech_desc: "Des jeux de r\u00e8gles sur mesure pour vos stacks pr\u00e9f\u00e9r\u00e9es.",
    qs_title: "Comment \u00eatre op\u00e9rationnel en quelques secondes ?",
    qs_step1_title: "Cloner le d\u00e9p\u00f4t",
    qs_step1_desc: "R\u00e9cup\u00e9rez le framework sur votre machine locale.",
    qs_step2_title: "Installer les r\u00e8gles",
    qs_step2_desc: "Utilisez le Makefile pour injecter les r\u00e8gles dans vos projets.",
    qs_lang_note: "Supporte: en, fr, es, de, pt",
    qs_step3_title: "Utiliser dans Claude Code",
    qs_step3_desc: "Commencez imm\u00e9diatement \u00e0 utiliser les commandes slash et les agents.",
    agents_title: "Quels sont les agents IA de Bear Craft ?",
    agents_desc: "Des personas sp\u00e9cialis\u00e9s pr\u00eats \u00e0 vous aider.",
    footer_copyright: "\u00a9 2026 Bear Craft \u00b7 Licence MIT",
    footer_built: "Open source par The Bearded Bear, pour Claude Code.",
    cta_view_github: "Voir sur GitHub",
    trust_stars_alt: "\u00c9toiles GitHub",
    trust_license_alt: "Licence MIT",
    trust_changelog: "Journal des modifications",
  },
  es: {
    cmd_copy: "Copiar",
    cmd_copied: "Copiado",
    tech_show_all: "Ver los {n} stacks",
    theme_toggle: "Cambiar modo oscuro",
    term_play: "Reproducir",
    term_pause: "Pausa",
    nav_features: "Caracter\u00edsticas", nav_tools: "Herramientas", nav_install: "Instalaci\u00f3n", nav_tech: "Tecnolog\u00edas",
    hero_badge: "v11.2.1 - Claude Code 2.1.353", hero_title_1: "Potencia", hero_title_2: "con Conocimiento Experto",
    hero_desc: "Un marco integral para el desarrollo asistido por IA.", cta_get_started: "Empezar", cta_docs: "Documentaci\u00f3n",
    feat_main_title: "¿Qué necesitas para escalar con IA?", feat_main_desc: "Equipa a Claude con herramientas conscientes del contexto.",
    feat_bmad_title: "Framework BMAD v6", feat_bmad_desc: "Ejecuta un sprint completo, del backlog al merge — 9 agentes Agent-as-Code, 5 Quality Gates.",
    feat_ralph_title: "Ralph Wiggum v2.0", feat_ralph_desc: "Deja que Claude itere hasta que la tarea est\u00e9 realmente terminada — circuit breaker adaptativo, hooks Claude Code.",
    feat_1_title: "Soporte Multi-Idioma", feat_1_desc: "Soporte nativo para 5 idiomas.",
    feat_2_title: "Agentes Especializados", feat_2_desc: "Despliega revisores, arquitectos y entrenadores virtuales.",
    feat_skills_title: "55 Skills", feat_skills_desc: "Mejores pr\u00e1cticas en formato oficial de Claude Code.",
    feat_3_title: "Flujos Automatizados", feat_3_desc: "Usa 82 comandos para automatizar tareas.",
    tools_title: "¿Qué herramientas de experiencia de desarrollador incluye Bear Craft?", tools_desc: "Mejora tu flujo de trabajo en la terminal.",
    tool_status_title: "L\u00ednea de Estado", tool_status_desc: "Barra de estado rica con perfil, modelo y git.",
    tool_account_title: "Gestor Multi-Cuenta", tool_account_desc: "Cambia f\u00e1cilmente entre perfiles.",
    tool_ralph_title: "Ralph Wiggum v2.0", tool_ralph_desc: "Circuit breaker adaptativo.",
    term_preview_label: "Vista Previa de Terminal",
    install_methods_title: "M\u00e9todos de Instalaci\u00f3n Flexibles",
    install_method_1_title: "Makefile", install_method_1_desc: "R\u00e1pida configuraci\u00f3n.",
    install_method_2_title: "Config YAML", install_method_2_desc: "Para Monorepos.",
    install_method_3_title: "Script Directo", install_method_3_desc: "Control granular.",
    tech_title: "\u00bfQu\u00e9 tecnolog\u00edas admite Bear Craft?", tech_desc: "Reglas adaptadas para tus stacks favoritos.",
    qs_title: "¿Cómo puedes estar listo en segundos?", qs_step1_title: "Clonar el repositorio", qs_step1_desc: "Obt\u00e9n el framework.",
    qs_step2_title: "Instalar reglas", qs_step2_desc: "Usa el Makefile para inyectar reglas.",
    qs_lang_note: "Soporta: en, fr, es, de, pt",
    qs_step3_title: "Usar en Claude Code", qs_step3_desc: "Comienza a usar comandos slash.",
    agents_title: "¿Quiénes son los agentes de IA de Bear Craft?", agents_desc: "Personas especializadas.",
    footer_copyright: "\u00a9 2026 Bear Craft \u00b7 Licencia MIT", footer_built: "C\u00f3digo abierto por The Bearded Bear, para Claude Code.",
    cta_view_github: "Ver en GitHub", trust_stars_alt: "Estrellas de GitHub", trust_license_alt: "Licencia MIT", trust_changelog: "Registro de cambios",
  },
  de: {
    cmd_copy: "Kopieren",
    cmd_copied: "Kopiert",
    tech_show_all: "Alle {n} Stacks anzeigen",
    theme_toggle: "Dunkelmodus umschalten",
    term_play: "Abspielen",
    term_pause: "Pause",
    nav_features: "Funktionen", nav_tools: "Werkzeuge", nav_install: "Installation", nav_tech: "Technologien",
    hero_badge: "v11.2.1 - Claude Code 2.1.353", hero_title_1: "Laden Sie", hero_title_2: "mit Expertenwissen auf",
    hero_desc: "Ein umfassendes Framework f\u00fcr KI-gest\u00fctzte Entwicklung.", cta_get_started: "Loslegen", cta_docs: "Dokumentation",
    feat_main_title: "Was brauchen Sie, um KI-gest\u00fctzte Entwicklung zu skalieren?", feat_main_desc: "Statten Sie Claude mit kontextbezogenen Tools aus.",
    feat_bmad_title: "BMAD v6 Framework", feat_bmad_desc: "Ein kompletter Sprint, vom Backlog bis zum Merge — 9 Agent-as-Code Personas, 5 Quality Gates.",
    feat_ralph_title: "Ralph Wiggum v2.0", feat_ralph_desc: "Lassen Sie Claude iterieren, bis die Aufgabe wirklich erledigt ist — adaptiver Circuit Breaker, Claude Code Hooks.",
    feat_1_title: "Mehrsprachige Unterst\u00fctzung", feat_1_desc: "Native Unterst\u00fctzung f\u00fcr 5 Sprachen.",
    feat_2_title: "Spezialisierte Agenten", feat_2_desc: "Virtuelle Reviewer, Architekten und Coaches.",
    feat_skills_title: "55 Skills", feat_skills_desc: "Best Practices im offiziellen Claude Code Format.",
    feat_3_title: "Automatisierte Abl\u00e4ufe", feat_3_desc: "82 Befehle f\u00fcr Automatisierung.",
    tools_title: "Welche Entwickler-Tools bietet Bear Craft?", tools_desc: "Leistungsstarke Terminal-Tools.",
    tool_status_title: "Statuszeile", tool_status_desc: "Reichhaltige Statusleiste.",
    tool_account_title: "Multi-Account Manager", tool_account_desc: "Einfacher Profilwechsel.",
    tool_ralph_title: "Ralph Wiggum v2.0", tool_ralph_desc: "Adaptiver Circuit Breaker.",
    term_preview_label: "Terminal Vorschau",
    install_methods_title: "Flexible Installationsmethoden",
    install_method_1_title: "Makefile", install_method_1_desc: "Schnelle Einrichtung.",
    install_method_2_title: "YAML Konfig", install_method_2_desc: "F\u00fcr Monorepos.",
    install_method_3_title: "Direktes Skript", install_method_3_desc: "Granulare Kontrolle.",
    tech_title: "Welche Technologien unterst\u00fctzt Bear Craft?", tech_desc: "Ma\u00dfgeschneiderte Regels\u00e4tze.",
    qs_title: "Wie sind Sie in Sekunden einsatzbereit?", qs_step1_title: "Repository klonen", qs_step1_desc: "Framework herunterladen.",
    qs_step2_title: "Regeln installieren", qs_step2_desc: "Makefile verwenden.",
    qs_lang_note: "Unterst\u00fctzt: en, fr, es, de, pt",
    qs_step3_title: "In Claude Code verwenden", qs_step3_desc: "Slash-Befehle und Agenten nutzen.",
    agents_title: "Wer sind die KI-Agenten von Bear Craft?", agents_desc: "Spezialisierte Personas.",
    footer_copyright: "\u00a9 2026 Bear Craft \u00b7 MIT-Lizenz", footer_built: "Open Source von The Bearded Bear, f\u00fcr Claude Code.",
    cta_view_github: "Auf GitHub ansehen", trust_stars_alt: "GitHub Sterne", trust_license_alt: "MIT-Lizenz", trust_changelog: "\u00c4nderungsprotokoll",
  },
  pt: {
    cmd_copy: "Copiar",
    cmd_copied: "Copiado",
    tech_show_all: "Ver os {n} stacks",
    theme_toggle: "Alternar modo escuro",
    term_play: "Reproduzir",
    term_pause: "Pausar",
    nav_features: "Funcionalidades", nav_tools: "Ferramentas", nav_install: "Instala\u00e7\u00e3o", nav_tech: "Tecnologias",
    hero_badge: "v11.2.1 - Claude Code 2.1.353", hero_title_1: "Turbine o", hero_title_2: "com Conhecimento Especializado",
    hero_desc: "Um framework abrangente para desenvolvimento assistido por IA.", cta_get_started: "Come\u00e7ar", cta_docs: "Documenta\u00e7\u00e3o",
    feat_main_title: "O que você precisa para escalar com IA?", feat_main_desc: "Equipe o Claude com ferramentas conscientes do contexto.",
    feat_bmad_title: "Framework BMAD v6", feat_bmad_desc: "Execute um sprint completo, do backlog ao merge — 9 agentes Agent-as-Code, 5 Quality Gates.",
    feat_ralph_title: "Ralph Wiggum v2.0", feat_ralph_desc: "Deixe o Claude iterar at\u00e9 a tarefa estar realmente conclu\u00edda — circuit breaker adaptativo, hooks Claude Code.",
    feat_1_title: "Suporte Multi-Idioma", feat_1_desc: "Suporte nativo para 5 idiomas.",
    feat_2_title: "Agentes Especializados", feat_2_desc: "Implante revisores, arquitetos e treinadores virtuais.",
    feat_skills_title: "55 Skills", feat_skills_desc: "Melhores pr\u00e1ticas no formato oficial do Claude Code.",
    feat_3_title: "Fluxos Automatizados", feat_3_desc: "Use 82 comandos para automatizar tarefas.",
    tools_title: "Quais ferramentas de experiência do desenvolvedor o Bear Craft inclui?", tools_desc: "Melhore seu fluxo de trabalho no terminal.",
    tool_status_title: "Linha de Status", tool_status_desc: "Barra de status rica.",
    tool_account_title: "Gerenciador Multi-Conta", tool_account_desc: "Alterne entre perfis.",
    tool_ralph_title: "Ralph Wiggum v2.0", tool_ralph_desc: "Circuit breaker adaptativo.",
    term_preview_label: "Visualiza\u00e7\u00e3o do Terminal",
    install_methods_title: "M\u00e9todos de Instala\u00e7\u00e3o Flex\u00edveis",
    install_method_1_title: "Makefile", install_method_1_desc: "Configura\u00e7\u00e3o r\u00e1pida.",
    install_method_2_title: "Config YAML", install_method_2_desc: "Para Monorepos.",
    install_method_3_title: "Script Direto", install_method_3_desc: "Controle granular.",
    tech_title: "Quais tecnologias o Bear Craft suporta?", tech_desc: "Regras personalizadas para suas stacks.",
    qs_title: "Como ficar funcionando em segundos?", qs_step1_title: "Clonar o reposit\u00f3rio", qs_step1_desc: "Obtenha o framework.",
    qs_step2_title: "Instalar regras", qs_step2_desc: "Use o Makefile para injetar regras.",
    qs_lang_note: "Suporta: en, fr, es, de, pt",
    qs_step3_title: "Usar no Claude Code", qs_step3_desc: "Comece a usar comandos slash.",
    agents_title: "Quem s\u00e3o os agentes de IA do Bear Craft?", agents_desc: "Personas especializadas.",
    footer_copyright: "\u00a9 2026 Bear Craft \u00b7 Licen\u00e7a MIT", footer_built: "C\u00f3digo aberto por The Bearded Bear, para Claude Code.",
    cta_view_github: "Ver no GitHub", trust_stars_alt: "Estrelas do GitHub", trust_license_alt: "Licen\u00e7a MIT", trust_changelog: "Registro de altera\u00e7\u00f5es",
  },
}

function t(key) {
  return translations[currentLang.value]?.[key] || translations.en[key] || key
}

const langToLocale = {
  en: 'en-US',
  fr: 'fr-FR',
  es: 'es-ES',
  de: 'de-DE',
  pt: 'pt-PT',
}

function changeLanguage(lang) {
  currentLang.value = lang
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('bear_craft_lang', lang)
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = langToLocale[lang] || lang
  }
}

onMounted(() => {
  const saved = localStorage.getItem('bear_craft_lang')
  const browser = navigator.language.split('-')[0]
  if (saved && availableLangs.includes(saved)) {
    currentLang.value = saved
  } else if (availableLangs.includes(browser)) {
    currentLang.value = browser
  }

})
</script>

<template>
  <a href="#main" class="skip-link">Skip to main content</a>
  <div class="landing-page">
    <!-- Navigation -->
    <nav class="nav">
      <div class="bb-container nav-inner">
        <a :href="withBase('/')" class="brand">
          <img :src="withBase('/logo-bear.webp')" alt="" width="32" height="32" />
          <span>Bear Craft</span>
        </a>
        <div class="nav-links">
          <a href="#features">{{ t('nav_features') }}</a>
          <a href="#tools">{{ t('nav_tools') }}</a>
          <a href="#install">{{ t('nav_install') }}</a>
          <a href="#technologies">{{ t('nav_tech') }}</a>
          <a :href="withBase('/' + currentLang + '/getting-started/quickstart')">{{ t('cta_docs') }}</a>
          <select :value="currentLang" @change="changeLanguage($event.target.value)" aria-label="Select language" class="lang-select">
            <option v-for="l in langOptions" :key="l.code" :value="l.code">{{ l.label }}</option>
          </select>
          <button type="button" class="icon-btn theme-toggle" :aria-label="t('theme_toggle')" @click="toggleTheme">
            <svg class="icon-sun" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            <svg class="icon-moon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
          </button>
          <a href="https://github.com/TheBeardedBearSAS/bear-craft" target="_blank" rel="noopener" aria-label="GitHub repository" class="btn btn-ghost btn-sm">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
            GitHub
          </a>
        </div>
        <div class="nav-mobile-actions">
          <button type="button" class="icon-btn theme-toggle" :aria-label="t('theme_toggle')" @click="toggleTheme">
            <svg class="icon-sun" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            <svg class="icon-moon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
          </button>
          <button type="button" class="icon-btn mobile-menu-btn" @click="mobileMenuOpen = !mobileMenuOpen" aria-label="Menu" :aria-expanded="mobileMenuOpen">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
          </button>
        </div>
      </div>
    </nav>
    <!-- Mobile menu -->
    <div v-if="mobileMenuOpen" class="mobile-menu">
      <a href="#features" @click="mobileMenuOpen = false">{{ t('nav_features') }}</a>
      <a href="#tools" @click="mobileMenuOpen = false">{{ t('nav_tools') }}</a>
      <a href="#install" @click="mobileMenuOpen = false">{{ t('nav_install') }}</a>
      <a href="#technologies" @click="mobileMenuOpen = false">{{ t('nav_tech') }}</a>
      <a :href="withBase('/' + currentLang + '/getting-started/quickstart')" @click="mobileMenuOpen = false">{{ t('cta_docs') }}</a>
      <select :value="currentLang" @change="changeLanguage($event.target.value)" aria-label="Select language" class="lang-select">
        <option v-for="l in langOptions" :key="l.code" :value="l.code">{{ l.label }}</option>
      </select>
      <a href="https://github.com/TheBeardedBearSAS/bear-craft" target="_blank" rel="noopener">GitHub</a>
    </div>

    <main id="main">
      <!-- Hero -->
      <header class="hero">
        <div class="hero-glow hero-glow-1" aria-hidden="true"></div>
        <div class="hero-glow hero-glow-2" aria-hidden="true"></div>
        <div class="bb-container hero-inner">
          <a :href="withBase('/en/changelog')" class="pill">
            <span class="pill-dot" aria-hidden="true"></span>
            {{ t('hero_badge') }}
          </a>
          <h1>
            {{ t('hero_title_1') }} <span class="accent-word">Claude Code</span><br>
            {{ t('hero_title_2') }}
          </h1>
          <p class="hero-desc">{{ t('hero_desc') }}</p>

          <div class="cmd bb-dark-scope">
            <span class="cmd-prompt" aria-hidden="true">$</span>
            <code>{{ INSTALL_CMD }}</code>
            <button type="button" class="cmd-copy" @click="copyCmd">
              {{ copied ? t('cmd_copied') : t('cmd_copy') }}
            </button>
          </div>
          <p class="sr-only" aria-live="polite">{{ copied ? t('cmd_copied') : '' }}</p>

          <div class="hero-ctas">
            <a href="#quickstart" class="btn btn-primary btn-lg">
              {{ t('cta_get_started') }}
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </a>
            <a href="https://github.com/TheBeardedBearSAS/bear-craft" target="_blank" rel="noopener" class="btn btn-ghost btn-lg">
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
              {{ t('cta_view_github') }}
            </a>
          </div>

          <StatsGrid />
        </div>
      </header>

      <!-- Features -->
      <section id="features" class="bb-section bb-section-alt">
        <div class="bb-container">
          <div class="bb-section-head">
            <h2>{{ t('feat_main_title') }}</h2>
            <p>{{ t('feat_main_desc') }}</p>
          </div>
          <div class="grid-3col">
            <FeatureCard icon="git-branch" color="accent" :title="t('feat_bmad_title')" :desc="t('feat_bmad_desc')" />
            <FeatureCard icon="repeat" color="clay" :title="t('feat_ralph_title')" :desc="t('feat_ralph_desc')" />
            <FeatureCard icon="globe" color="sand" :title="t('feat_1_title')" :desc="t('feat_1_desc')" />
            <FeatureCard icon="bot" color="accent" :title="t('feat_2_title')" :desc="t('feat_2_desc')" />
            <FeatureCard icon="sparkles" color="success" :title="t('feat_skills_title')" :desc="t('feat_skills_desc')" />
            <FeatureCard icon="zap" color="clay" :title="t('feat_3_title')" :desc="t('feat_3_desc')" />
          </div>
        </div>
      </section>

      <!-- Developer Tools -->
      <section id="tools" class="bb-section bb-section-ruled">
        <div class="bb-container grid-2col">
          <div>
            <h2 class="section-title">{{ t('tools_title') }}</h2>
            <p class="section-lead">{{ t('tools_desc') }}</p>
            <ul class="tool-list">
              <li>
                <span class="tool-icon" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg></span>
                <div>
                  <h3>{{ t('tool_status_title') }}</h3>
                  <p>{{ t('tool_status_desc') }}</p>
                </div>
              </li>
              <li>
                <span class="tool-icon" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></span>
                <div>
                  <h3>{{ t('tool_account_title') }}</h3>
                  <p>{{ t('tool_account_desc') }}</p>
                </div>
              </li>
              <li>
                <span class="tool-icon" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg></span>
                <div>
                  <h3>{{ t('tool_ralph_title') }}</h3>
                  <p>{{ t('tool_ralph_desc') }}</p>
                </div>
              </li>
            </ul>
          </div>
          <TerminalAnimation :lang="currentLang" :t="t" />
        </div>
      </section>

      <!-- Quick Start -->
      <section id="quickstart" class="bb-section bb-section-alt">
        <div class="bb-container grid-2col">
          <div>
            <h2 class="section-title">{{ t('qs_title') }}</h2>
            <ol class="steps">
              <li v-for="(step, i) in [
                { title: t('qs_step1_title'), desc: t('qs_step1_desc') },
                { title: t('qs_step2_title'), desc: t('qs_step2_desc') },
                { title: t('qs_step3_title'), desc: t('qs_step3_desc') },
              ]" :key="i">
                <span class="step-num" aria-hidden="true">{{ i + 1 }}</span>
                <div>
                  <h3>{{ step.title }}</h3>
                  <p>{{ step.desc }}</p>
                  <span v-if="i === 1" class="chip">
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                    {{ t('qs_lang_note') }}
                  </span>
                </div>
              </li>
            </ol>
          </div>
          <div class="window bb-dark-scope">
            <div class="window-bar" aria-hidden="true"><span></span><span></span><span></span></div>
            <div class="window-body">
              <div class="w-line"><span class="w-prompt">$</span> <span class="w-strong">npx @the-bearded-bear/bear-craft install . --tech=react --lang=fr</span></div>
              <div class="w-ok">Installing React rules (French)... Done</div>
              <div class="w-muted w-gap">Installing Templates... Done</div>
              <div class="w-line"><span class="w-prompt">$</span> <span class="w-strong">npx @the-bearded-bear/bear-craft install-tools</span></div>
              <div class="w-ok w-gap">Installing StatusLine... Done</div>
              <div class="w-chat">
                <span class="w-user">User:</span> <span class="w-strong">/bear-react:generate-component Button</span><br>
                <span class="w-claude">Claude:</span> <span class="w-muted">I'll generate a Button component using your project's React standards...</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Installation -->
      <section id="install" class="bb-section bb-section-ruled">
        <div class="bb-container install">
          <h2 class="section-title">{{ t('install_methods_title') }}</h2>
          <dl class="methods">
            <div v-for="method in [
              { title: t('install_method_1_title'), desc: t('install_method_1_desc'), cmd: 'make install-symfony TARGET=~/proj' },
              { title: t('install_method_2_title'), desc: t('install_method_2_desc'), cmd: 'make config-install PROJECT=mono' },
              { title: t('install_method_3_title'), desc: t('install_method_3_desc'), cmd: './scripts/install-rules.sh ...' },
            ]" :key="method.title" class="method">
              <dt>{{ method.title }}</dt>
              <dd>
                <span>{{ method.desc }}</span>
                <code>{{ method.cmd }}</code>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <TechGrid :title="t('tech_title')" :desc="t('tech_desc')" :show-all-label="t('tech_show_all')" />

      <AgentShowcase :title="t('agents_title')" :desc="t('agents_desc')" />

    </main>

    <footer class="footer">
      <div class="bb-container">
        <div class="footer-top">
          <a :href="withBase('/')" class="brand">
            <img :src="withBase('/logo-bear.webp')" alt="" width="24" height="24" />
            <span>Bear Craft</span>
          </a>
          <ul class="footer-links">
            <li><a :href="withBase('/' + currentLang + '/getting-started/quickstart')">{{ t('cta_docs') }}</a></li>
            <li><a href="https://github.com/TheBeardedBearSAS/bear-craft" target="_blank" rel="noopener">GitHub</a></li>
            <li><a :href="withBase('/en/changelog')">{{ t('trust_changelog') }}</a></li>
            <li><a href="https://github.com/TheBeardedBearSAS/bear-craft/blob/main/LICENSE" target="_blank" rel="noopener">{{ t('trust_license_alt') }}</a></li>
          </ul>
        </div>
        <div class="footer-row">
          <p>{{ t('footer_copyright') }}</p>
          <p>{{ t('footer_built') }}</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.landing-page :deep(.VPNav),
.landing-page :deep(.VPSidebar),
.landing-page :deep(.VPFooter) {
  display: none !important;
}
</style>
