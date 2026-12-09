import { Link } from 'react-router';
import { useUsuariosContext } from '../../contexts/UsuariosProvider';
import { Lista, Linha, Corredor } from './Usuarios.styled';
import Avatar from '../../components/Avatar/Avatar';

// Página pública (rota "/usuarios"): lista de corredores vinda da API (GET /usuarios).
// O e-mail vem na API, mas não é mostrado aqui: é página pública.
export default function Usuarios() {
  const { listUsuarios, carregando, erro } = useUsuariosContext();

  if (carregando) return <p>Carregando corredores...</p>;
  if (erro) return <p>{erro}</p>;

  return (
    <>
      <h1>Corredores</h1>
      <Lista>
        {listUsuarios.map((usuario) => (
          <Linha key={usuario.id}>
            <Corredor>
              <Avatar usuario={usuario} />
              <Link to={`/usuarios/${usuario.id}`}>{usuario.nome_usuario}</Link>
            </Corredor>
            <small>desde {new Date(usuario.criado_em).toLocaleDateString('pt-BR')}</small>
          </Linha>
        ))}
      </Lista>
    </>
  );
}
