import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, MessageCircle, Search, User, Users } from 'lucide-react';
import { managerApi } from '../../api';
import AdminChatPanel from '../../components/AdminChatPanel';
import AdminPagination from '../../components/AdminPagination';
import {
  formatAdminDateTime,
  getRoleLabel,
  paginateItems,
} from '../../admin/utils';
import '../admin/admin-shared.css';

const FILTERS = [
  { id: '', label: 'Все', icon: Users },
  { id: 'bookings', label: 'С бронями', icon: Bookmark },
  { id: 'messages', label: 'С сообщениями', icon: MessageCircle },
];

const PAGE_SIZE = 10;

export default function ManagerUsersPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [chatUser, setChatUser] = useState(null);

  useEffect(() => {
    managerApi
      .getUsers({ search, filter })
      .then(setUsers)
      .catch(() => setUsers([]));
  }, [search, filter]);

  useEffect(() => {
    setPage(1);
  }, [search, filter]);

  const { items, totalPages } = useMemo(
    () => paginateItems(users, page, PAGE_SIZE),
    [users, page],
  );

  return (
    <div>
      <h1 className="admin-page__title">Пользователи</h1>

      <div className="admin-search">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Введите имя пользователя, id или почту"
        />
        <Search size={20} />
      </div>

      <div className="admin-filters">
        {FILTERS.map((item) => (
          <button
            key={item.id || 'all'}
            type="button"
            className={`admin-filter${filter === item.id ? ' is-active' : ''}`}
            onClick={() => setFilter(item.id)}
          >
            <item.icon size={16} />
            {item.label}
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
                onDoubleClick={() => navigate(`/manager/users/${user.id}`)}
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
                    <User size={18} />
                    {getRoleLabel(user.role)}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost manager-chat-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setChatUser(user);
                    }}
                    aria-label="Открыть чат"
                  >
                    <MessageCircle size={18} />
                    {user.hasUnreadMessages && <span className="manager-chat-btn__dot" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />

      {chatUser && (
        <AdminChatPanel user={chatUser} onClose={() => setChatUser(null)} mode="manager" />
      )}
    </div>
  );
}
