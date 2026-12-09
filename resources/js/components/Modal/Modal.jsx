import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { Fundo, Janela, Fechar } from './Modal.styled';

// Janela que abre por cima da página, no mesmo esquema do exemplo do tópico 10.
// createPortal desenha o modal direto no <body>, fora da árvore da página:
// assim ele fica por cima de tudo e não herda o layout de quem abriu.
// Quem usa decide quando mostrar ({aberto && <Modal ...>}) e passa a função close.
export default function Modal({ titulo, close, children }) {
  const fundoRef = useRef(null);

  // clicar no fundo escuro fecha; clicar dentro da janela não
  // (o clique dentro também chega no fundo, por isso confere se o alvo é o próprio fundo)
  const clicouFora = (event) => {
    if (event.target === fundoRef.current) close();
  };

  return createPortal(
    <Fundo ref={fundoRef} onClick={clicouFora}>
      <Janela role="dialog" aria-modal="true" aria-label={titulo}>
        <Fechar type="button" onClick={close} aria-label="Fechar">×</Fechar>
        <h2>{titulo}</h2>
        {children}
      </Janela>
    </Fundo>,
    document.body,
  );
}
