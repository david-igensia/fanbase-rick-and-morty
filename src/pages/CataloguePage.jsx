import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getCharacters } from '../api';
import Loader from '../components/Loader/Loader';
import ErrorMessage from '../components/ErrorMessage/ErrorMessage';
import CharacterImage from '../components/CharacterImage/CharacterImage';
import './CataloguePage.css';

function CataloguePage() {
  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState('');
  const [personnages, setPersonnages] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [page, setPage] = useState(1);
  const [info, setInfo] = useState(null);
  const [relance, setRelance] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function chargerPersonnages() {
      setChargement(true);
      setErreur('');
      try {
        const data = await getCharacters(page, recherche, statut, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setPersonnages(data.results);
          setInfo(data.info);
        }
      } catch (error) {
        if (!controller.signal.aborted) setErreur(error.message);
      } finally {
        if (!controller.signal.aborted) setChargement(false);
      }
    }
    // Une courte pause évite un appel pour chaque lettre et le double appel de StrictMode.
    const timer = setTimeout(chargerPersonnages, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [page, recherche, statut, relance]);

  function changerPage(nouvellePage) {
    setChargement(true);
    setErreur('');
    setPage(nouvellePage);
  }

  return (
    <section className="catalogue" aria-busy={chargement}>
      <header className="catalogue-heading">
        <p className="catalogue-eyebrow">L’univers Rick & Morty</p>
        <h1>Catalogue des personnages</h1>
        <p>Explorez les personnages du multivers et découvrez leurs histoires.</p>
      </header>

      <div className="catalogue-filters">
        <div className="catalogue-field">
          <label htmlFor="recherche">Rechercher un personnage</label>
          <input
            id="recherche"
            type="search"
            value={recherche}
            onChange={(event) => {
              setRecherche(event.target.value);
              changerPage(1);
            }}
          />
        </div>
        <div className="catalogue-field">
          <label htmlFor="statut">Statut</label>
          <select
            id="statut"
            value={statut}
            onChange={(event) => {
              setStatut(event.target.value);
              changerPage(1);
            }}
          >
            <option value="">Tous</option>
            <option value="alive">Vivant</option>
            <option value="dead">Mort</option>
            <option value="unknown">Inconnu</option>
          </select>
        </div>
      </div>

      {chargement && <Loader texte={`Chargement de la page ${page}…`} />}
      {!chargement && erreur && (
        <div className="catalogue-recovery">
          <ErrorMessage message={erreur} />
          <div className="catalogue-recovery-actions">
            <button type="button" onClick={() => {
              setChargement(true);
              setErreur('');
              setRelance((ancienne) => ancienne + 1);
            }}>Réessayer la page {page}</button>
            {page > 1 && <button type="button" onClick={() => changerPage(1)}>Revenir à la page 1</button>}
          </div>
        </div>
      )}
      {!chargement && !erreur && (
        <div>
          <div className="catalogue-toolbar">
            <p className="catalogue-count"><strong>{info?.count ?? personnages.length}</strong> personnage(s) trouvé(s)</p>
            {info && info.pages > 0 && (
              <nav className="catalogue-pagination" aria-label="Pagination du catalogue">
                <button type="button" disabled={!info.prev} onClick={() => changerPage(page - 1)}>Précédent</button>
                <span aria-live="polite">Page {page} sur {info.pages}</span>
                <button type="button" disabled={!info.next} onClick={() => changerPage(page + 1)}>Suivant</button>
              </nav>
            )}
          </div>
          {personnages.length === 0 && (
            <p className="catalogue-empty">Aucun personnage trouvé. Essayez un autre nom ou un autre statut.</p>
          )}
          <div className="catalogue-grid">
            {personnages.map((personnage) => (
              <article className="catalogue-card" key={personnage.id}>
                <CharacterImage key={personnage.image} src={personnage.image} name={personnage.name} />
                <h2><Link to={`/catalogue/${personnage.id}`}>{personnage.name}</Link></h2>
                <p className="catalogue-card-meta">
                  <span className="catalogue-status" data-status={personnage.status}>{personnage.status}</span>
                  <span>{personnage.species}</span>
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default CataloguePage;
