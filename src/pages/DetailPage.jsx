import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getCharacter } from '../api';
import Loader from '../components/Loader/Loader';
import ErrorMessage from '../components/ErrorMessage/ErrorMessage';
import './DetailPage.css';


function DetailPage() {
  const { id } = useParams();
  const [character, setCharacter] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function loadCharacter() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getCharacter(id);
        if (!ignore) setCharacter(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    loadCharacter();
    return () => { ignore = true; };
  }, [id]);

  if (isLoading) return <Loader texte="Chargement du personnage…" />;

  if (error) {
    return (
      <section className="detail">
        <ErrorMessage titre="Personnage introuvable" message={error} />
        <Link to="/catalogue">← Retour au catalogue</Link>
      </section>
    );
  }

  return (
    <section className="detail">
      <Link to="/catalogue">← Retour au catalogue</Link>
      <article className="detail-card">
        <img src={character.image} alt={character.name} />
        <div>
          <h1>{character.name}</h1>
          <dl className="fiche">
            <dt>Statut</dt>
            <dd>{character.status}</dd>
            <dt>Espèce</dt>
            <dd>{character.species}</dd>
            {character.type !== '' && (
              <>
                <dt>Type</dt>
                <dd>{character.type}</dd>
              </>
            )}
            <dt>Genre</dt>
            <dd>{character.gender}</dd>
            <dt>Origine</dt>
            <dd>{character.origin.name}</dd>
            <dt>Dernière position</dt>
            <dd>{character.location.name}</dd>
            <dt>Épisodes</dt>
            <dd>{character.episode.length}</dd>
          </dl>
        </div>
      </article>
    </section>
  );
}

export default DetailPage;