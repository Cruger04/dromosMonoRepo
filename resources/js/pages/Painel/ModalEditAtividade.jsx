import Modal from '../../components/Modal/Modal';
import { useAtividadesContext } from '../../contexts/AtividadesProvider';
import AtividadeForm from './AtividadeForm';

// Modal de UPDATE de corrida (PUT /atividades/{id}).
// Recebe a corrida escolhida na lista por props, então não precisa buscar na API de novo.
export default function ModalEditAtividade({ atividade, close }) {
  const { editAtividade } = useAtividadesContext();

  const salvar = async (dados) => {
    // mantém o organizador original: quando o admin edita a corrida de outra pessoa,
    // a corrida continua sendo de quem criou
    await editAtividade(atividade.id, { ...dados, usuario_id: atividade.organizador.id });
    close();
  };

  return (
    <Modal titulo={`Editar "${atividade.titulo}"`} close={close}>
      <AtividadeForm textoBotao="Salvar alterações" inicial={atividade} onSalvar={salvar} onCancelar={close} />
    </Modal>
  );
}
