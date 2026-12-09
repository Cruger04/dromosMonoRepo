import styled from 'styled-components';

export const Card = styled.article`
  padding: 1.25rem;
  border-radius: ${({ theme }) => theme.raio};
  background: ${({ theme }) => theme.cores.branco};
  border-left: 6px solid ${({ theme }) => theme.cores.destaque};
  box-shadow: ${({ theme }) => theme.sombra};
  transition: transform 0.15s;

  &:hover {
    transform: translateY(-3px);
  }
`;

export const Titulo = styled.h3`
  margin: 0 0 0.5rem;

  a {
    color: ${({ theme }) => theme.cores.escura};
    text-decoration: none;
  }

  a:hover {
    color: ${({ theme }) => theme.cores.destaque};
  }
`;

export const Info = styled.p`
  margin: 0 0 0.5rem;
  color: #444;
`;

export const Descricao = styled.p`
  margin: 0 0 0.75rem;
  color: #555;
`;

export const Organizador = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.cores.textoSuave};
`;
