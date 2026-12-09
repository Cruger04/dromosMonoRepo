import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuthContext } from '../../contexts/AuthProvider';
import { useUsuariosContext } from '../../contexts/UsuariosProvider';
import { useAtividadesContext } from '../../contexts/AtividadesProvider';
import { useParticipacoesContext } from '../../contexts/ParticipacoesProvider';
import { Caixa, Formulario, Botao, Erro } from '../Login/Auth.styled';
import { Acoes, BotaoPequeno } from './Painel.styled';
import Avatar from '../../components/Avatar/Avatar';
import { mensagensDeErro } from '../../utils/mensagens-erro';

// Página RESTRITA (rota "/painel/conta"): UPDATE e DELETE do próprio usuário, e upload da foto de perfil.
// (o CREATE é o cadastro e o READ é a página de corredores / perfil)
export default function MinhaConta() {
  const { usuario, atualizarUsuario, login, logout } = useAuthContext();
  const { editUsuario, uploadFoto, deleteUsuario } = useUsuariosContext();
  const { loadAtividades } = useAtividadesContext();
  const { loadParticipacoes } = useParticipacoesContext();
  const navigate = useNavigate();

  const nomeRef = useRef();
  const emailRef = useRef();
  const senhaRef = useRef();
  const confirmacaoRef = useRef();
  const [erros, setErros] = useState([]);
  const [sucesso, setSucesso] = useState('');
  const [enviando, setEnviando] = useState(false);

  // foto: o arquivo escolhido e a prévia (endereço temporário que o navegador cria pro arquivo)
  const fotoRef = useRef();
  const [previa, setPrevia] = useState(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);

  const salvar = async (event) => {
    event.preventDefault();
    setErros([]);
    setSucesso('');
    setEnviando(true);

    const dados = { nome_usuario: nomeRef.current.value, email: emailRef.current.value };
    // senha é opcional na edição: só manda se a pessoa preencheu
    if (senhaRef.current.value) {
      dados.senha = senhaRef.current.value;
      dados.senha_confirmation = confirmacaoRef.current.value;
    }

    try {
      const atualizado = await editUsuario(usuario.id, dados);
      if (dados.senha) {
        // quando a senha muda, o Laravel encerra a sessão por segurança.
        // Então entra de novo com a senha nova, senão a próxima requisição daria 401.
        await login(dados.email, dados.senha);
      } else {
        atualizarUsuario(atualizado); // o header já mostra o nome novo
      }
      loadAtividades(); // o nome do organizador aparece nos cards
      senhaRef.current.value = '';
      confirmacaoRef.current.value = '';
      setSucesso('Dados atualizados!');
    } catch (error) {
      setErros(mensagensDeErro(error));
    } finally {
      setEnviando(false);
    }
  };

  // ao escolher o arquivo, mostra a prévia antes de enviar
  const escolherFoto = (event) => {
    const arquivo = event.target.files[0];
    setPrevia(arquivo ? URL.createObjectURL(arquivo) : null);
  };

  // UPLOAD: manda o arquivo pra API e guarda o usuário com a foto_url nova (o header e o perfil usam)
  const enviarFoto = async (event) => {
    event.preventDefault();
    setErros([]);
    setSucesso('');
    setEnviandoFoto(true);
    try {
      const atualizado = await uploadFoto(usuario.id, fotoRef.current.files[0]);
      atualizarUsuario(atualizado);
      fotoRef.current.value = '';
      setPrevia(null);
      setSucesso('Foto atualizada!');
    } catch (error) {
      setErros(mensagensDeErro(error)); // 422 se não for imagem ou passar de 2 MB
    } finally {
      setEnviandoFoto(false);
    }
  };

  // DELETE: apaga a conta e, com ela, as corridas e participações (cascade no banco)
  const excluirConta = async () => {
    if (!window.confirm('Excluir sua conta? Suas corridas e participações também serão apagadas.')) return;
    try {
      await deleteUsuario(usuario.id);
      await logout(); // a sessão era desse usuário, então sai também
      loadAtividades();
      loadParticipacoes();
      navigate('/');
    } catch (error) {
      setErros(mensagensDeErro(error));
    }
  };

  return (
    <Caixa>
      <h1>Minha conta</h1>
      {erros.map((mensagem) => <Erro key={mensagem}>{mensagem}</Erro>)}
      {sucesso && <p>{sucesso}</p>}

      {/* formulário separado: a foto vai como arquivo (FormData), os dados vão como JSON */}
      <Formulario onSubmit={enviarFoto}>
        <label htmlFor="foto">Foto de perfil</label>
        <Acoes>
          {/* sem arquivo escolhido mostra a foto atual; escolhido, mostra a prévia */}
          {previa ? <Avatar usuario={{ foto_url: previa, nome_usuario: usuario.nome_usuario }} tamanho={80} /> : <Avatar usuario={usuario} tamanho={80} />}
          <input id="foto" type="file" accept="image/*" ref={fotoRef} onChange={escolherFoto} required />
        </Acoes>
        <Botao type="submit" disabled={enviandoFoto}>{enviandoFoto ? 'Enviando...' : 'Enviar foto'}</Botao>
      </Formulario>

      <Formulario onSubmit={salvar}>
        <label htmlFor="nome_usuario">Nome de usuário</label>
        <input id="nome_usuario" ref={nomeRef} maxLength={50} defaultValue={usuario.nome_usuario} required />

        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" ref={emailRef} defaultValue={usuario.email} required />

        <label htmlFor="senha">Nova senha (deixe em branco para manter)</label>
        <input id="senha" type="password" ref={senhaRef} minLength={8} />

        <label htmlFor="senha_confirmation">Confirmar nova senha</label>
        <input id="senha_confirmation" type="password" ref={confirmacaoRef} minLength={8} />

        <Botao type="submit" disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar'}</Botao>
      </Formulario>

      <p><Link to="/painel">← Voltar ao painel</Link></p>
      <BotaoPequeno type="button" $perigo onClick={excluirConta}>Excluir minha conta</BotaoPequeno>
    </Caixa>
  );
}
