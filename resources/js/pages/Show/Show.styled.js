import styled from 'styled-components';

export const Detalhe = styled.section`
  max-width: 640px;
  padding: 1.5rem 2rem;
  border-radius: ${({ theme }) => theme.raio};
  background: ${({ theme }) => theme.cores.branco};
  box-shadow: ${({ theme }) => theme.sombra};

  h1 {
    margin-top: 0;
  }

  ul {
    padding-left: 1.2rem;
  }

  a {
    color: ${({ theme }) => theme.cores.destaque};
  }
`;
