import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { managerApi } from '../../api';
import { formatNumber } from '../../admin/utils';
import '../admin/admin-shared.css';
import './ManagerBooksPage.css';

export default function ManagerBooksPage() {
  const [libraries, setLibraries] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [library, setLibrary] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    managerApi.getLibraries().then((data) => {
      setLibraries(data);
      if (data.length) setSelectedId(String(data[0].id));
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    managerApi.getLibrary(selectedId).then(setLibrary).catch(() => setLibrary(null));
  }, [selectedId]);

  const selectedLibrary = libraries.find((item) => String(item.id) === String(selectedId));

  return (
    <div className="manager-books">
      <h1 className="admin-page__title">Книги</h1>
      <p className="manager-books__hint">
        Выберите одну из библиотек из списка. Книга будет добавлена именно в выбранную библиотеку.
      </p>

      <div className="manager-books__picker">
        <button
          type="button"
          className="manager-books__picker-toggle"
          onClick={() => setDropdownOpen((value) => !value)}
        >
          <span>{selectedLibrary?.name || 'Выберите библиотеку'}</span>
          <ChevronDown size={20} />
        </button>

        {dropdownOpen && (
          <ul className="manager-books__picker-list">
            {libraries.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={String(item.id) === String(selectedId) ? 'is-active' : ''}
                  onClick={() => {
                    setSelectedId(String(item.id));
                    setDropdownOpen(false);
                  }}
                >
                  <span className="manager-books__picker-num">{index + 1}</span>
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {library && (
        <section className="manager-books__info admin-info-card">
          <h2>Информация</h2>
          <dl>
            <div><dt>Название</dt><dd>{library.name}</dd></div>
            <div><dt>Адрес</dt><dd>{library.address}</dd></div>
            <div><dt>Описание</dt><dd>{library.description || '—'}</dd></div>
            <div><dt>Всего книг</dt><dd>{formatNumber(library.totalBooks)}</dd></div>
            <div><dt>Доступно книг</dt><dd>{formatNumber(library.availableBooks)}</dd></div>
          </dl>
          <div className="admin-info-card__actions">
            <Link to={`/manager/books/${library.id}`} className="admin-btn admin-btn--green">
              Добавить книгу
            </Link>
            <Link to={`/manager/books/${library.id}`} className="admin-btn admin-btn--accent">
              Открыть каталог
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
