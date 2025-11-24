import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
      include: ['src/**/*.ts', 'src/**/*.tsx']
    }
  }
});
