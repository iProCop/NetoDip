import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, RotateCcw } from 'lucide-react';
import { adminApi } from '../../api';
import AdminModal from '../../components/AdminModal';
import AdminChatPanel from '../../components/AdminChatPanel';
import {
  formatAdminDate,
  getRoleLabel,
} from '../../admin/utils';
import '../admin/admin-shared.css';
import './AdminUserDetailPage.css';

const TABS = [
  { id: 'all', label: 'Все' },
  { id: 'reserved', label: 'Забронировано', icon: Bookmark },
  { id: 'returned', label: 'Возвращено', icon: RotateCcw },
];

function matchesTab(rental, tab) {
  if (tab === 'all') return true;
  if (tab === 'reserved') return rental.status === 'reserved' || rental.status === 'active';
  if (tab === 'returned') return rental.status === 'completed' || rental.status === 'cancelled';
  return true;
}

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('all');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState('');

  const loadUser = () => {
    adminApi
      .getUser(id)
      .then((data) => {
        setUser(data);
        setForm({
          name: data.name,
          contactPhone: data.contactPhone || '',
          email: data.email,
          role: data.role,
          createdAt: data.createdAt,
        });
      })
      .catch(() => setUser(null));
  };

  useEffect(() => {
    loadUser();
  }, [id]);

  const filteredRentals = useMemo(
    () => (user?.rentals || []).filter((rental) => matchesTab(rental, tab)),
    [user, tab],
  );

  const saveUser = async (e) => {
    e.preventDefault();
    try {
      await adminApi.updateUser(id, {
        name: form.name,
        contactPhone: form.contactPhone,
        email: form.email,
        role: form.role,
      });
      setShowEditModal(false);
      setMessage('Изменения сохранены');
      loadUser();
    } catch (err) {
      setMessage(err.message || 'Ошибка сохранения');
    }
  };

  const deleteUser = async () => {
    try {
      await adminApi.deleteUser(id);
      navigate('/admin/users');
    } catch (err) {
      setMessage(err.message || 'Ошибка удаления');
    }
  };

  if (!user) {
    return <p className="admin-message">Загрузка...</p>;
  }

  return (
    <div className="admin-user-detail">
      <div className="admin-page__header">
        <h1 className="admin-page__title">{user.name}</h1>
        <Link to="/admin/users" className="admin-btn admin-btn--accent">
          <ArrowLeft size={18} />
          Назад
        </Link>
      </div>

      {message && <p className="admin-message">{message}</p>}

      <section className="admin-info-card">
        <h2>Личная информация</h2>
        <dl>
          <div><dt>ФИО</dt><dd>{user.name}</dd></div>
          <div><dt>Телефон</dt><dd>{user.contactPhone || '—'}</dd></div>
          <div><dt>Почта</dt><dd>{user.email}</dd></div>
          <div><dt>Роль</dt><dd>{getRoleLabel(user.role)}</dd></div>
          <div><dt>Дата регистрации</dt><dd>{formatAdminDate(user.createdAt)}</dd></div>
        </dl>
        <div className="admin-info-card__actions">
          <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowEditModal(true)}>
            Редактировать
          </button>
          <button type="button" className="admin-btn admin-btn--danger" onClick={() => setShowDeleteModal(true)}>
            Удалить пользователя
          </button>
          <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setShowChat(true)}>
            Открыть чат
          </button>
        </div>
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
                        <span className="admin-table__name">
                          {rental.book?.title}
                        </span>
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

      {showEditModal && (
        <AdminModal
          title="Редактировать личные данные"
          onClose={() => setShowEditModal(false)}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowEditModal(false)}>
                Отменить
              </button>
              <button type="submit" form="admin-edit-user-form" className="admin-btn admin-btn--green">
                Сохранить изменения
              </button>
            </>
          }
        >
          <form id="admin-edit-user-form" onSubmit={saveUser}>
            <div className="admin-field">
              <label htmlFor="edit-user-name">ФИО</label>
              <input
                id="edit-user-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="admin-field-row">
              <div className="admin-field">
                <label htmlFor="edit-user-phone">Телефон</label>
                <input
                  id="edit-user-phone"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="edit-user-email">Почта</label>
                <input
                  id="edit-user-email"
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>
            <div className="admin-field-row">
              <div className="admin-field">
                <label htmlFor="edit-user-role">Роль</label>
                <select
                  id="edit-user-role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="client">Клиент</option>
                  <option value="manager">Библиотекарь</option>
                  <option value="admin">Администратор</option>
                </select>
              </div>
              <div className="admin-field">
                <label htmlFor="edit-user-created">Дата регистрации</label>
                <input
                  id="edit-user-created"
                  readOnly
                  value={formatAdminDate(form.createdAt)}
                />
              </div>
            </div>
          </form>
        </AdminModal>
      )}

      {showDeleteModal && (
        <AdminModal
          onClose={() => setShowDeleteModal(false)}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowDeleteModal(false)}>
                Вернуться назад
              </button>
              <button type="button" className="admin-btn admin-btn--danger" onClick={deleteUser}>
                Да, удалить пользователя
              </button>
            </>
          }
        >
          <p className="admin-modal__confirm-text">Вы действительно хотите удалить пользователя?</p>
        </AdminModal>
      )}

      {showChat && <AdminChatPanel user={user} onClose={() => setShowChat(false)} />}
    </div>
  );
}
