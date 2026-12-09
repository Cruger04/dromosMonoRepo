import { Outlet } from 'react-router';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import { Pagina, Conteudo } from './Guest.styled';

// Layout padrão do site: header e footer fixos, e o miolo muda conforme a rota.
// <Outlet /> é o "buraco" onde o React Router encaixa a página filha da URL atual.
export default function Guest() {
  return (
    <Pagina>
      <Header />
      <Conteudo>
        <Outlet />
      </Conteudo>
      <Footer />
    </Pagina>
  );
}
