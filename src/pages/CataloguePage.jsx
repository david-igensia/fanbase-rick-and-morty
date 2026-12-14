import { useEffect, useState } from 'react';
import { getCharacters } from '../api';
import { Link } from 'react-router';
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

useEffect(() => {
  let ignore = false;

  async function chargerPersonnages() {
    setChargement(true);
    setErreur('');

    try {
      const data = await getCharacters(page, recherche, statut);

      if (!ignore) {
        setPersonnages(data.results);
        setInfo(data.info);
      }
    } catch (error) {
      if (!ignore) {
        setErreur(error.message);
      }
    } finally {
      if (!ignore) {
        setChargement(false);
      }
    }
  }

  chargerPersonnages();

  return () => {
    ignore = true;
  };
}, [page, recherche, statut]);

  return (
    <section>
      <h1>Catalogue des personnages</h1>

      <label htmlFor="recherche">Rechercher un personnage</label>
      <input
        id="recherche"
        type="search"
        value={recherche}
        onChange={(event) => {
  setRecherche(event.target.value);
  setPage(1);
}}
      />

      <p>Votre recherche : {recherche}</p>
      <div>
  <label htmlFor="statut">Statut</label>
  <select
    id="statut"
    value={statut}
    onChange={(event) => {
     setStatut(event.target.value);
     setPage(1);
}}
  >
    <option value="">Tous</option>
    <option value="alive">Vivant</option>
    <option value="dead">Mort</option>
    <option value="unknown">Inconnu</option>
  </select>
</div>

<p>Statut sélectionné : {statut || 'tous'}</p>
{chargement && <Loader texte="Chargement des personnages…" />}

{!chargement && erreur && (
  <ErrorMessage message={erreur} />
)}
{!chargement && !erreur && (
  <div>
    <p>{personnages.length} personnage(s) sur cette page</p>
    {info && info.pages > 0 && (
  <nav aria-label="Pagination du catalogue">
    <button
      type="button"
      disabled={!info.prev}
      onClick={() => setPage((anciennePage) => anciennePage - 1)}
    >
      Précédent
    </button>

    <span> Page {page} sur {info.pages} </span>

    <button
      type="button"
      disabled={!info.next}
      onClick={() => setPage((anciennePage) => anciennePage + 1)}
    >
      Suivant
    </button>
  </nav>
)}

    {personnages.length === 0 && (
      <p>Aucun personnage trouvé.</p>
    )}

    <div className="catalogue-grid">
    {personnages.map((personnage) => (
      <article className="catalogue-card" key={personnage.id}>
        <CharacterImage
          key={personnage.image}
          src={personnage.image}
          name={personnage.name}
        />

        <h2>
          <Link to={`/catalogue/${personnage.id}`}>
            {personnage.name}
          </Link>
        </h2>

        <p>{personnage.status} — {personnage.species}</p>
      </article>
    ))}
    </div>
  </div>
)}
    </section>
  );
}

export default CataloguePage;

