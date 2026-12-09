import styled from 'styled-components';

// fundo escuro que cobre a tela inteira (position fixed fica preso na janela, mesmo rolando)
export const Fundo = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 5vh 1rem;
  background: rgba(0, 0, 0, 0.5);
  overflow-y: auto;
`;

export const Janela = styled.div`
  position: relative;
  width: 100%;
  max-width: 480px;
  padding: 1.5rem;
  border-radius: ${({ theme }) => theme.raio};
  background: ${({ theme }) => theme.cores.branco};
  box-shadow: ${({ theme }) => theme.sombra};

  h2 {
    margin-top: 0;
  }
`;

export const Fechar = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.75rem;
  border: none;
  background: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: ${({ theme }) => theme.cores.textoSuave};
`;
