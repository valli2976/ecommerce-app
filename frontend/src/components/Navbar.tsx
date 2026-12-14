import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-bold text-indigo-600">ShopStack</Link>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link to="/" className="hover:text-indigo-600">Products</Link>
          {user ? (
            <>
              <Link to="/cart" className="hover:text-indigo-600">Cart ({count})</Link>
              <Link to="/orders" className="hover:text-indigo-600">Orders</Link>
              {user.role === 'ADMIN' && <Link to="/admin" className="font-medium text-amber-600">Admin</Link>}
              <Link to="/profile" className="hover:text-indigo-600">{user.name}</Link>
              <button className="btn-outline" onClick={() => { logout(); navigate('/'); }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-600">Login</Link>
              <Link to="/register" className="btn">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
