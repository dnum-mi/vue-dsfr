import process from 'node:process'

import { defineConfig, devices } from '@playwright/test'

// Tests de bout en bout sur le build de demo-app.
// Le domaine Eulerian est factice : les tests servent eux-mêmes un faux script Eulerian,
// aucune donnée n’est envoyée.
const port = 4180

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    viewport: { width: 1280, height: 900 },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
  ],
  webServer: {
    // Dossier de sortie dédié, pour ne pas écraser le `dist/` de la bibliothèque
    command: `vite build -c vite.config.demo.ts --outDir e2e-dist --emptyOutDir && vite preview -c vite.config.demo.ts --outDir e2e-dist --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      VITE_DSFR_ANALYTICS_DOMAIN: 'ea.e2e.test',
    },
  },
})
