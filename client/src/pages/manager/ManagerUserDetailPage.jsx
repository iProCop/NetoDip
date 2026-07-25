import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, RotateCcw } from 'lucide-react';
import { managerApi } from '../../api';
import AdminChatPanel from '../../components/AdminChatPanel';
import {
  formatAdminDate,
  getRoleLabel,
} from '../../admin/utils';
import '../admin/admin-shared.css';
import '../admin/AdminUserDetailPage.css';
import './manager-shared.css';

const TABS = [
  { id: 'all', label: 'Все' },
  { id: 'reserved', label: 'Забронирована', icon: Bookmark },
  { id: 'returned', label: 'Возвращена', icon: RotateCcw },
];

function matchesTab(rental, tab) {
  if (tab === 'all') return true;
  if (tab === 'reserved') return rental.status === 'reserved' || rental.status === 'active';
  if (tab === 'returned') return rental.status === 'completed' || rental.status === 'cancelled';
  return true;
}

export default function ManagerUserDetailPage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('all');
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    managerApi.getUser(id).then(setUser).catch(() => setUser(null));
  }, [id]);

  const filteredRentals = useMemo(
    () => (user?.rentals || []).filter((rental) => matchesTab(rental, tab)),
    [user, tab],
  );

  if (!user) {
    return <p className="admin-message">Загрузка...</p>;
  }

  return (
    <div className="admin-user-detail">
      <div className="admin-page__header">
        <h1 className="admin-page__title">{user.name}</h1>
        <Link to="/manager/users" className="admin-btn admin-btn--accent">
          <ArrowLeft size={18} />
          Назад
        </Link>
      </div>

      <section className="admin-info-card">
        <h2>Личная информация</h2>
        <dl>
          <div><dt>ФИО</dt><dd>{user.name}</dd></div>
          <div><dt>Телефон</dt><dd>{user.contactPhone || '—'}</dd></div>
          <div><dt>Почта</dt><dd>{user.email}</dd></div>
          <div><dt>Роль</dt><dd>{getRoleLabel(user.role)}</dd></div>
          <div><dt>Дата регистрации</dt><dd>{formatAdminDate(user.createdAt)}</dd></div>
        </dl>
        <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowChat(true)}>
          Открыть чат
        </button>
      </section>

      <section className="admin-user-books">
        <h2>Книги пользователя</h2>

        {!user.rentals?.length ? (
          <p className="admin-user-books__empty">Этот пользователь пока не бронировал книги.</p>
        ) : (
          <>
            <div className="admin-filters">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-filter${tab === item.id ? ' is-active' : ''}`}
                  onClick={() => setTab(item.id)}
                >
                  {item.icon && <item.icon size={16} />}
                  {item.label}
                </button>
              ))}
            </div>

            <div className="admin-table-module">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Название книги / автор</th>
                    <th>Библиотека</th>
                    <th>Дата выдачи</th>
                    <th>Дата возврата</th>
                    <th>Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRentals.map((rental) => (
                    <tr key={rental.id}>
                      <td>{rental.id}</td>
                      <td>
                        <span className="admin-table__name">{rental.book?.title}</span>
                        <span className="admin-table__muted">{rental.book?.author}</span>
                      </td>
                      <td>{rental.library?.name}</td>
                      <td>{formatAdminDate(rental.dateStart)}</td>
                      <td>{formatAdminDate(rental.dateEnd)}</td>
                      <td>
                        {rental.status === 'completed' || rental.status === 'cancelled' ? (
                          <RotateCcw size={18} />
                        ) : (
                          <Bookmark size={18} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {showChat && (
        <AdminChatPanel user={user} onClose={() => setShowChat(false)} mode="manager" />
      )}
    </div>
  );
}
