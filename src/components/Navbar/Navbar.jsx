import { Link, NavLink } from 'react-router';
import './Navbar.css';

function Navbar() {
  return (
    <nav className="navbar" aria-label="Navigation principale">
      <Link to="/" className="navbar-brand">FanBase</Link>
      <div className="navbar-links">
        <NavLink to="/" end>Accueil</NavLink>
        <NavLink to="/catalogue">Catalogue</NavLink>
      </div>
    </nav>
  );
}

export default Navbar;