import { Link } from 'react-router';
import { Card, Titulo, Info, Descricao, Organizador } from './AtividadeCard.styled';

// Card de UMA atividade. Recebe a atividade por props (a lista fica no componente pai).
// Os nomes dos campos são os mesmos que a API do back devolve (AtividadeResource),
// por isso, quando os mocks foram trocados pela API (atividade 08), o card não precisou mudar.
export default function AtividadeCard({ atividade }) {
  const { id, titulo, descricao, distancia_km, data_atividade, organizador } = atividade;

  // "2026-11-29 07:00" -> objeto Date -> "29/11/2026 07:00"
  const data = new Date(data_atividade.replace(' ', 'T'));
  const dataFormatada = data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

  return (
    <Card>
      {/* o id da atividade vai na URL; a página Show lê com useParams */}
      <Titulo>
        <Link to={`/atividades/${id}`}>{titulo}</Link>
      </Titulo>
      <Info>
        <strong>{distancia_km} km</strong> · {dataFormatada}
      </Info>
      {/* renderização condicional: só mostra a descrição se ela existir */}
      {descricao && <Descricao>{descricao}</Descricao>}
      <Organizador>Organizado por {organizador?.nome_usuario}</Organizador>
    </Card>
  );
}
