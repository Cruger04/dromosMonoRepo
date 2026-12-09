import styled from 'styled-components';
import { Link } from 'react-router';

export const Topo = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;

  h1 {
    margin: 0;
  }
`;

// link com cara de botão. Com as="button" vira um <button> de verdade (usado pra abrir o modal)
export const BotaoLink = styled(Link)`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  background: ${({ theme }) => theme.cores.destaque};
  color: ${({ theme }) => theme.cores.branco};
  text-decoration: none;
  border: none;
  font: inherit;
  cursor: pointer;
`;

// grupo de botões lado a lado (topo do painel e cada linha da lista)
export const Acoes = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

// botão pequeno das linhas. $perigo (prop "transiente", com $) deixa vermelho pro Excluir
// o $ faz a prop ficar só no styled-components, sem ir parar como atributo no HTML
export const BotaoPequeno = styled.button`
  padding: 0.35rem 0.8rem;
  border: 1px solid ${({ theme, $perigo }) => ($perigo ? theme.cores.erroTexto : theme.cores.escura)};
  border-radius: 6px;
  background: ${({ theme }) => theme.cores.branco};
  color: ${({ theme, $perigo }) => ($perigo ? theme.cores.erroTexto : theme.cores.escura)};
  font-size: 0.9rem;
  text-decoration: none;
  cursor: pointer;

  &:hover {
    background: ${({ theme, $perigo }) => ($perigo ? theme.cores.erroFundo : theme.cores.fundo)};
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`;
