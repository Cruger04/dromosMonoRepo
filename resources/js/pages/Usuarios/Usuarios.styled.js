import styled from 'styled-components';

// Lista simples em "linhas", usada nas páginas de corredores e participações
export const Lista = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 720px;
`;

export const Linha = styled.li`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.9rem 1.25rem;
  border-radius: ${({ theme }) => theme.raio};
  background: ${({ theme }) => theme.cores.branco};
  border-left: 6px solid ${({ theme }) => theme.cores.destaque};
  box-shadow: ${({ theme }) => theme.sombra};

  a {
    color: ${({ theme }) => theme.cores.escura};
    font-weight: 600;
    text-decoration: none;
  }

  a:hover {
    color: ${({ theme }) => theme.cores.destaque};
  }

  small {
    color: ${({ theme }) => theme.cores.textoSuave};
  }
`;

// etiqueta do status da participação (interessado / confirmado...)
export const Status = styled.span`
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-size: 0.8rem;
  background: ${({ theme }) => theme.cores.fundo};
  color: ${({ theme }) => theme.cores.escura};
  white-space: nowrap;
`;

// foto + nome lado a lado
export const Corredor = styled.span`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;
