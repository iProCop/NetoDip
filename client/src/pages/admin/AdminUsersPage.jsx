import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Search, Shield, User, Users } from 'lucide-react';
import { adminApi } from '../../api';
import AdminModal from '../../components/AdminModal';
import AdminPagination from '../../components/AdminPagination';
import AdminChatPanel from '../../components/AdminChatPanel';
import {
  formatAdminDateTime,
  getRoleLabel,
  paginateItems,
} from '../../admin/utils';
import '../admin/admin-shared.css';

const ROLE_FILTERS = [
  { id: '', label: 'Все', icon: Users },
  { id: 'admin', label: 'Администратор', icon: Shield },
  { id: 'manager', label: 'Библиотекарь', icon: User },
  { id: 'client', label: 'Клиент', icon: User },
];

const PAGE_SIZE = 10;

function RoleIcon({ role }) {
  if (role === 'admin') return <Shield size={18} aria-hidden="true" />;
  if (role === 'manager') return <User size={18} aria-hidden="true" />;
  return <User size={18} aria-hidden="true" />;
}

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [chatUser, setChatUser] = useState(null);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    contactPhone: '',
    email: '',
    role: 'client',
  });

  const loadUsers = () => {
    adminApi
      .getUsers({ search, role: roleFilter })
      .then(setUsers)
      .catch(() => setUsers([]));
  };

  useEffect(() => {
    loadUsers();
  }, [search, roleFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter]);

  const { items, totalPages } = useMemo(
    () => paginateItems(users, page, PAGE_SIZE),
    [users, page],
  );

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createUser(form);
      setShowAddModal(false);
      setForm({ name: '', contactPhone: '', email: '', role: 'client' });
      setMessage('Пользователь добавлен');
      loadUsers();
    } catch (err) {
      setMessage(err.message || 'Ошибка при создании пользователя');
    }
  };

  return (
    <div>
      <div className="admin-page__header">
        <h1 className="admin-page__title">Пользователи</h1>
        <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowAddModal(true)}>
          Добавить пользователя
        </button>
      </div>

      {message && <p className="admin-message">{message}</p>}

      <div className="admin-search">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Введите имя пользователя, ID, телефон или почту"
        />
        <Search size={20} />
      </div>

      <div className="admin-filters">
        {ROLE_FILTERS.map((filter) => (
          <button
            key={filter.id || 'all'}
            type="button"
            className={`admin-filter${roleFilter === filter.id ? ' is-active' : ''}`}
            onClick={() => setRoleFilter(filter.id)}
          >
            <filter.icon size={16} />
            {filter.label}
          </button>
        ))}
      </div>

      <div className="admin-table-module">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: '8%' }}>ID</th>
              <th style={{ width: '28%' }}>ФИО / Контакты</th>
              <th style={{ width: '18%' }}>Последняя активность</th>
              <th style={{ width: '14%' }}>Активные брони</th>
              <th style={{ width: '14%' }}>Роль</th>
              <th style={{ width: '10%' }}>Чат</th>
            </tr>
          </thead>
          <tbody>
            {items.map((user) => (
              <tr
                key={user.id}
                className={selectedId === user.id ? 'is-selected' : ''}
                onClick={() => setSelectedId(user.id)}
                onDoubleClick={() => navigate(`/admin/users/${user.id}`)}
              >
                <td>{user.id}</td>
                <td>
                  <span className="admin-table__name">{user.name}</span>
                  <span className="admin-table__muted">{user.contactPhone || '—'}</span>
                  <span className="admin-table__muted">{user.email}</span>
                </td>
                <td>{formatAdminDateTime(user.lastActivity)}</td>
                <td>{user.activeRentals ?? 0}</td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <RoleIcon role={user.role} />
                    {getRoleLabel(user.role)}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost"
                    style={{ minHeight: 40, padding: '8px 12px', boxShadow: 'none' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setChatUser(user);
                    }}
                    aria-label="Открыть чат"
                  >
                    <MessageCircle size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />

      {showAddModal && (
        <AdminModal
          title="Добавить нового пользователя"
          onClose={() => setShowAddModal(false)}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowAddModal(false)}>
                Отменить
              </button>
              <button type="submit" form="admin-add-user-form" className="admin-btn admin-btn--green">
                Добавить пользователя
              </button>
            </>
          }
        >
          <form id="admin-add-user-form" onSubmit={createUser}>
            <div className="admin-field">
              <label htmlFor="add-user-name">ФИО</label>
              <input
                id="add-user-name"
                required
                placeholder="Иванов Иван Иванович"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="admin-field-row">
              <div className="admin-field">
                <label htmlFor="add-user-phone">Телефон</label>
                <input
                  id="add-user-phone"
                  placeholder="+79099999999"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="add-user-email">Почта</label>
                <input
                  id="add-user-email"
                  required
                  type="email"
                  placeholder="ivanov@mail.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>
            <div className="admin-field">
              <span>Роль</span>
              <div className="admin-radio-group" style={{ marginTop: 8 }}>
                {[
                  { id: 'client', label: 'Клиент' },
                  { id: 'manager', label: 'Библиотекарь' },
                  { id: 'admin', label: 'Администратор' },
                ].map((role) => (
                  <label key={role.id} className="admin-radio">
                    <input
                      type="radio"
                      name="role"
                      checked={form.role === role.id}
                      onChange={() => setForm({ ...form, role: role.id })}
                    />
                    {role.label}
                  </label>
                ))}
              </div>
            </div>
          </form>
        </AdminModal>
      )}

      {chatUser && (
        <AdminChatPanel user={chatUser} onClose={() => setChatUser(null)} />
      )}
    </div>
  );
}
