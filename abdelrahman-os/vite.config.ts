import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { validatePortfolioFiles } from './scripts/validatePortfolio';

function validatePortfolio(): Plugin {
  return {
    name: 'validate-portfolio',
    buildStart() {
      validatePortfolioFiles();
    },
    configureServer() {
      validatePortfolioFiles();
    },
  };
}

export default defineConfig({
  plugins: [react(), validatePortfolio()],
  server: { host: '127.0.0.1', port: 5173 },
  build: {
    chunkSizeWarningLimit: 700,
  },
});
