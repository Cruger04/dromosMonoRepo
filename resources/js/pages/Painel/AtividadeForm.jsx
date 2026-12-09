import { useRef, useState } from 'react';
import { Formulario, Botao, Erro } from '../Login/Auth.styled';
import { BotaoPequeno } from './Painel.styled';
import { mensagensDeErro } from '../../utils/mensagens-erro';

// Formulário de corrida usado em DOIS modais: nova corrida (create) e editar corrida (update).
// Quem usa passa por props os valores iniciais, o texto do botão, a função que salva e a que cancela.
// Assim o formulário é escrito uma vez só.
export default function AtividadeForm({ textoBotao, inicial = {}, onSalvar, onCancelar }) {
  const tituloRef = useRef();
  const distanciaRef = useRef();
  const dataRef = useRef();
  const descricaoRef = useRef();
  const publicaRef = useRef();
  const [erros, setErros] = useState([]);
  const [enviando, setEnviando] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setErros([]);
    setEnviando(true);
    try {
      await onSalvar({
        titulo: tituloRef.current.value,
        distancia_km: Number(distanciaRef.current.value),
        // datetime-local devolve "2026-11-29T07:00"; a API usa "2026-11-29 07:00"
        data_atividade: dataRef.current.value.replace('T', ' '),
        descricao: descricaoRef.current.value || null,
        publica: publicaRef.current.checked,
      });
    } catch (error) {
      setErros(mensagensDeErro(error));
      setEnviando(false);
    }
  };

  return (
    <>
      {erros.map((mensagem) => <Erro key={mensagem}>{mensagem}</Erro>)}
      {/* defaultValue: o campo já aparece preenchido na edição, mas quem manda no valor é o input (lido pelo ref) */}
      <Formulario onSubmit={onSubmit}>
        <label htmlFor="titulo">Título</label>
        <input id="titulo" ref={tituloRef} maxLength={150} defaultValue={inicial.titulo} required />

        <label htmlFor="distancia">Distância (km)</label>
        <input id="distancia" type="number" step="0.1" min="0" ref={distanciaRef} defaultValue={inicial.distancia_km} required />

        <label htmlFor="data">Data e hora</label>
        <input id="data" type="datetime-local" ref={dataRef} defaultValue={inicial.data_atividade?.replace(' ', 'T')} required />

        <label htmlFor="descricao">Descrição</label>
        <input id="descricao" ref={descricaoRef} defaultValue={inicial.descricao ?? ''} />

        <label>
          <input type="checkbox" ref={publicaRef} defaultChecked={inicial.publica ?? true} /> Corrida pública
        </label>

        <Botao type="submit" disabled={enviando}>{enviando ? 'Salvando...' : textoBotao}</Botao>
        <BotaoPequeno type="button" onClick={onCancelar}>Cancelar</BotaoPequeno>
      </Formulario>
    </>
  );
}
