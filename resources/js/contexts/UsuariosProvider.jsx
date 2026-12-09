/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { axiosClient } from '../utils/axios-client';

// Mesmo padrão do AtividadesProvider, só que para os corredores (usuários).
// O CREATE do usuário é o cadastro, que fica no AuthProvider (já entra logado depois).
const UsuariosContext = createContext({});

export const UsuariosProvider = ({ children }) => {
  const [listUsuarios, setListUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const resourceEndpoint = '/usuarios';

  // READ
  const loadUsuarios = async () => {
    try {
      const response = await axiosClient.get(resourceEndpoint, { params: { perPage: 100 } });
      setListUsuarios(response.data.data);
      setErro(null);
    } catch (error) {
      console.error(error);
      setErro('Não foi possível carregar os corredores.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    loadUsuarios();
  }, []);

  const loadUsuarioById = async (id) => {
    const response = await axiosClient.get(`${resourceEndpoint}/${id}`);
    return response.data.data;
  };

  // UPDATE (PUT /usuarios/{id}) com nome_usuario, email e, se quiser trocar, senha + senha_confirmation.
  // A policy do back só deixa o próprio usuário (ou admin) editar.
  const editUsuario = async (id, dados) => {
    const response = await axiosClient.put(`${resourceEndpoint}/${id}`, dados);
    await loadUsuarios();
    return response.data.data;
  };

  // UPLOAD da foto (POST /usuarios/{id}/foto). Arquivo não vai em JSON: vai em FormData,
  // que monta o corpo como multipart/form-data (igual um <form> com input file).
  const uploadFoto = async (id, arquivo) => {
    const formData = new FormData();
    formData.append('foto', arquivo); // "foto" é o nome do campo que o Laravel valida
    const response = await axiosClient.post(`${resourceEndpoint}/${id}/foto`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    await loadUsuarios(); // a lista de corredores mostra a foto nova
    return response.data.data;
  };

  // PAPEL (PATCH /usuarios/{id}/papel): só admin. Troca entre "usuario", "gerente" e "admin".
  // PATCH porque muda só um campo do usuário (o PUT manda o registro inteiro).
  const alterarPapel = async (id, papel) => {
    const response = await axiosClient.patch(`${resourceEndpoint}/${id}/papel`, { papel });
    await loadUsuarios();
    return response.data.data;
  };

  // DELETE (DELETE /usuarios/{id}): exclui a conta. As corridas e participações dele somem junto (cascade).
  const deleteUsuario = async (id) => {
    await axiosClient.delete(`${resourceEndpoint}/${id}`);
    await loadUsuarios();
  };

  return (
    <UsuariosContext.Provider value={{ listUsuarios, carregando, erro, loadUsuarios, loadUsuarioById, editUsuario, uploadFoto, alterarPapel, deleteUsuario }}>
      {children}
    </UsuariosContext.Provider>
  );
};

export const useUsuariosContext = () => useContext(UsuariosContext);
