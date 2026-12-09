import AtividadeCard from '../../components/AtividadeCard/AtividadeCard';
import { useAtividadesContext } from '../../contexts/AtividadesProvider';
import { ListaCards } from './Home.styled';

// Página inicial (rota "/"): lista de corridas vinda do contexto, que agora busca na API.
export default function Home() {
  const { listAtividades, carregando, erro } = useAtividadesContext();

  // enquanto a resposta da API não chega, mostra o aviso em vez de "nenhuma corrida"
  if (carregando) return <p>Carregando corridas...</p>;
  if (erro) return <p>{erro}</p>;

  return (
    <>
      <h1>Próximas corridas</h1>

      {listAtividades.length > 0 ? (
        <ListaCards>
          {/* map: cada objeto do array vira um card; key identifica cada item para o React.
              O card recebe só a SUA corrida por prop. */}
          {listAtividades.map((atividade) => (
            <AtividadeCard key={atividade.id} atividade={atividade} />
          ))}
        </ListaCards>
      ) : (
        <p>Nenhuma corrida marcada ainda.</p>
      )}
    </>
  );
}
