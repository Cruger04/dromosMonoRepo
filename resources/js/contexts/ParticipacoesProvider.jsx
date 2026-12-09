/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { axiosClient } from '../utils/axios-client';

// Mesmo padrão do AtividadesProvider, agora para as participações
// (quem marcou interesse ou confirmou presença em cada corrida).
// Cada participação já vem da API com a "atividade" e o "participante" dentro dela.
const ParticipacoesContext = createContext({});

export const ParticipacoesProvider = ({ children }) => {
  const [listParticipacoes, setListParticipacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const resourceEndpoint = '/participacoes';

  // READ
  const loadParticipacoes = async () => {
    try {
      const response = await axiosClient.get(resourceEndpoint, { params: { perPage: 100 } });
      setListParticipacoes(response.data.data);
      setErro(null);
    } catch (error) {
      console.error(error);
      setErro('Não foi possível carregar as participações.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    loadParticipacoes();
  }, []);

  // filtros usados nas páginas: quem vai numa corrida / em quais corridas um usuário vai
  const participacoesDaAtividade = (atividadeId) =>
    listParticipacoes.filter((p) => p.atividade?.id === Number(atividadeId));

  const participacoesDoUsuario = (usuarioId) =>
    listParticipacoes.filter((p) => p.participante?.id === Number(usuarioId));

  // CREATE (POST /participacoes) com { atividade_id, usuario_id, status }
  // o back não deixa a mesma pessoa entrar duas vezes na mesma corrida (422)
  const addParticipacao = async (dados) => {
    await axiosClient.post(resourceEndpoint, dados);
    await loadParticipacoes();
  };

  // UPDATE (PUT /participacoes/{id}): troca o status (interessado <-> confirmado)
  const editParticipacao = async (id, dados) => {
    await axiosClient.put(`${resourceEndpoint}/${id}`, dados);
    await loadParticipacoes();
  };

  // DELETE (DELETE /participacoes/{id}): cancela a participação
  const deleteParticipacao = async (id) => {
    await axiosClient.delete(`${resourceEndpoint}/${id}`);
    await loadParticipacoes();
  };

  return (
    <ParticipacoesContext.Provider
      value={{
        listParticipacoes, carregando, erro, loadParticipacoes,
        participacoesDaAtividade, participacoesDoUsuario,
        addParticipacao, editParticipacao, deleteParticipacao,
      }}
    >
      {children}
    </ParticipacoesContext.Provider>
  );
};

export const useParticipacoesContext = () => useContext(ParticipacoesContext);
