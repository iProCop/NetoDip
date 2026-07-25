import { Link, NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLogout } from '../hooks/useLogout';
import './Header.css';

export default function Header() {
  const handleLogout = useLogout();
  const { user } = useSelector((s) => s.auth);

  return (
    <header className="header main-header">
      <div className="main-header__inner">
        <div className="main-header__left">
          {user ? (
            <div className="user-menu">
              <span className="user-name">{user.name}</span>
              <button type="button" className="btn-header-auth" onClick={handleLogout}>
                Выход
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-header-auth">
              Вход
            </Link>
          )}
        </div>

        <div className="main-header__center">
          <Link to="/" className="main-header__logo">
            ЛОГО
          </Link>
        </div>

        <nav className="main-header__nav">
          <NavLink to="/search" className="nav-link">
            Библиотеки
          </NavLink>
          <a href="#about" className="nav-link">
            О нас
          </a>
          <a href="#contacts" className="nav-link">
            Контакты
          </a>
          {user?.role === 'client' && (
            <NavLink to="/my-rentals" className="nav-link">
              Мои брони
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className="nav-link">
              Админ
            </NavLink>
          )}
          {user?.role === 'manager' && (
            <NavLink to="/manager" className="nav-link">
              Поддержка
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
