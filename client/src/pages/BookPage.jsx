import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BookOpen, CalendarDays } from 'lucide-react';
import { booksApi, rentalsApi } from '../api';
import {
  DEV_FALLBACK_LIBRARIES,
  DEV_FALLBACK_LIBRARY_STOCK,
  getDevFallbackBookById,
  mergeBookWithFallback,
} from '../data/devFallbackBooks';
import './BookPage.css';

function isPlaceholderCover(cover) {
  return !cover || /\/assets\/book-\d+\.svg$/i.test(cover);
}

function resolveBookForDisplay(book) {
  const merged = mergeBookWithFallback(book);
  if (merged?.coverImage && !isPlaceholderCover(merged.coverImage)) {
    return merged;
  }

  const fallback = getDevFallbackBookById(book?.id);
  if (fallback) return mergeBookWithFallback(book);

  return book;
}

function getLibraryStock(book, libraryId) {
  const bookLibraryId = book.libraryId || book.library?.id;
  if (bookLibraryId && String(bookLibraryId) === String(libraryId)) {
    return {
      available: book.availableCopies ?? (book.isAvailable ? 1 : 0),
      total: book.totalCopies ?? 1,
    };
  }

  return DEV_FALLBACK_LIBRARY_STOCK[libraryId] || { available: 1, total: 2 };
}

function isLibraryAvailable(stock) {
  return stock.available > 0;
}

export default function BookPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [book, setBook] = useState(null);
  const [libraries, setLibraries] = useState([]);
  const [selectedLibrary, setSelectedLibrary] = useState(null);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const fromUrlStart = searchParams.get('dateStart');
    const fromUrlEnd = searchParams.get('dateEnd');
    if (fromUrlStart) setDateStart(fromUrlStart);
    if (fromUrlEnd) setDateEnd(fromUrlEnd);
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setLoadError('');

      let bookData = null;

      try {
        bookData = await booksApi.getById(id);
      } catch {
        bookData = null;
      }

      if (cancelled) return;

      const resolvedBook = bookData || getDevFallbackBookById(id);
      if (!resolvedBook) {
        setLoadError('Книга не найдена');
        setLoading(false);
        return;
      }

      const resolvedLibraries = DEV_FALLBACK_LIBRARIES;

      setBook(resolveBookForDisplay(resolvedBook));
      setLibraries(resolvedLibraries);

      const defaultLibrary =
        resolvedLibraries.find((lib) => isLibraryAvailable(getLibraryStock(resolvedBook, lib.id)))
          ?? resolvedLibraries[0];

      const libraryName =
        typeof resolvedBook.library === 'string'
          ? resolvedBook.library
          : resolvedBook.library?.name;
      const matchedLibrary = resolvedLibraries.find((lib) => lib.name === libraryName);
      const candidate = matchedLibrary || defaultLibrary;
      const stock = candidate ? getLibraryStock(resolvedBook, candidate.id) : null;
      setSelectedLibrary(
        candidate && stock && isLibraryAvailable(stock) ? candidate.id : defaultLibrary?.id ?? null,
      );

      setLoading(false);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleRent = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'client') {
      setError('Бронировать книги могут только клиенты');
      return;
    }

    if (!selectedLibrary) {
      setError('Выберите библиотеку');
      return;
    }

    const stock = getLibraryStock(book, selectedLibrary);
    if (!isLibraryAvailable(stock)) {
      setError('В выбранной библиотеке нет доступных экземпляров');
      return;
    }

    try {
      const rental = await rentalsApi.create({
        bookId: Number(book.id),
        libraryId: selectedLibrary,
        dateStart,
        dateEnd,
      });
      navigate('/booking-success', {
        state: {
          book,
          library: libraries.find((l) => String(l.id) === String(selectedLibrary)),
          dateStart,
          dateEnd,
          rentalId: rental.id,
        },
      });
    } catch (err) {
      setError(err.message || 'Не удалось оформить бронирование. Запустите сервер (npm start).');
    }
  };

  const handleLibrarySelect = (lib, stock) => {
    if (!isLibraryAvailable(stock)) return;
    setSelectedLibrary(lib.id);
  };

  if (loading) {
    return (
      <div className="container booking-page">
        <p>Загрузка...</p>
      </div>
    );
  }

  if (loadError || !book) {
    return (
      <div className="container booking-page">
        <p>{loadError || 'Книга не найдена'}</p>
        <Link to="/search" style={{ color: 'var(--color-text-muted)' }}>
          ← Назад к поиску
        </Link>
      </div>
    );
  }

  const cover = book.coverImage || '/assets/book-4.svg';

  return (
    <div className="container booking-page">
      <div className="booking-page__header-gap" aria-hidden="true" />
      <div className="booking-page__hero">
        <h1 className="booking-page__title">
          Бронирование книги «{book.title}»
        </h1>

        <article className="booking-book-card">
          <div className="booking-book-card__cover">
            <img src={cover} alt={book.title} />
          </div>
          <div className="booking-book-card__body">
            <h2 className="booking-book-card__title">{book.title}</h2>
            <p className="booking-book-card__field">
              <span className="booking-book-card__label">Автор: </span>
              {book.author}
            </p>
            {book.year && (
              <p className="booking-book-card__field">
                <span className="booking-book-card__label">Год: </span>
                {book.year}
              </p>
            )}
            {book.description && (
              <p className="booking-book-card__field booking-book-card__field--desc">
                <span className="booking-book-card__label">Описание: </span>
                {book.description}
              </p>
            )}
          </div>
        </article>
      </div>

      <form onSubmit={handleRent}>
        <section className="booking-section">
          <h2 className="booking-section__title">Выберите библиотеку</h2>
          <div className="booking-libraries">
            {libraries.map((lib) => {
              const stock = getLibraryStock(book, lib.id);
              const disabled = !isLibraryAvailable(stock);
              const selected = String(selectedLibrary) === String(lib.id);

              return (
                <button
                  type="button"
                  key={lib.id}
                  className={`booking-library-card ${selected ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
                  onClick={() => handleLibrarySelect(lib, stock)}
                  disabled={disabled}
                >
                  <div className="booking-library-card__info">
                    <h3 className="booking-library-card__name">{lib.name}</h3>
                    <p className="booking-library-card__address">{lib.address}</p>
                  </div>
                  <div className="booking-library-card__meta">
                    <BookOpen size={22} strokeWidth={2} />
                    <span className="booking-library-card__stock">
                      {stock.available}/{stock.total}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="booking-section">
          <h2 className="booking-section__title">Выберите период бронирования</h2>
          <div className="booking-period__fields">
            <div className="booking-field">
              <label htmlFor="booking-date-start">Выдача книги</label>
              <div className="booking-date-input">
                <input
                  id="booking-date-start"
                  type="date"
                  required
                  value={dateStart}
                  onChange={(e) => setDateStart(e.target.value)}
                />
                <CalendarDays size={20} className="booking-date-input__icon" aria-hidden="true" />
              </div>
            </div>
            <div className="booking-field">
              <label htmlFor="booking-date-end">Возврат книги</label>
              <div className="booking-date-input">
                <input
                  id="booking-date-end"
                  type="date"
                  required
                  value={dateEnd}
                  min={dateStart}
                  onChange={(e) => setDateEnd(e.target.value)}
                />
                <CalendarDays size={20} className="booking-date-input__icon" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        {error && <p className="booking-page__error">{error}</p>}

        <div className="booking-submit-wrap">
          <button type="submit" className="btn-booking-submit">
            Подтвердить бронирование
          </button>
        </div>
      </form>
    </div>
  );
}
