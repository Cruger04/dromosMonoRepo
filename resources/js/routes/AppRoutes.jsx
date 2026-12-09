import { BrowserRouter, Routes, Route } from 'react-router';
import Guest from '../layouts/Guest';
import Home from '../pages/Home/Home';
import Show from '../pages/Show/Show';
import Sobre from '../pages/Sobre/Sobre';
import Login from '../pages/Login/Login';
import Cadastro from '../pages/Cadastro/Cadastro';
import NotFound from '../pages/NotFound/NotFound';
import Usuarios from '../pages/Usuarios/Usuarios';
import UsuarioShow from '../pages/Usuarios/UsuarioShow';
import Participacoes from '../pages/Participacoes/Participacoes';
import Painel from '../pages/Painel/Painel';
import MinhaConta from '../pages/Painel/MinhaConta';
import { PrivateRoute } from './PrivateRoute';
import { AdminRoute } from './AdminRoute';

// Mapa de rotas: para cada URL, qual componente (página) aparece.
// BrowserRouter: usa a URL do navegador e troca de página SEM recarregar (SPA).
export const AppRoutes = () => (
  <BrowserRouter>
    <Routes>
      {/* Rota "pai" com o layout Guest (header + footer).
          As rotas filhas aparecem no lugar do <Outlet /> dentro do layout: rotas aninhadas. */}
      <Route path="/" element={<Guest />}>
        <Route index element={<Home />} /> {/* index = a própria "/" */}
        <Route path="atividades/:id" element={<Show />} /> {/* :id é um parâmetro lido com useParams */}
        <Route path="usuarios" element={<Usuarios />} />
        <Route path="usuarios/:id" element={<UsuarioShow />} />
        <Route path="sobre" element={<Sobre />} />
        <Route path="login" element={<Login />} />
        <Route path="cadastro" element={<Cadastro />} />

        {/* Rotas restritas: só passam pelo PrivateRoute se houver usuário logado */}
        <Route element={<PrivateRoute />}>
          <Route path="painel" element={<Painel />} />
          <Route path="painel/conta" element={<MinhaConta />} />
          {/* nova corrida e editar abrem em modal dentro do painel, por isso não têm rota própria */}

          {/* Só admin: rota dentro de rota. Primeiro passa pelo PrivateRoute (logado), depois pelo AdminRoute (papel) */}
          <Route element={<AdminRoute />}>
            <Route path="participacoes" element={<Participacoes />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} /> {/* * = qualquer URL que não combinou com as de cima */}
      </Route>
    </Routes>
  </BrowserRouter>
);
