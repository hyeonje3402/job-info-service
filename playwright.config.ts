import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* test-*.ts 파일과 기본 spec.ts 파일들을 테스트 대상으로 설정 */
  testMatch: ['**/*.spec.ts', '**/test-*.ts'],
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  webServer: [
    {
      name: 'Extraction fixtures',
      command: 'node tests/fixtures/extraction-server.cjs',
      url: 'http://127.0.0.1:8099/job-source',
    },
    {
      name: 'Backend',
      command: 'java -jar backend/build/libs/backend-0.0.1-SNAPSHOT.jar',
      url: 'http://localhost:8080/api/v1/jobs',
      timeout: 60_000,
      env: {
        SERVER_ADDRESS: '127.0.0.1',
        SPRING_DATASOURCE_URL: 'jdbc:h2:mem:hiresync_e2e;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH;DB_CLOSE_DELAY=-1',
        OPENAI_API_KEY: 'e2e-placeholder',
        SPRING_AI_OPENAI_API_KEY: 'e2e-placeholder',
        SPRING_AI_OPENAI_BASE_URL: 'http://127.0.0.1:8099',
        JAVA_TOOL_OPTIONS: '-Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=9 -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=9',
      },
    },
    {
      name: 'Frontend',
      command: 'npm start --prefix frontend',
      url: 'http://localhost:3000/login',
      timeout: 60_000,
      env: {
        BROWSER: 'none',
        HOST: '127.0.0.1',
        PORT: '3000',
        REACT_APP_BACKEND: 'http://localhost:8080',
      },
    },
  ],
});
