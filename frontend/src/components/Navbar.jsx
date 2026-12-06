import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="navbar">
      <Link to="/" className="logo">🍽️ Dipon Restaurant</Link>
      <nav className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/menu">Menu</NavLink>
        {user && <NavLink to="/cart">🛒 Cart</NavLink>}
        {user && <NavLink to="/orders">My Orders</NavLink>}
        {isAdmin && <NavLink to="/admin">Admin Dashboard</NavLink>}
      </nav>
      <div className="nav-user">
        {user ? (
          <>
            <span className="username">👤 {user.username}{isAdmin && ' (Admin)'}</span>
            <button className="btn btn-small" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-small btn-outline-light">Login</Link>
            <Link to="/register" className="btn btn-small btn-primary">Register</Link>
          </>
        )}
      </div>
    </header>
  )
}
