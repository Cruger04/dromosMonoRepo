import { Link } from 'react-router';

// Página 404 estilizada com o recurso NATIVO do React: o atributo style recebe um
// OBJETO JavaScript (propriedades em camelCase: fontSize, textAlign...), sem CSS externo.
const estilos = {
  container: {
    textAlign: 'center',
    padding: '3rem 1rem',
  },
  codigo: {
    margin: 0,
    fontSize: '6rem',
    fontWeight: 800,
    color: '#ff6b35',
  },
  link: {
    display: 'inline-block',
    marginTop: '1rem',
    padding: '0.6rem 1.2rem',
    borderRadius: '6px',
    background: '#1d2b36',
    color: '#fff',
    textDecoration: 'none',
  },
};

export default function NotFound() {
  return (
    <section style={estilos.container}>
      <p style={estilos.codigo}>404</p>
      <h1>Página não encontrada</h1>
      <p>Parece que você correu para o lado errado.</p>
      <Link to="/" style={estilos.link}>Voltar para o início</Link>
    </section>
  );
}
