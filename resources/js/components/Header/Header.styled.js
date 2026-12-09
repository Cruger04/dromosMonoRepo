import styled from 'styled-components';
import { Link, NavLink } from 'react-router';

// styled.header: cria um componente <header> já com o CSS abaixo (escopo só dele)
export const Barra = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1rem 2rem;
  background: ${({ theme }) => theme.cores.escura};
  color: ${({ theme }) => theme.cores.branco};
`;

// styled(Link): também dá para estilizar componentes de bibliotecas
export const Logo = styled(Link)`
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: ${({ theme }) => theme.cores.destaque};
  text-decoration: none;
`;

export const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 1.5rem;
`;

// &.active: o NavLink coloca a classe "active" no link da página atual
export const Item = styled(NavLink)`
  color: ${({ theme }) => theme.cores.branco};
  text-decoration: none;

  &:hover,
  &.active {
    color: ${({ theme }) => theme.cores.destaque};
  }
`;

// styled(Item): herda todo o estilo do Item e acrescenta o fundo laranja
export const ItemDestaque = styled(Item)`
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  background: ${({ theme }) => theme.cores.destaque};

  &:hover,
  &.active {
    color: ${({ theme }) => theme.cores.branco};
  }
`;

export const Saudacao = styled.span`
  color: #ccc;
  font-size: 0.9rem;
`;

export const BotaoSair = styled.button`
  padding: 0.35rem 0.8rem;
  border: 1px solid ${({ theme }) => theme.cores.branco};
  border-radius: 6px;
  background: transparent;
  color: ${({ theme }) => theme.cores.branco};
  cursor: pointer;
`;
