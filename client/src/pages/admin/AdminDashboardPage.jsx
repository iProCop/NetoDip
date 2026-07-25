import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import { formatNumber } from '../../admin/utils';
import './AdminDashboardPage.css';
import '../admin/admin-shared.css';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminApi.getStats().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div className="admin-dashboard">
      <h1 className="admin-page__title">Добро пожаловать в админ-панель!</h1>

      <div className="admin-dashboard__grid">
        <div className="admin-dashboard__card">
          <p className="admin-dashboard__stat">
            Всего библиотек: <strong>{formatNumber(stats?.librariesCount)}</strong>
          </p>
          <Link to="/admin/libraries" className="admin-btn admin-btn--accent">
            Добавить библиотеку
          </Link>
        </div>

        <div className="admin-dashboard__card admin-dashboard__card--tall">
          <p className="admin-dashboard__stat">
            Всего пользователей: <strong>{formatNumber(stats?.usersCount)}</strong>
          </p>
          <p className="admin-dashboard__stat">
            С активными бронированиями:{' '}
            <strong>{formatNumber(stats?.usersWithActiveRentals)}</strong>
          </p>
          <p className="admin-dashboard__stat">
            Новых сообщений: <strong>{formatNumber(stats?.newMessagesCount)}</strong>
          </p>
          <Link to="/admin/users" className="admin-btn admin-btn--accent">
            Открыть список
          </Link>
        </div>

        <div className="admin-dashboard__card">
          <p className="admin-dashboard__stat">
            Всего книг в системе: <strong>{formatNumber(stats?.totalBooks)}</strong>
          </p>
          <p className="admin-dashboard__stat">
            Активные бронирования: <strong>{formatNumber(stats?.activeRentalsCount)}</strong>
          </p>
          <Link to="/admin/libraries" className="admin-btn admin-btn--accent">
            Добавить книгу
          </Link>
        </div>
      </div>
    </div>
  );
}
