import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuthContext } from '../../contexts/AuthProvider';
import { useUsuariosContext } from '../../contexts/UsuariosProvider';
import { Caixa, Formulario, Botao, Erro } from '../Login/Auth.styled'; // mesmo visual do login
import { mensagensDeErro } from '../../utils/mensagens-erro';

// Tela de cadastro (rota "/cadastro"). Os campos seguem o UsuarioStoreRequest do back:
// nome_usuario, email, senha e senha_confirmation (a regra "confirmed" do Laravel compara as duas).
export default function Cadastro() {
  const { cadastrar } = useAuthContext();
  const { loadUsuarios } = useUsuariosContext();
  const navigate = useNavigate();

  const nomeRef = useRef();
  const emailRef = useRef();
  const senhaRef = useRef();
  const confirmacaoRef = useRef();
  const [erros, setErros] = useState([]);
  const [enviando, setEnviando] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setErros([]);
    setEnviando(true);

    try {
      await cadastrar({
        nome_usuario: nomeRef.current.value,
        email: emailRef.current.value,
        senha: senhaRef.current.value,
        senha_confirmation: confirmacaoRef.current.value,
      });
      loadUsuarios(); // atualiza a lista de corredores com a conta nova
      navigate('/painel'); // cadastrou e já entrou
    } catch (error) {
      // 422 = validação do Laravel (e-mail repetido, senhas diferentes...)
      setErros(mensagensDeErro(error, 'Não foi possível cadastrar. A API está rodando?'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Caixa>
      <h1>Criar conta</h1>
      {erros.map((mensagem) => <Erro key={mensagem}>{mensagem}</Erro>)}
      <Formulario onSubmit={onSubmit}>
        <label htmlFor="nome_usuario">Nome de usuário</label>
        <input id="nome_usuario" ref={nomeRef} maxLength={50} required />

        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" ref={emailRef} required />

        <label htmlFor="senha">Senha</label>
        <input id="senha" type="password" ref={senhaRef} minLength={8} required />

        <label htmlFor="senha_confirmation">Confirmar senha</label>
        <input id="senha_confirmation" type="password" ref={confirmacaoRef} minLength={8} required />

        <Botao type="submit" disabled={enviando}>{enviando ? 'Cadastrando...' : 'Cadastrar'}</Botao>
      </Formulario>
      <p>Já tem conta? <Link to="/login">Entrar</Link></p>
    </Caixa>
  );
}
