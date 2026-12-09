import styled from 'styled-components';

// Componentes de formulário compartilhados por Login, Cadastro e Nova corrida
export const Caixa = styled.section`
  max-width: 380px;
  margin: 0 auto;
  padding: 2rem;
  border-radius: ${({ theme }) => theme.raio};
  background: ${({ theme }) => theme.cores.branco};
  box-shadow: ${({ theme }) => theme.sombra};

  h1 {
    margin-top: 0;
  }

  a {
    color: ${({ theme }) => theme.cores.destaque};
  }
`;

export const Formulario = styled.form`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;

  input {
    padding: 0.6rem;
    margin-bottom: 0.6rem;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 1rem;
  }

  input:focus {
    outline: 2px solid ${({ theme }) => theme.cores.destaque};
    border-color: transparent;
  }
`;

export const Botao = styled.button`
  padding: 0.7rem;
  border: none;
  border-radius: 6px;
  background: ${({ theme }) => theme.cores.destaque};
  color: ${({ theme }) => theme.cores.branco};
  font-size: 1rem;
  cursor: pointer;

  &:hover {
    filter: brightness(0.92);
  }
`;

export const Erro = styled.p`
  padding: 0.5rem;
  border-radius: 6px;
  background: ${({ theme }) => theme.cores.erroFundo};
  color: ${({ theme }) => theme.cores.erroTexto};
`;
