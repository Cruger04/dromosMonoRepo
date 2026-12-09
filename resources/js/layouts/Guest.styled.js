import styled from 'styled-components';

// layout em coluna ocupando a tela toda: o footer fica sempre no fim
export const Pagina = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

export const Conteudo = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem;
`;
