import './Loader.css';

function Loader({ texte = 'Chargement…' }) {
  return (
    <div className="loader" role="status">
      <span className="spinner" aria-hidden="true"></span>
      {texte}
    </div>
  );
}

export default Loader;