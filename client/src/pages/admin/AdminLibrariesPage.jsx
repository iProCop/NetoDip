import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { adminApi } from '../../api';
import AdminModal from '../../components/AdminModal';
import AdminPagination from '../../components/AdminPagination';
import { formatNumber, paginateItems } from '../../admin/utils';
import '../admin/admin-shared.css';

const PAGE_SIZE = 10;

export default function AdminLibrariesPage() {
  const navigate = useNavigate();
  const [libraries, setLibraries] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ name: '', address: '', description: '' });

  const loadLibraries = () => {
    adminApi.getLibraries(search).then(setLibraries).catch(() => setLibraries([]));
  };

  useEffect(() => {
    loadLibraries();
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const { items, totalPages } = useMemo(
    () => paginateItems(libraries, page, PAGE_SIZE),
    [libraries, page],
  );

  const createLibrary = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createLibrary(form);
      setShowAddModal(false);
      setForm({ name: '', address: '', description: '' });
      setMessage('Библиотека добавлена');
      loadLibraries();
    } catch (err) {
      setMessage(err.message || 'Ошибка при добавлении');
    }
  };

  return (
    <div>
      <div className="admin-page__header">
        <h1 className="admin-page__title">Библиотеки</h1>
        <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowAddModal(true)}>
          Добавить библиотеку
        </button>
      </div>

      {message && <p className="admin-message">{message}</p>}

      <div className="admin-search">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Введите ID библиотеки или адрес"
        />
        <Search size={20} />
      </div>

      <div className="admin-table-module">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: '10%' }}>ID</th>
              <th style={{ width: '30%' }}>Название библиотеки</th>
              <th style={{ width: '30%' }}>Адрес</th>
              <th style={{ width: '15%' }}>Всего книг</th>
              <th style={{ width: '15%' }}>Доступно</th>
            </tr>
          </thead>
          <tbody>
            {items.map((library) => (
              <tr
                key={library.id}
                className={selectedId === library.id ? 'is-selected' : ''}
                onClick={() => setSelectedId(library.id)}
                onDoubleClick={() => navigate(`/admin/libraries/${library.id}`)}
              >
                <td>{library.id}</td>
                <td>{library.name}</td>
                <td>{library.address}</td>
                <td>{formatNumber(library.totalBooks)}</td>
                <td>{formatNumber(library.availableBooks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />

      {showAddModal && (
        <AdminModal
          title="Добавить новую библиотеку"
          onClose={() => setShowAddModal(false)}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowAddModal(false)}>
                Отменить
              </button>
              <button type="submit" form="admin-add-library-form" className="admin-btn admin-btn--green">
                Добавить библиотеку
              </button>
            </>
          }
        >
          <form id="admin-add-library-form" onSubmit={createLibrary}>
            <div className="admin-field">
              <label htmlFor="add-library-name">Название</label>
              <input
                id="add-library-name"
                required
                placeholder="например, Центральная городская библиотека"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="add-library-address">Адрес</label>
              <input
                id="add-library-address"
                required
                placeholder="например, ул. Бауманская, д. 58/25"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="add-library-description">Описание</label>
              <textarea
                id="add-library-description"
                placeholder="например, Крупнейший центр чтения"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
