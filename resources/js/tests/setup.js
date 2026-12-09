import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
// acrescenta no expect os testes de tela: toBeInTheDocument, toHaveAttribute...
import '@testing-library/jest-dom/vitest';

// depois de cada teste, tira da tela o que foi renderizado (um teste não interfere no outro)
afterEach(() => {
  cleanup();
});
