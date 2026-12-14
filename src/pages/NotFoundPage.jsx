import { Link } from 'react-router';

function NotFoundPage() {
  return (
    <section>
      <h1>Page introuvable</h1>
      <p>Cette adresse ne correspond à aucune page.</p>
      <Link to="/">Retour à l'accueil</Link>
    </section>
  );
}

export default NotFoundPage;