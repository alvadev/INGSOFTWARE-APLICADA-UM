import { defineConfig, devices } from '@playwright/test';

/**
 * Configuración de Playwright (test E2E del trabajo final).
 *
 * - Los tests están en src/test/javascript/playwright/.
 * - La app JHipster tiene que estar corriendo en http://localhost:8080
 *   (con ./mvnw o con docker compose up). Se puede cambiar con la variable BASE_URL.
 * - testIdAttribute: 'data-cy' hace que page.getByTestId('name') busque
 *   el atributo data-cy="name", que JHipster ya pone en los botones y campos.
 *   Así usamos los mismos atributos de prueba que en Cypress, y no ids ni clases CSS.
 */
export default defineConfig({
  testDir: './src/test/javascript/playwright',
  outputDir: './target/playwright/resultados',
  timeout: 60_000,
  reporter: [['list'], ['html', { outputFolder: 'target/playwright/reporte', open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
    testIdAttribute: 'data-cy',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
