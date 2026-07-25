import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { managerApi } from '../../api';
import { formatNumber } from '../../admin/utils';
import '../admin/admin-shared.css';
import './ManagerDashboardPage.css';

export default function ManagerDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    managerApi.getStats().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div className="manager-dashboard">
      <h1 className="admin-page__title">Добро пожаловать в админ-панель!</h1>

      <div className="manager-dashboard__grid">
        <div className="admin-dashboard__card">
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
          <Link to="/manager/users" className="admin-btn admin-btn--accent">
            Открыть список
          </Link>
        </div>

        <div className="admin-dashboard__card">
          <p className="admin-dashboard__stat">
            Всего книг в системе: <strong>{formatNumber(stats?.totalBooks)}</strong>
          </p>
          <Link to="/manager/books" className="admin-btn admin-btn--accent">
            Добавить книгу
          </Link>
        </div>
      </div>
    </div>
  );
}
