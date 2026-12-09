import { useState } from 'react';
import Modal from '../../components/Modal/Modal';
import { useAtividadesContext } from '../../contexts/AtividadesProvider';
import { useParticipacoesContext } from '../../contexts/ParticipacoesProvider';
import { Erro } from '../Login/Auth.styled';
import { Acoes, BotaoPequeno } from './Painel.styled';
import { mensagensDeErro } from '../../utils/mensagens-erro';

// Modal de DELETE de corrida (DELETE /atividades/{id}).
// Pede confirmação antes, porque não tem como desfazer.
export default function ModalRemoveAtividade({ atividade, close }) {
  const { deleteAtividade } = useAtividadesContext();
  const { loadParticipacoes } = useParticipacoesContext();
  const [erros, setErros] = useState([]);
  const [excluindo, setExcluindo] = useState(false);

  const excluir = async () => {
    setErros([]);
    setExcluindo(true);
    try {
      await deleteAtividade(atividade.id);
      await loadParticipacoes(); // as participações dessa corrida foram apagadas junto no banco
      close();
    } catch (error) {
      setErros(mensagensDeErro(error));
      setExcluindo(false);
    }
  };

  return (
    <Modal titulo="Excluir corrida" close={close}>
      {erros.map((mensagem) => <Erro key={mensagem}>{mensagem}</Erro>)}
      <p>
        Tem certeza que quer excluir <strong>{atividade.titulo}</strong>? As participações dela também somem.
      </p>
      <Acoes>
        <BotaoPequeno type="button" onClick={close}>Cancelar</BotaoPequeno>
        <BotaoPequeno type="button" $perigo disabled={excluindo} onClick={excluir}>
          {excluindo ? 'Excluindo...' : 'Excluir'}
        </BotaoPequeno>
      </Acoes>
    </Modal>
  );
}
