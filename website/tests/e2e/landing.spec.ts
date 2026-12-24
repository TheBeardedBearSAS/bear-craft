import { test, expect } from '@playwright/test'

test.describe('Landing page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./')
  })

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Bear Craft/)
  })

  test('has all 6 sections', async ({ page }) => {
    for (const id of ['features', 'tools', 'quickstart', 'install', 'technologies', 'agents']) {
      await expect(page.locator(`#${id}`)).toBeAttached()
    }
  })

  test('has nav and footer', async ({ page }) => {
    await expect(page.locator('nav')).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()
  })

  test('has main landmark', async ({ page }) => {
    await expect(page.locator('main')).toBeAttached()
  })

  test('stats grid has 6 values', async ({ page }) => {
    const stats = page.locator('.stats-grid > div')
    await expect(stats).toHaveCount(6)
  })

  test('stats grid uses dl element', async ({ page }) => {
    await expect(page.locator('dl.stats-grid')).toBeAttached()
  })

  test('language switcher has 5 options', async ({ page }) => {
    const select = page.locator('select[aria-label="Select language"]')
    await expect(select).toBeVisible()
    const options = select.locator('option')
    await expect(options).toHaveCount(5)
  })

  test('CTA links are present', async ({ page }) => {
    await expect(page.locator('a[href="#quickstart"]')).toBeVisible()
    await expect(page.locator('a[href*="getting-started/quickstart"]').first()).toBeVisible()
  })

  test('GitHub link has accessible name', async ({ page }) => {
    const ghLinks = page.locator('a[aria-label="GitHub repository"]')
    expect(await ghLinks.count()).toBeGreaterThanOrEqual(1)
  })

  test('no Tailwind CDN script', async ({ page }) => {
    const tailwindScript = await page.locator('script[src*="tailwindcss"]').count()
    expect(tailwindScript).toBe(0)
  })

  test('responsive CSS classes exist', async ({ page }) => {
    await expect(page.locator('.stats-grid')).toBeAttached()
    await expect(page.locator('.grid-3col').first()).toBeAttached()
    await expect(page.locator('.grid-2col').first()).toBeAttached()
    await expect(page.locator('.mobile-menu-btn')).toBeAttached()
  })
})

test.describe('Landing follows the theme toggle', () => {
  const bg = (page) => page.locator('.landing-page').evaluate((el) => getComputedStyle(el).backgroundColor)

  test('renders cream in light mode and warm brown in dark mode', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('vitepress-theme-appearance', 'light'))
    await page.goto('./')
    expect(await bg(page)).toBe('rgb(250, 248, 245)')
    await page.locator('.nav-links .theme-toggle').click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    expect(await bg(page)).toBe('rgb(26, 26, 26)')
    expect(await page.evaluate(() => localStorage.getItem('vitepress-theme-appearance'))).toBe('dark')
  })

  test('fake terminals stay dark in light mode', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('vitepress-theme-appearance', 'light'))
    await page.goto('./')
    const termBg = await page.locator('.cmd').first().evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(termBg).toBe('rgb(32, 29, 27)')
  })
})

test.describe('Landing interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./')
  })

  test('hero shows the install command with a copy button', async ({ page }) => {
    await expect(page.locator('.hero .cmd code')).toHaveText('npx @the-bearded-bear/bear-craft install . --tech=react')
    await expect(page.locator('.hero .cmd-copy')).toHaveText('Copy')
  })

  test('terminal demo can be paused and shows its final state (WCAG 2.2.2)', async ({ page }) => {
    const toggle = page.locator('.term-toggle')
    await expect(toggle).toHaveText(/Pause/)
    await toggle.click()
    await expect(toggle).toHaveText(/Play/)
    await expect(page.locator('.term-history .t-entry')).toHaveCount(3)
  })

  test('8 stacks are visible, the rest folds into a disclosure', async ({ page }) => {
    const more = page.locator('.tech-more')
    await expect(page.locator('#technologies .tech-grid').first().locator('> li')).toHaveCount(8)
    await expect(more.locator('summary')).toHaveText('Show all 17 stacks')
    await more.locator('summary').click()
    await expect(more.locator('li').first()).toBeVisible()
  })

  test('no third-party badge images', async ({ page }) => {
    expect(await page.locator('img[src*="shields.io"]').count()).toBe(0)
  })
})

test.describe('Landing under reduced motion', () => {
  test('terminal shows its final state without animating', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    await expect(page.locator('.term-history .t-entry')).toHaveCount(3)
    await expect(page.locator('.term-toggle')).toHaveText(/Play/)
  })
})
