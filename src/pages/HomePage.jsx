import { Link } from 'react-router';
import './HomePage.css';

function HomePage() {
  return (
    <section className="home">
      <div className="home-hero">
        <div className="home-copy">
          <p className="home-eyebrow"><span /> Destination : le multivers</p>
          <h1>Rick <span>&</span> Morty<span className="home-title-end">Au-delà du portail.</span></h1>
          <p className="home-description">Un scientifique imprévisible. Un petit-fils qui n’avait rien demandé. Et tout un multivers de personnages à découvrir.</p>
          <Link to="/catalogue" className="home-cta">Explorer les personnages <span aria-hidden="true">↗</span></Link>
          <p className="home-note">Humains, aliens et autres rencontres improbables.</p>
        </div>
        <div className="home-visual" aria-hidden="true">
          <span className="home-coordinate">DIMENSION / C-137</span>
          <div className="home-orbit home-orbit-one" />
          <div className="home-orbit home-orbit-two" />
          <div className="home-portal"><div className="home-portal-core" /></div>
          <span className="home-portal-label">Prochaine destination : inconnue</span>
          <span className="home-star home-star-one">✦</span>
          <span className="home-star home-star-two">+</span>
        </div>
      </div>

      <div className="home-discover">
        <div className="home-section-heading">
          <div><p className="home-eyebrow">Carnet d’exploration</p><h2>Par où commencer ?</h2></div>
          <p>Deux voyageurs. Une infinité de problèmes.</p>
        </div>
        <div className="home-dossiers">
          <Link to="/catalogue/1" className="home-dossier">
            <span className="home-dossier-number" aria-hidden="true">01</span>
            <div><span className="home-dossier-tag">Le scientifique</span><h3>Rick Sanchez</h3><p>Le génie derrière les voyages interdimensionnels.</p></div>
            <span className="home-dossier-arrow" aria-hidden="true">↗</span>
          </Link>
          <Link to="/catalogue/2" className="home-dossier">
            <span className="home-dossier-number" aria-hidden="true">02</span>
            <div><span className="home-dossier-tag">Le compagnon d’aventure</span><h3>Morty Smith</h3><p>Une vie ordinaire ? Avec Rick, c’est compliqué.</p></div>
            <span className="home-dossier-arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <footer className="home-footer"><span>FanBase · Rick & Morty</span><span>Projet étudiant · Données : The Rick and Morty API</span></footer>
    </section>
  );
}

export default HomePage;
