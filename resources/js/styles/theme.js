// Tema da aplicação: as cores e medidas ficam num só lugar.
// O ThemeProvider (main.jsx) entrega este objeto a TODOS os styled-components,
// que leem os valores com ${({ theme }) => theme.cores.destaque}.
export const theme = {
  cores: {
    escura: '#1d2b36',
    destaque: '#ff6b35',
    fundo: '#f4f6f8',
    branco: '#ffffff',
    texto: '#222222',
    textoSuave: '#666666',
    erroFundo: '#fde2e2',
    erroTexto: '#a12020',
  },
  raio: '12px',
  sombra: '0 2px 8px rgba(0, 0, 0, 0.08)',
};
