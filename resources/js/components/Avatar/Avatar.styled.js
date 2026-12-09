import styled from 'styled-components';

export const Foto = styled.img`
  width: ${({ $tamanho }) => $tamanho}px;
  height: ${({ $tamanho }) => $tamanho}px;
  border-radius: 50%;
  object-fit: cover; /* corta a foto pra caber no círculo sem esticar */
  flex-shrink: 0;
`;
