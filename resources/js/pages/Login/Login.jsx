import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuthContext } from '../../contexts/AuthProvider';
import { Caixa, Formulario, Botao, Erro } from './Auth.styled';

// Tela de login (rota "/login"). O login de verdade (cookie do Sanctum) fica no AuthProvider.
export default function Login() {
  const { login } = useAuthContext();
  const navigate = useNavigate(); // função para mudar de página pelo código

  // useRef nos inputs: lê o valor só no envio, sem re-renderizar a cada tecla
  const emailRef = useRef();
  const senhaRef = useRef();
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault(); // impede o formulário de recarregar a página
    setErro('');
    setEnviando(true);

    try {
      await login(emailRef.current.value, senhaRef.current.value);
      navigate('/painel'); // logou: vai para a área restrita
    } catch (error) {
      // a API manda o motivo no corpo da resposta: { error: 'E-mail ou senha inválidos.' } no 401
      setErro(error.response?.data?.error || error.response?.data?.message || 'Não foi possível entrar. A API está rodando?');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Caixa>
      <h1>Entrar</h1>
      {erro && <Erro>{erro}</Erro>}
      <Formulario onSubmit={onSubmit}>
        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" ref={emailRef} required />

        <label htmlFor="senha">Senha</label>
        <input id="senha" type="password" ref={senhaRef} required />

        <Botao type="submit" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</Botao>
      </Formulario>
      <p>Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
    </Caixa>
  );
}
