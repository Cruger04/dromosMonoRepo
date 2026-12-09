import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Configuração separada para os testes do front (npm test).
// Separada do vite.config.js porque o plugin do Laravel não é necessário nos testes.
export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom', // simula o navegador (document, window) dentro do Node
        setupFiles: './resources/js/tests/setup.js',
        include: ['resources/js/tests/**/*.test.{js,jsx}'],
    },
});
