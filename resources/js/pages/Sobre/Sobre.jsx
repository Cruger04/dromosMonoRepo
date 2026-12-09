import './Sobre.scss';

// Página institucional (rota "/sobre"), estilizada com Sass (Sobre.scss)
export default function Sobre() {
  return (
    <section className="sobre">
      <h1>Sobre o Dromos</h1>
      <p>
        O Dromos conecta corredores que querem companhia para treinar. O nome vem do grego
        <em> drómos</em>, que significa "corrida" ou "pista".
      </p>
      <ul className="sobre__lista">
        <li>Crie corridas com data, distância e local.</li>
        <li>Encontre treinos de outros corredores da sua cidade.</li>
        <li>Peça para participar e combine o ritmo com o grupo.</li>
      </ul>
    </section>
  );
}
