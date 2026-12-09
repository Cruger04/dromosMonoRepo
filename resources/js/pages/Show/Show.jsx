import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAtividadesContext } from '../../contexts/AtividadesProvider';
import { useParticipacoesContext } from '../../contexts/ParticipacoesProvider';
import { useAuthContext } from '../../contexts/AuthProvider';
import { Erro } from '../Login/Auth.styled';
import { Acoes, BotaoPequeno } from '../Painel/Painel.styled';
import { mensagensDeErro } from '../../utils/mensagens-erro';
import { Detalhe } from './Show.styled';

// Página de detalhe (rota "/atividades/:id").
// Busca a corrida direto na API (GET /atividades/{id}) em vez de procurar na lista:
// assim funciona mesmo abrindo o link direto ou recarregando a página.
// Logado, o usuário faz o CRUD da participação dele aqui: entrar, trocar o status e cancelar.
export default function Show() {
  // useParams lê os parâmetros da URL: em /atividades/3, id = "3" (sempre texto)
  const { id } = useParams();
  const { loadAtividadeById } = useAtividadesContext();
  const { participacoesDaAtividade, addParticipacao, editParticipacao, deleteParticipacao } = useParticipacoesContext();
  const { usuario, isAuthenticated } = useAuthContext();

  const [atividade, setAtividade] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erros, setErros] = useState([]);
  const [salvando, setSalvando] = useState(false);

  // [id] no array: se a URL mudar de /atividades/2 pra /atividades/3, busca de novo
  useEffect(() => {
    const carregar = async () => {
      setCarregando(true);
      try {
        setAtividade(await loadAtividadeById(id));
      } catch {
        setAtividade(null); // 404 da API: a corrida não existe
      } finally {
        setCarregando(false);
      }
    };
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (carregando) return <p>Carregando corrida...</p>;

  if (!atividade) {
    return (
      <Detalhe>
        <h1>Corrida não encontrada</h1>
        <p>Não existe corrida com o código {id}.</p>
        <Link to="/">Voltar para as corridas</Link>
      </Detalhe>
    );
  }

  const data = new Date(atividade.data_atividade.replace(' ', 'T'));
  const participantes = participacoesDaAtividade(atividade.id);
  // a participação do usuário logado nesta corrida (undefined se ele ainda não entrou)
  const minha = isAuthenticated ? participantes.find((p) => p.participante?.id === usuario.id) : undefined;

  // as três ações usam o mesmo esquema: limpa erro, chama a API, mostra erro se der
  const executar = async (acao) => {
    setErros([]);
    setSalvando(true);
    try {
      await acao();
    } catch (error) {
      setErros(mensagensDeErro(error));
    } finally {
      setSalvando(false);
    }
  };

  // CREATE
  const participar = (status) =>
    executar(() => addParticipacao({ atividade_id: atividade.id, usuario_id: usuario.id, status }));

  // UPDATE: inverte o status
  const trocarStatus = () =>
    executar(() =>
      editParticipacao(minha.id, {
        atividade_id: atividade.id,
        usuario_id: usuario.id,
        status: minha.status === 'confirmado' ? 'interessado' : 'confirmado',
      }),
    );

  // DELETE
  const cancelar = () => {
    if (!window.confirm('Cancelar sua participação nesta corrida?')) return;
    executar(() => deleteParticipacao(minha.id));
  };

  return (
    <Detalhe>
      <h1>{atividade.titulo}</h1>
      <ul>
        <li><strong>Distância:</strong> {atividade.distancia_km} km</li>
        <li><strong>Data:</strong> {data.toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })}</li>
        <li>
          <strong>Organizador:</strong>{' '}
          <Link to={`/usuarios/${atividade.organizador?.id}`}>{atividade.organizador?.nome_usuario}</Link>
        </li>
      </ul>
      {/* o React mostra a descrição como texto: se tiver <script> ali, aparece escrito e não executa */}
      {atividade.descricao && <p style={{ whiteSpace: 'pre-line' }}>{atividade.descricao}</p>}

      <h2>Minha participação</h2>
      {erros.map((mensagem) => <Erro key={mensagem}>{mensagem}</Erro>)}
      {!isAuthenticated && <p><Link to="/login">Entre</Link> para participar desta corrida.</p>}
      {isAuthenticated && !minha && (
        <Acoes>
          <BotaoPequeno type="button" disabled={salvando} onClick={() => participar('interessado')}>Tenho interesse</BotaoPequeno>
          <BotaoPequeno type="button" disabled={salvando} onClick={() => participar('confirmado')}>Vou!</BotaoPequeno>
        </Acoes>
      )}
      {isAuthenticated && minha && (
        <>
          <p>Você está como <strong>{minha.status}</strong>.</p>
          <Acoes>
            <BotaoPequeno type="button" disabled={salvando} onClick={trocarStatus}>
              {minha.status === 'confirmado' ? 'Mudar para interessado' : 'Confirmar presença'}
            </BotaoPequeno>
            <BotaoPequeno type="button" $perigo disabled={salvando} onClick={cancelar}>Cancelar participação</BotaoPequeno>
          </Acoes>
        </>
      )}

      <h2>Participantes ({participantes.length})</h2>
      {participantes.length > 0 ? (
        <ul>
          {participantes.map((p) => (
            <li key={p.id}>
              <Link to={`/usuarios/${p.participante?.id}`}>{p.participante?.nome_usuario}</Link> · {p.status}
            </li>
          ))}
        </ul>
      ) : (
        <p>Ninguém marcou presença ainda.</p>
      )}

      <Link to="/">← Voltar para as corridas</Link>
    </Detalhe>
  );
}
