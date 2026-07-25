import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BookOpen, Home, LogOut, User } from 'lucide-react';
import { useLogout } from '../hooks/useLogout';
import './AccountLayout.css';

function getGreetingName(name) {
  if (!name) return 'читатель';
  return name.trim().split(/\s+/)[0];
}

export default function AccountLayout({ children, plainPanel = false }) {
  const handleLogout = useLogout();
  const { user } = useSelector((s) => s.auth);

  return (
    <div className="account-layout">
      <aside className="account-sidebar">
        <div className="account-sidebar__profile">
          <div className="account-sidebar__avatar">
            <img src="/assets/avatars/avatar 1.svg" alt="" />
          </div>
          <p className="account-sidebar__greeting">
            Привет, {getGreetingName(user?.name)}!
          </p>
        </div>

        <nav className="account-sidebar__nav">
          <NavLink to="/account" className="account-sidebar__link" end>
            <Home size={20} strokeWidth={2} aria-hidden="true" />
            Главная
          </NavLink>
          <NavLink to="/my-rentals" className="account-sidebar__link">
            <BookOpen size={20} strokeWidth={2} aria-hidden="true" />
            Мои книги
          </NavLink>
          <NavLink to="/account/profile" className="account-sidebar__link">
            <User size={20} strokeWidth={2} aria-hidden="true" />
            Профиль
          </NavLink>
        </nav>

        <button type="button" className="account-sidebar__logout" onClick={handleLogout}>
          <LogOut size={18} strokeWidth={2} aria-hidden="true" />
          Выход
        </button>

        <div className="account-sidebar__logo">ЛОГО</div>
      </aside>

      <div className="account-content">
        <div className={`account-panel ${plainPanel ? 'account-panel--plain' : ''}`}>{children}</div>
      </div>
    </div>
  );
}
