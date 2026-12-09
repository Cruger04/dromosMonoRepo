import styled from 'styled-components';

export const Rodape = styled.footer`
  padding: 1.5rem 2rem;
  background: ${({ theme }) => theme.cores.escura};
  color: #ccc;
  text-align: center;
  font-size: 0.9rem;

  p {
    margin: 0.25rem 0;
  }
`;
