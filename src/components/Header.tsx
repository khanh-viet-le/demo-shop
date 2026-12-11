import { Link } from "react-router-dom";
import { useSession } from "../SessionContext";

export default function Header() {
  const { session } = useSession();
  const user = session?.user ?? null;

  return (
    <header id="header" className="site-header">
      <div className="container header-row">
        <Link to="/" className="logo" data-qa="logo">Fashion<span>Shop</span></Link>
        <nav className="shop-menu">
          <ul className="nav">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/products">Products</Link></li>
            <li><Link to="/view_cart">Cart</Link></li>
            {user !== null ? (
              <>
                <li><Link to="/logout">Logout</Link></li>
                <li><Link to="/delete_account">Delete Account</Link></li>
              </>
            ) : (
              <li><Link to="/login">Signup / Login</Link></li>
            )}
            <li><Link to="/contact_us">Contact us</Link></li>
            {user !== null && (
              <li className="logged-in" data-qa="logged-in-as">Logged in as <b>{user.name}</b></li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
