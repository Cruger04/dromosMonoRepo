import { createGlobalStyle } from 'styled-components';

// createGlobalStyle: CSS que vale para a página inteira (substitui o antigo index.css)
export const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: system-ui, Avenir, Helvetica, Arial, sans-serif;
    line-height: 1.5;
    color: ${({ theme }) => theme.cores.texto};
    background: ${({ theme }) => theme.cores.fundo};
  }

  h1 {
    color: ${({ theme }) => theme.cores.escura};
  }
`;
