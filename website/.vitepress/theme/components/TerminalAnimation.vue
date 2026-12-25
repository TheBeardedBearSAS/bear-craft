<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  lang: string
  t: (key: string) => string
}>()

const accountBadge = ref('acc: personal')
const accountClass = ref('accent')
const ctxBadge = ref('ctx: 12%')
const ctxClass = ref('success')
const historyHtml = ref('')
const typingText = ref('')
const showCursor = ref(true)
// WCAG 2.2.2 (Pause, Stop, Hide): the demo loops forever, so it must be pausable.
const paused = ref(false)

let animationTimer: ReturnType<typeof setTimeout> | null = null
let cursorTimer: ReturnType<typeof setInterval> | null = null

const sequence = [
  {
    text: 'account list',
    output: 'Available accounts:<br>* <span class="t-strong">personal</span> (active)<br>&nbsp; <span class="t-muted">work-profile</span>',
    action: () => {},
  },
  {
    text: 'account switch work-profile',
    output: '<span class="t-success">\u2713</span> Switched to account: <span class="t-strong t-bold">work-profile</span>',
    action: () => {
      accountBadge.value = 'acc: work'
      accountClass.value = 'clay'
    },
  },
  {
    text: '/bear-common:audit',
    output: '<span class="t-sand">\u2139</span> Running pre-flight checks...<br><span class="t-success">\u2713</span> Context usage within limits',
    action: () => {
      ctxBadge.value = 'ctx: 15%'
      ctxClass.value = 'warning'
    },
  },
]

const lineHtml = (step: (typeof sequence)[number]) =>
  `<div class="t-entry"><div class="t-cmd"><span class="t-success">\u279c</span><span class="t-strong">claude</span><span class="t-strong">${step.text}</span></div><div class="t-out">${step.output}</div></div>`

function reset() {
  accountBadge.value = 'acc: personal'
  accountClass.value = 'accent'
  ctxBadge.value = 'ctx: 12%'
  ctxClass.value = 'success'
  historyHtml.value = ''
  typingText.value = ''
}

function stopTimers() {
  if (animationTimer) clearTimeout(animationTimer)
  if (cursorTimer) clearInterval(cursorTimer)
  animationTimer = null
  cursorTimer = null
}

// Static, complete end state: shown on pause and under prefers-reduced-motion.
function renderFinal() {
  reset()
  for (const step of sequence) {
    historyHtml.value += lineHtml(step)
    step.action()
  }
  showCursor.value = true
}

function runSequence() {
  let stepIdx = 0
  let charIdx = 0
  let currentText = ''

  function typeNext() {
    if (stepIdx === 0 && charIdx === 0) reset()

    const step = sequence[stepIdx]
    if (charIdx < step.text.length) {
      currentText += step.text.charAt(charIdx)
      typingText.value = currentText
      charIdx++
      animationTimer = setTimeout(typeNext, 30 + Math.random() * 40)
      return
    }
    animationTimer = setTimeout(() => {
      historyHtml.value += lineHtml(step)
      step.action()
      currentText = ''
      typingText.value = ''
      charIdx = 0
      stepIdx++
      if (stepIdx >= sequence.length) {
        animationTimer = setTimeout(() => {
          stepIdx = 0
          runSequence()
        }, 4000)
      } else {
        animationTimer = setTimeout(typeNext, 1000)
      }
    }, 400)
  }

  animationTimer = setTimeout(typeNext, 1000)
}

function play() {
  paused.value = false
  runSequence()
  cursorTimer = setInterval(() => {
    showCursor.value = !showCursor.value
  }, 530)
}

function togglePause() {
  if (paused.value) return play()
  stopTimers()
  paused.value = true
  renderFinal()
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

onMounted(() => {
  if (reducedMotion()) {
    paused.value = true
    renderFinal()
    return
  }
  play()
})

onUnmounted(stopTimers)
</script>

<template>
  <div class="term-card">
    <div class="term-head">
      <span>{{ t('term_preview_label') }}</span>
      <button type="button" class="term-toggle" :aria-pressed="paused" @click="togglePause">
        <svg v-if="paused" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>
        <svg v-else aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
        {{ paused ? t('term_play') : t('term_pause') }}
      </button>
    </div>
    <div class="term bb-dark-scope">
      <div class="term-status">
        <span class="term-brand">
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          bear-craft
        </span>
        <span class="term-badge">git:main</span>
        <span class="term-badge" :class="'is-' + ctxClass">{{ ctxBadge }}</span>
        <span class="term-badge" :class="'is-' + accountClass">{{ accountBadge }}</span>
      </div>
      <div class="term-body">
        <div class="term-history" v-html="historyHtml"></div>
        <div class="term-line">
          <span class="t-success">&raquo;</span>
          <span class="t-strong">claude</span>
          <span class="t-strong">{{ typingText }}</span>
          <span class="term-cursor" :class="{ 'is-hidden': !showCursor }"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.term-card {
  background: var(--bb-surface-alpha);
  border: 1px solid var(--bb-line);
  padding: 1.5rem;
  border-radius: var(--bb-radius-lg);
}
.term-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.5rem;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  color: var(--bb-muted);
}
.term-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2rem;
  padding: 0.25rem 0.625rem;
  border: 1px solid var(--bb-line);
  border-radius: var(--bb-radius-md);
  background: transparent;
  color: var(--bb-text-2);
  font: inherit;
  cursor: pointer;
}
.term-toggle:hover {
  border-color: var(--bb-accent-border);
  color: var(--bb-accent);
}
.term {
  display: flex;
  flex-direction: column;
  min-height: 220px;
  padding: 1.25rem;
  border-radius: var(--bb-radius-md);
  background: var(--bb-bg);
  color: var(--bb-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  line-height: 1.6;
  overflow: hidden;
}
.term-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--bb-line);
}
.term-brand {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--bb-accent);
  font-weight: 700;
}
.term-badge {
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--bb-line);
  border-radius: 0.25rem;
  background: rgba(250, 248, 245, 0.08);
  color: var(--bb-text-2);
  font-size: 0.8125rem;
  transition: background-color 0.3s, color 0.3s, border-color 0.3s;
}
.term-badge.is-accent { background: rgba(212, 165, 116, 0.15); color: #e0b68a; border-color: rgba(212, 165, 116, 0.3); }
.term-badge.is-clay { background: rgba(201, 138, 90, 0.18); color: #e0a070; border-color: rgba(201, 138, 90, 0.35); }
.term-badge.is-success { background: rgba(72, 187, 120, 0.15); color: #6fd39a; border-color: rgba(72, 187, 120, 0.3); }
.term-badge.is-warning { background: rgba(217, 119, 6, 0.18); color: #f0a54a; border-color: rgba(217, 119, 6, 0.35); }
.term-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}
.term-history {
  margin-bottom: 0.5rem;
  color: var(--bb-muted);
}
.term-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.term-cursor {
  display: inline-block;
  width: 8px;
  height: 15px;
  margin-left: -0.25rem;
  background: var(--bb-accent);
}
.term-cursor.is-hidden {
  opacity: 0;
}
/* Classes used by the v-html history (scoped styles do not reach v-html content). */
.term-history :deep(.t-entry) { margin-bottom: 0.5rem; }
.term-history :deep(.t-cmd) { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; }
.term-history :deep(.t-out) { color: var(--bb-muted); font-size: 0.8125rem; }
.term :deep(.t-strong) { color: var(--bb-text-1); }
.term :deep(.t-bold) { font-weight: 700; }
.term :deep(.t-muted) { color: var(--bb-muted); }
.term :deep(.t-success) { color: var(--bb-success); }
.term :deep(.t-sand) { color: var(--bb-accent-hover); }
</style>
