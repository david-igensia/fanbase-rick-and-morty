import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getCharacter } from '../api';
import Loader from '../components/Loader/Loader';
import ErrorMessage from '../components/ErrorMessage/ErrorMessage';
import CharacterImage from '../components/CharacterImage/CharacterImage';
import './DetailPage.css';


function DetailPage() {
  const { id } = useParams();
  const [character, setCharacter] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();
    async function loadCharacter() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getCharacter(id, { signal: controller.signal });
        if (!ignore) setCharacter(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    loadCharacter();
    return () => { ignore = true; controller.abort(); };
  }, [id, retry]);

  if (isLoading) return <Loader texte="Chargement du personnage…" />;

  if (error) {
    return (
      <section className="detail">
        <ErrorMessage titre="Impossible d’afficher le personnage" message={error} />
        <button type="button" className="detail-retry" onClick={() => {
          setIsLoading(true);
          setRetry((previous) => previous + 1);
        }}>Réessayer</button>
        <Link to="/catalogue">← Retour au catalogue</Link>
      </section>
    );
  }

  return (
    <section className="detail">
      <Link to="/catalogue">← Retour au catalogue</Link>
      <article className="detail-card">
        <div className="detail-image">
          <CharacterImage key={character.image} src={character.image} name={character.name} />
        </div>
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
            <dd>{character.origin?.name ?? 'Inconnue'}</dd>
            <dt>Dernière position</dt>
            <dd>{character.location?.name ?? 'Inconnue'}</dd>
            <dt>Épisodes</dt>
            <dd>{character.episode?.length ?? 0}</dd>
          </dl>
        </div>
      </article>
    </section>
  );
}

export default DetailPage;
