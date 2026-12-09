import { Navigate, Outlet } from 'react-router';
import { useAuthContext } from '../contexts/AuthProvider';

// "Porteiro" das rotas só de admin. Fica DENTRO do PrivateRoute, então aqui já se sabe que está logado:
// só falta conferir o papel. Usuário comum que digitar a URL volta pro painel.
// O front só esconde a tela; quem protege os dados de verdade são as policies da API.
export const AdminRoute = () => {
  const { isAdmin } = useAuthContext();
  return isAdmin ? <Outlet /> : <Navigate to="/painel" replace />;
};
