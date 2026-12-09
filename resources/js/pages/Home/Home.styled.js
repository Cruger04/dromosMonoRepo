import styled from 'styled-components';

// grade de cards; exportada para ser reaproveitada também no Painel
export const ListaCards = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
`;
