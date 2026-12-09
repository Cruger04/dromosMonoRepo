import { Navigate, Outlet } from 'react-router';
import { useAuthContext } from '../contexts/AuthProvider';

// "Porteiro" das rotas restritas: se o usuário está logado, mostra a rota filha (<Outlet />);
// se não está, <Navigate> redireciona para o login. replace evita que o botão "voltar"
// do navegador leve de novo para a página bloqueada.
export const PrivateRoute = () => {
  const { isAuthenticated, verificando } = useAuthContext();

  // enquanto confere a sessão com o Laravel, espera (senão mandaria pro login quem ainda está logado)
  if (verificando) return <p>Verificando login...</p>;

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};
