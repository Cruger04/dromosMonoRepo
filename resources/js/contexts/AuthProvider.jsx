/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { axiosClient } from '../utils/axios-client';

// Autenticação real com o Laravel Sanctum por COOKIE (sessão), igual ao exemplo do tópico 09.
// Passo a passo do login:
//   1. GET /sanctum/csrf-cookie -> o Laravel manda o cookie XSRF-TOKEN (proteção contra CSRF)
//   2. POST /api/v1/login       -> confere e-mail e senha e cria a sessão (cookie HttpOnly)
//   3. daí pra frente o navegador manda o cookie sozinho em toda requisição (withCredentials no axios-client)
// O cookie de sessão é HttpOnly: o JavaScript não consegue ler, então um script malicioso não rouba a sessão.
// No localStorage fica só o nome, o e-mail e o papel, pra interface. Quem diz se está logado é o Laravel.
const CHAVE_STORAGE = 'DROMOS_USUARIO';

// a rota do csrf-cookie fica fora do /api/v1, por isso usa o VITE_API_HOST.
// No monorepo o front e a API estão no MESMO endereço, então sem VITE_API_HOST usa o
// endereço do próprio site (window.location.origin). Precisa ser a URL completa: um caminho
// relativo seria grudado no baseURL do axios e viraria /api/v1/sanctum/csrf-cookie.
const CSRF_URL = (import.meta.env.VITE_API_HOST ?? window.location.origin) + '/sanctum/csrf-cookie';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  // começa true: enquanto não perguntar pro Laravel se a sessão ainda vale, não dá pra saber se está logado
  const [verificando, setVerificando] = useState(true);

  // guarda no estado e no localStorage (sem senha, só o que a interface usa)
  const guardarUsuario = (dados) => {
    if (dados) {
      const { id, nome_usuario, email, papel, foto_url } = dados;
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify({ id, nome_usuario, email, papel, foto_url }));
    } else {
      localStorage.removeItem(CHAVE_STORAGE);
    }
    setUsuario(dados);
  };

  // Ao abrir ou recarregar a página: se tinha alguém salvo no localStorage,
  // confirma com o Laravel (GET /usuario-logado) se a sessão do cookie ainda vale.
  // Se a sessão expirou, a API responde 401 e o usuário é deslogado no front também.
  useEffect(() => {
    const verificarSessao = async () => {
      if (!localStorage.getItem(CHAVE_STORAGE)) {
        setVerificando(false);
        return;
      }
      try {
        const response = await axiosClient.get('/usuario-logado');
        guardarUsuario(response.data.data);
      } catch {
        guardarUsuario(null);
      } finally {
        setVerificando(false);
      }
    };
    verificarSessao();
  }, []);

  // Todo POST do front precisa do cookie XSRF-TOKEN antes (o Laravel recusa com 419 sem ele)
  const pegarCsrf = () => axiosClient.get(CSRF_URL);

  // a API espera os campos "email" e "senha" (LoginRequest do back)
  // se der erro (401 senha errada, 422 campo inválido) o erro sobe pra página de login tratar
  const login = async (email, senha) => {
    await pegarCsrf();
    const response = await axiosClient.post('/login', { email, senha });
    guardarUsuario(response.data.data);
  };

  // cadastro é rota pública (POST /usuarios). Depois de cadastrar já faz o login.
  const cadastrar = async (dados) => {
    await pegarCsrf();
    await axiosClient.post('/usuarios', dados);
    await login(dados.email, dados.senha);
  };

  // POST /logout encerra a sessão no Laravel; o cookie antigo deixa de valer
  const logout = async () => {
    try {
      await axiosClient.post('/logout');
    } catch (error) {
      // ex.: a conta acabou de ser excluída e a sessão já não vale (401). Não tem o que fazer, só segue.
      console.error(error);
    } finally {
      // mesmo se a API falhar, limpa o front
      guardarUsuario(null);
    }
  };

  // papel vem da API: "usuario" (comum), "gerente" ou "admin".
  // No front só tem dois níveis: admin e comum. O gerente existe no back para moderar, mas aqui conta como comum.
  const isAdmin = usuario?.papel === 'admin';

  return (
    <AuthContext.Provider
      value={{ usuario, isAuthenticated: !!usuario, isAdmin, verificando, login, cadastrar, logout, atualizarUsuario: guardarUsuario }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// hook de atalho: em vez de useContext(AuthContext) em cada componente
export const useAuthContext = () => useContext(AuthContext);
