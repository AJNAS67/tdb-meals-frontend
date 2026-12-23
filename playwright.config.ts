import { defineConfig } from '@playwright/test'

const url = 'http://localhost:4173'
// Kept apart from dist, because this build has random failures switched off.
const outDir = 'node_modules/.cache/e2e-build'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // More browsers at once are slower, because they compete for the processor.
  workers: 3,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  // Uses the installed Google Chrome, so there is no browser to download.
  use: {
    baseURL: url,
    channel: 'chrome',
    locale: 'en-IN',
    trace: 'retain-on-failure',
    // Everything is on screen at once, so the contrast checks also see the rows further down.
    // motion.spec.ts turns the animations on again.
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 360, height: 740 } } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `npx vite build --outDir ${outDir} && npx vite preview --outDir ${outDir} --port 4173 --strictPort`,
    env: { VITE_MOCK_FAILURE_RATE: '0' },
    url,
  },
})
