import { Link, useParams } from 'react-router';

function DetailPage() {
  const { id } = useParams();

  return (
    <section>
      <Link to="/catalogue">← Retour au catalogue</Link>
      <h1>Personnage {id}</h1>
      <p>La fiche détaillée arrive bientôt.</p>
    </section>
  );
}

export default DetailPage;