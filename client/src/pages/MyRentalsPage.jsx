import { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookOpen, RotateCcw } from 'lucide-react';
import AccountLayout from '../components/AccountLayout';
import { rentalsApi } from '../api';
import {
  DEV_FALLBACK_BOOKS,
  getDevFallbackBookById,
  getRentalStatusLabel,
  mergeRentalsWithDemo,
} from '../data/devFallbackBooks';
import './MyRentalsPage.css';

const TABS = [
  { id: 'all', label: 'Все' },
  { id: 'reserved', label: 'Забронировано', icon: Bookmark },
  { id: 'returned', label: 'Возвращена', icon: RotateCcw },
];

function formatTableDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getBookCover(book) {
  if (!book) return '/assets/book-4.svg';
  if (book.coverImage && !/\/assets\/book-\d+\.svg$/i.test(book.coverImage)) {
    return book.coverImage;
  }
  const fallback =
    getDevFallbackBookById(book.id) ||
    DEV_FALLBACK_BOOKS.find((item) => item.title === book.title);
  return fallback?.coverImage || book.coverImage || '/assets/book-4.svg';
}

const STATUS_ICONS = {
  reserved: Bookmark,
  active: BookOpen,
  completed: RotateCcw,
};

function getStatusIcon(status) {
  return STATUS_ICONS[status] || null;
}

function matchesTab(rental, tab) {
  if (tab === 'all') return true;
  if (tab === 'reserved') return rental.status === 'reserved' || rental.status === 'active';
  if (tab === 'returned') return rental.status === 'completed' || rental.status === 'cancelled';
  return true;
}

export default function MyRentalsPage() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    rentalsApi
      .list()
      .then((data) => setRentals(mergeRentalsWithDemo(data)))
      .catch(() => setRentals(mergeRentalsWithDemo([])))
      .finally(() => setLoading(false));
  }, []);

  const filteredRentals = useMemo(
    () => rentals.filter((rental) => matchesTab(rental, tab)),
    [rentals, tab],
  );

  return (
    <AccountLayout plainPanel>
      <div className="my-books">
        <h1 className="my-books__title">Мои книги</h1>

        <div className="my-books__tabs" role="tablist" aria-label="Фильтр бронирований">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`my-books__tab ${tab === item.id ? 'is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.icon && <item.icon size={18} strokeWidth={2} aria-hidden="true" />}
              {item.label}
            </button>
          ))}
        </div>

        <div className="my-books-table-module">
          <table className="my-books-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Название книги / автор</th>
                <th>Библиотека</th>
                <th>Выдача</th>
                <th>Возврат</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="my-books-table__empty">
                    Загрузка...
                  </td>
                </tr>
              ) : filteredRentals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="my-books-table__empty">
                    {tab === 'reserved'
                      ? 'У вас пока нет активных бронирований'
                      : tab === 'returned'
                        ? 'Возвращённых книг пока нет'
                        : 'У вас пока нет бронирований'}
                  </td>
                </tr>
              ) : (
                filteredRentals.map((rental) => (
                  <tr key={rental.id}>
                    <td className="my-books-table__id">{rental.id}</td>
                    <td>
                      <div className="my-books-table__book">
                        <img
                          src={getBookCover(rental.book)}
                          alt=""
                          className="my-books-table__cover"
                        />
                        <p className="my-books-table__book-line">
                          {rental.book?.title || '—'}
                          <span className="my-books-table__book-muted">
                            {' / '}
                            {rental.book?.author || '—'}
                          </span>
                        </p>
                      </div>
                    </td>
                    <td>
                      <span className="my-books-table__library">{rental.library?.name || '—'}</span>
                    </td>
                    <td className="my-books-table__date">{formatTableDate(rental.dateStart)}</td>
                    <td className="my-books-table__date">{formatTableDate(rental.dateEnd)}</td>
                    <td>
                      {(() => {
                        const StatusIcon = getStatusIcon(rental.status);
                        if (!StatusIcon) {
                          return (
                            <span className="my-books-table__status-label">
                              {getRentalStatusLabel(rental.status)}
                            </span>
                          );
                        }
                        return (
                          <span
                            className="my-books-table__status"
                            title={getRentalStatusLabel(rental.status)}
                            aria-label={getRentalStatusLabel(rental.status)}
                          >
                            <StatusIcon size={18} strokeWidth={2} aria-hidden="true" />
                          </span>
                        );
                      })()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AccountLayout>
  );
}
