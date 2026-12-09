/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { axiosClient } from '../utils/axios-client';


// Contexto com os dados das corridas e as funções que mexem neles (CRUD na API).
// Qualquer componente dentro do <AtividadesProvider> acessa tudo isso com
// useAtividadesContext(), sem precisar receber por props (evita o props drilling).
const AtividadesContext = createContext({});

export const AtividadesProvider = ({ children }) => {
  const [listAtividades, setListAtividades] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const resourceEndpoint = '/atividades';

  // READ: busca a lista na API. Fica fora do useEffect porque depois de criar, editar
  // ou excluir uma corrida ela é chamada de novo, pra lista ficar igual ao banco.
  const loadAtividades = async () => {
    try {
      // perPage=100 porque a API é paginada (5 por página se não mandar nada)
      const response = await axiosClient.get(resourceEndpoint, { params: { perPage: 100 } });
      // primeiro .data é o corpo da resposta (axios), o segundo é a lista que o Laravel manda dentro de "data"
      setListAtividades(response.data.data);
      setErro(null);
    } catch (error) {
      console.error(error);
      setErro('Não foi possível carregar as corridas.');
    } finally {
      // o finally roda dando certo ou errado, então aqui sempre terminou de carregar
      setCarregando(false);
    }
  };

// O useEffect não pode receber uma função async direto: toda função async retorna uma Promise,
// e o useEffect espera receber undefined ou uma função de limpeza (cleanup). Por isso chama a loadAtividades lá dentro.
  useEffect(() => {
    loadAtividades();
  }, []);

  // READ de uma só (GET /atividades/{id}). Usado no detalhe e na edição:
  // assim funciona mesmo abrindo o link direto, sem passar pela lista.
  const loadAtividadeById = async (id) => {
    const response = await axiosClient.get(`${resourceEndpoint}/${id}`);
    return response.data.data;
  };

  // CREATE (POST /atividades). Rota protegida: só vai porque o cookie da sessão vai junto.
  // Se der erro (422 validação, 403 sem permissão) o erro sobe pra página mostrar.
  const addAtividade = async (dados) => {
    const response = await axiosClient.post(resourceEndpoint, dados);
    await loadAtividades();
    return response.data.data;
  };

  // UPDATE (PUT /atividades/{id}). A policy do back só deixa o organizador editar.
  const editAtividade = async (id, dados) => {
    const response = await axiosClient.put(`${resourceEndpoint}/${id}`, dados);
    await loadAtividades();
    return response.data.data;
  };

  // DELETE (DELETE /atividades/{id}). As participações dela somem junto (cascade no banco).
  const deleteAtividade = async (id) => {
    await axiosClient.delete(`${resourceEndpoint}/${id}`);
    await loadAtividades();
  };

  return (
    <AtividadesContext.Provider
      value={{ listAtividades, carregando, erro, loadAtividades, loadAtividadeById, addAtividade, editAtividade, deleteAtividade }}
    >
      {children}
    </AtividadesContext.Provider>
  );
};

export const useAtividadesContext = () => useContext(AtividadesContext);
