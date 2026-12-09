import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAuthContext } from '../../contexts/AuthProvider';
import { useUsuariosContext } from '../../contexts/UsuariosProvider';
import { BotaoPequeno } from '../Painel/Painel.styled';
import { mensagensDeErro } from '../../utils/mensagens-erro';
import { useAtividadesContext } from '../../contexts/AtividadesProvider';
import { useParticipacoesContext } from '../../contexts/ParticipacoesProvider';
import { Detalhe } from '../Show/Show.styled';
import Avatar from '../../components/Avatar/Avatar';

// Perfil de um corredor (rota "/usuarios/:id"): junta os TRÊS recursos da API.
// O usuário vem do GET /usuarios/{id}; as corridas que ele organiza e as que ele vai
// são filtradas das listas que já estão nos contextos.
export default function UsuarioShow() {
  const { id } = useParams();
  const { loadUsuarioById, alterarPapel } = useUsuariosContext();
  const { listAtividades } = useAtividadesContext();
  const { participacoesDoUsuario } = useParticipacoesContext();
  const { usuario: logado, isAdmin } = useAuthContext();

  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const papelRef = useRef();
  const [mensagens, setMensagens] = useState([]);

  // só o admin vê o formulário. Manda o papel escolhido no select e mostra o usuário já atualizado
  const salvarPapel = async (event) => {
    event.preventDefault();
    try {
      const atualizado = await alterarPapel(usuario.id, papelRef.current.value);
      setUsuario(atualizado);
      setMensagens([`Papel alterado para ${atualizado.papel}.`]);
    } catch (error) {
      setMensagens(mensagensDeErro(error));
    }
  };

  useEffect(() => {
    const carregar = async () => {
      setCarregando(true);
      try {
        setUsuario(await loadUsuarioById(id));
      } catch {
        setUsuario(null);
      } finally {
        setCarregando(false);
      }
    };
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (carregando) return <p>Carregando corredor...</p>;

  if (!usuario) {
    return (
      <Detalhe>
        <h1>Corredor não encontrado</h1>
        <Link to="/usuarios">Voltar para os corredores</Link>
      </Detalhe>
    );
  }

  const organiza = listAtividades.filter((a) => a.organizador?.id === usuario.id);
  const participa = participacoesDoUsuario(usuario.id);

  return (
    <Detalhe>
      <Avatar usuario={usuario} tamanho={96} />
      <h1>{usuario.nome_usuario}</h1>
      <p>Corredor desde {new Date(usuario.criado_em).toLocaleDateString('pt-BR')}</p>

      {/* só admin, e não no próprio perfil (a policy do back também não deixa o admin rebaixar a si mesmo) */}
      {isAdmin && logado.id !== usuario.id && (
        <form onSubmit={salvarPapel}>
          <label htmlFor="papel">Papel: </label>
          <select id="papel" ref={papelRef} defaultValue={usuario.papel} key={usuario.papel}>
            <option value="usuario">usuário comum</option>
            <option value="gerente">gerente</option>
            <option value="admin">admin</option>
          </select>{' '}
          <BotaoPequeno type="submit">Salvar papel</BotaoPequeno>
          {mensagens.map((mensagem) => <p key={mensagem}>{mensagem}</p>)}
        </form>
      )}

      <h2>Organiza ({organiza.length})</h2>
      {organiza.length > 0 ? (
        <ul>
          {organiza.map((a) => (
            <li key={a.id}><Link to={`/atividades/${a.id}`}>{a.titulo}</Link> · {a.distancia_km} km</li>
          ))}
        </ul>
      ) : (
        <p>Nenhuma corrida organizada.</p>
      )}

      <h2>Participa ({participa.length})</h2>
      {participa.length > 0 ? (
        <ul>
          {participa.map((p) => (
            <li key={p.id}><Link to={`/atividades/${p.atividade?.id}`}>{p.atividade?.titulo}</Link> · {p.status}</li>
          ))}
        </ul>
      ) : (
        <p>Ainda não participa de nenhuma corrida.</p>
      )}

      <Link to="/usuarios">← Voltar para os corredores</Link>
    </Detalhe>
  );
}
