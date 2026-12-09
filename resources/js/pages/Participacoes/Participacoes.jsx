import { Link } from 'react-router';
import { useParticipacoesContext } from '../../contexts/ParticipacoesProvider';
import { Lista, Linha, Status } from '../Usuarios/Usuarios.styled';

// Página SÓ DE ADMIN (rota "/participacoes", protegida pelo AdminRoute): quem vai em qual corrida (GET /participacoes).
// Cada participação já vem com a atividade e o participante dentro (resource dentro de resource no back).
export default function Participacoes() {
  const { listParticipacoes, carregando, erro } = useParticipacoesContext();

  if (carregando) return <p>Carregando participações...</p>;
  if (erro) return <p>{erro}</p>;

  return (
    <>
      <h1>Participações</h1>
      <Lista>
        {listParticipacoes.map((p) => (
          <Linha key={p.id}>
            <span>
              <Link to={`/usuarios/${p.participante?.id}`}>{p.participante?.nome_usuario}</Link>
              {' → '}
              <Link to={`/atividades/${p.atividade?.id}`}>{p.atividade?.titulo}</Link>
            </span>
            <Status>{p.status}</Status>
          </Linha>
        ))}
      </Lista>
    </>
  );
}
