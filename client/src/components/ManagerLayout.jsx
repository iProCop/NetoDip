import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BookOpen, Home, LogOut, Settings, Users } from 'lucide-react';
import { useLogout } from '../hooks/useLogout';
import { getGreetingName } from '../admin/utils';
import '../components/AdminLayout.css';

const NAV = [
  { to: '/manager', label: 'Главная', icon: Home, end: true },
  { to: '/manager/users', label: 'Пользователи', icon: Users },
  { to: '/manager/books', label: 'Книги', icon: BookOpen },
  { to: '/manager/settings', label: 'Настройки', icon: Settings },
];

export default function ManagerLayout() {
  const handleLogout = useLogout();
  const { user } = useSelector((s) => s.auth);

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__profile">
          <div className="admin-sidebar__avatar">
            <img src="/assets/avatars/avatar 10.svg" alt="" />
          </div>
          <p className="admin-sidebar__greeting">
            Привет, {getGreetingName(user?.name)}!
          </p>
        </div>

        <nav className="admin-sidebar__nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `admin-sidebar__link${isActive ? ' is-active' : ''}`
              }
            >
              <item.icon size={20} strokeWidth={2} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <button type="button" className="admin-sidebar__logout" onClick={handleLogout}>
            <LogOut size={18} strokeWidth={2} aria-hidden="true" />
            Выход
          </button>
          <div className="admin-sidebar__logo">ЛОГО</div>
        </div>
      </aside>

      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}
