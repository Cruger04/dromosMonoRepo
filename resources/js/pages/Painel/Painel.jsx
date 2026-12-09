import { useState } from 'react';
import { Link } from 'react-router';
import { useAuthContext } from '../../contexts/AuthProvider';
import { useAtividadesContext } from '../../contexts/AtividadesProvider';
import { useParticipacoesContext } from '../../contexts/ParticipacoesProvider';
import { Lista, Linha, Status } from '../Usuarios/Usuarios.styled';
import { Topo, BotaoLink, Acoes, BotaoPequeno } from './Painel.styled';
import ModalAddAtividade from './ModalAddAtividade';
import ModalEditAtividade from './ModalEditAtividade';
import ModalRemoveAtividade from './ModalRemoveAtividade';

// Página RESTRITA (rota "/painel"): o que é do usuário logado.
// Corridas que ele organiza (criar, editar e excluir em modais) e corridas em que ele vai.
// O admin vê e gerencia TODAS as corridas (a policy do back também deixa).
export default function Painel() {
  const { usuario, isAdmin } = useAuthContext();
  const { listAtividades } = useAtividadesContext();
  const { participacoesDoUsuario } = useParticipacoesContext();

  // um estado pra cada modal (aberto ou fechado) e a corrida escolhida na lista
  const [showModalAdd, setShowModalAdd] = useState(false);
  const [showModalEdit, setShowModalEdit] = useState(false);
  const [showModalRemove, setShowModalRemove] = useState(false);
  const [atividadeAtual, setAtividadeAtual] = useState(null);

  // usuário comum: só as corridas que ele organiza. Admin: todas.
  const corridas = isAdmin
    ? listAtividades
    : listAtividades.filter((atividade) => atividade.organizador?.id === usuario.id);
  const vou = participacoesDoUsuario(usuario.id);

  const abrirEdit = (atividade) => {
    setAtividadeAtual(atividade);
    setShowModalEdit(true);
  };

  const abrirRemove = (atividade) => {
    setAtividadeAtual(atividade);
    setShowModalRemove(true);
  };

  return (
    <>
      <Topo>
        <h1>{isAdmin ? 'Todas as corridas (admin)' : 'Minhas corridas'}</h1>
        <Acoes>
          <BotaoLink to="/painel/conta">Minha conta</BotaoLink>
          <BotaoLink as="button" type="button" onClick={() => setShowModalAdd(true)}>+ Nova corrida</BotaoLink>
        </Acoes>
      </Topo>

      {corridas.length > 0 ? (
        <Lista>
          {corridas.map((atividade) => (
            <Linha key={atividade.id}>
              <span>
                <Link to={`/atividades/${atividade.id}`}>{atividade.titulo}</Link>{' '}
                <small>
                  · {atividade.distancia_km} km · {atividade.publica ? 'pública' : 'privada'}
                  {isAdmin && ` · por ${atividade.organizador?.nome_usuario}`}
                </small>
              </span>
              <Acoes>
                <BotaoPequeno type="button" onClick={() => abrirEdit(atividade)}>Editar</BotaoPequeno>
                <BotaoPequeno type="button" $perigo onClick={() => abrirRemove(atividade)}>Excluir</BotaoPequeno>
              </Acoes>
            </Linha>
          ))}
        </Lista>
      ) : (
        <p>Você ainda não organizou nenhuma corrida.</p>
      )}

      <h2>Corridas em que vou</h2>
      {vou.length > 0 ? (
        <Lista>
          {vou.map((p) => (
            <Linha key={p.id}>
              <Link to={`/atividades/${p.atividade?.id}`}>{p.atividade?.titulo}</Link>
              <Status>{p.status}</Status>
            </Linha>
          ))}
        </Lista>
      ) : (
        <p>Você ainda não marcou presença em nenhuma corrida. Entre numa corrida para participar.</p>
      )}

      {/* os modais só existem na tela enquanto o estado deles for true */}
      {showModalAdd && <ModalAddAtividade close={() => setShowModalAdd(false)} />}
      {showModalEdit && <ModalEditAtividade atividade={atividadeAtual} close={() => setShowModalEdit(false)} />}
      {showModalRemove && <ModalRemoveAtividade atividade={atividadeAtual} close={() => setShowModalRemove(false)} />}
    </>
  );
}
