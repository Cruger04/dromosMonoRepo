import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from 'styled-components';
import { theme } from '../styles/theme';
import AtividadeCard from '../components/AtividadeCard/AtividadeCard';

// Teste de COMPONENTE: desenha o card com uma atividade de exemplo e confere o que aparece na tela.
// O card usa <Link> (precisa de um Router) e styled-components com tema (precisa do ThemeProvider),
// então a função abaixo coloca os dois em volta, como o main.jsx faz no app de verdade.
const desenhar = (atividade) =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <AtividadeCard atividade={atividade} />
      </MemoryRouter>
    </ThemeProvider>,
  );

// mesmo formato que a API devolve (AtividadeResource)
const atividade = {
  id: 7,
  titulo: 'Corrida no Laranjal',
  descricao: 'Saída do trapiche',
  distancia_km: 5,
  data_atividade: '2027-01-10 07:00',
  organizador: { id: 1, nome_usuario: 'christian' },
};

describe('AtividadeCard', () => {
  test('mostra o título, a distância e o organizador', () => {
    desenhar(atividade);
    expect(screen.getByText('Corrida no Laranjal')).toBeInTheDocument();
    expect(screen.getByText('5 km')).toBeInTheDocument();
    expect(screen.getByText('Organizado por christian')).toBeInTheDocument();
  });

  test('o título é um link para a página da corrida', () => {
    desenhar(atividade);
    expect(screen.getByRole('link', { name: 'Corrida no Laranjal' })).toHaveAttribute('href', '/atividades/7');
  });

  test('sem descrição, o parágrafo da descrição não aparece', () => {
    desenhar({ ...atividade, descricao: null });
    expect(screen.queryByText('Saída do trapiche')).not.toBeInTheDocument();
  });
});
