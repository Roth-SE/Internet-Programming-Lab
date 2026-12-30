import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    root: './',
    // SQLite is built into Node 24 but still says "experimental": hide that warning
    execArgv: ['--disable-warning=ExperimentalWarning'],
    include: ['test/**/*.e2e-spec.ts'],
    // A small database, so the e2e tests start fast
    setupFiles: ['./test/load-test-env.ts'],
  },
});
