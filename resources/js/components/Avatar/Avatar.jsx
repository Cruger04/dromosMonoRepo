import { Foto } from './Avatar.styled';

// Foto de perfil redonda. Sem foto (foto_url null), mostra o avatar padrão que fica em /public
// (o mesmo do DromosApp). $tamanho é prop transiente: só o styled-components usa.
export default function Avatar({ usuario, tamanho = 40 }) {
  return (
    <Foto
      src={usuario?.foto_url || '/avatar-padrao.svg'}
      alt={`Foto de ${usuario?.nome_usuario}`}
      $tamanho={tamanho}
    />
  );
}
