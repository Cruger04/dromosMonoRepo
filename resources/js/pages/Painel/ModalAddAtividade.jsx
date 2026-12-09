import Modal from '../../components/Modal/Modal';
import { useAuthContext } from '../../contexts/AuthProvider';
import { useAtividadesContext } from '../../contexts/AtividadesProvider';
import AtividadeForm from './AtividadeForm';

// Modal de CREATE de corrida (POST /atividades). Abre por cima do painel.
export default function ModalAddAtividade({ close }) {
  const { usuario } = useAuthContext();
  const { addAtividade } = useAtividadesContext();

  // o organizador é quem está logado (a policy do back confere se usuario_id é o mesmo da sessão)
  const salvar = async (dados) => {
    await addAtividade({ ...dados, usuario_id: usuario.id });
    close(); // a lista já foi recarregada no provider, então é só fechar
  };

  return (
    <Modal titulo="Nova corrida" close={close}>
      <AtividadeForm textoBotao="Criar corrida" onSalvar={salvar} onCancelar={close} />
    </Modal>
  );
}
