import { useNavigate } from 'react-router';
import { useAuthContext } from '../../contexts/AuthProvider';
import { Barra, Logo, Nav, Item, ItemDestaque, Saudacao, BotaoSair } from './Header.styled';

// Cabeçalho com a navegação.
// Os links (Item) são NavLinks estilizados: trocam a URL sem recarregar a página
// e recebem a classe "active" na página atual.
// Os links mudam conforme o usuário está logado ou não (lido do AuthProvider).
export default function Header() {
  const { usuario, isAuthenticated, isAdmin, logout } = useAuthContext();
  const navigate = useNavigate();

  // ao sair, volta para a tela de login (mesmo destino que o PrivateRoute usaria
  // se a pessoa estivesse numa página restrita)
  const sair = async () => {
    await logout(); // espera o Laravel encerrar a sessão antes de trocar de página
    navigate('/login');
  };

  return (
    <Barra>
      <Logo to="/">Dromos</Logo>
      <Nav>
        <Item to="/" end>Corridas</Item>
        <Item to="/usuarios">Corredores</Item>
        <Item to="/sobre">Sobre</Item>

        {isAuthenticated ? (
          <>
            <Item to="/painel">Painel</Item>
            {/* link que só o admin vê (renderização condicional com &&) */}
            {isAdmin && <Item to="/participacoes">Participações</Item>}
            <Saudacao>Olá, {usuario.nome_usuario}</Saudacao>
            <BotaoSair type="button" onClick={sair}>Sair</BotaoSair>
          </>
        ) : (
          <>
            <Item to="/login">Entrar</Item>
            <ItemDestaque to="/cadastro">Cadastre-se</ItemDestaque>
          </>
        )}
      </Nav>
    </Barra>
  );
}
