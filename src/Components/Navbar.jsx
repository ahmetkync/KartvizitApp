import { Link } from "react-router-dom";
import { clearStoredAuth, supabase } from "../lib/supabase";

function Navbar({ email }) {
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    clearStoredAuth();
    window.location.href = "/kayit-ol";
  };

  return (
    <nav className="navbar navbar-expand-lg app-navbar">
      <div className="container">
        <Link to="/dashboard" className="navbar-brand">
          KartvizitApp
        </Link>
        <div className="d-flex align-items-center gap-3">
          <span className="navbar-email">{email}</span>
          <button className="btn btn-outline-light btn-sm" onClick={handleSignOut}>
            Çıkış Yap
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
