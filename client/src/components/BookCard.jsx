import { Link } from 'react-router-dom';
import './BookCard.css';

const FALLBACK_COVERS = [
  '/assets/book-1.svg',
  '/assets/book-2.svg',
  '/assets/book-3.svg',
  '/assets/book-4.svg',
];

function BookField({ label, value, className = '', multiline = false }) {
  if (!value) return null;

  return (
    <div className={`book-card-h-field ${className}`.trim()}>
      <span className="book-card-h-label">{label}</span>
      {multiline ? (
        <p className="book-card-h-value book-card-h-value-multiline">{value}</p>
      ) : (
        <span className="book-card-h-value">{value}</span>
      )}
    </div>
  );
}

export default function BookCard({ book, buttonLabel = 'Забронировать', dateStart, dateEnd }) {
  const cover =
    book.coverImage || FALLBACK_COVERS[(Number(book.id) || 0) % FALLBACK_COVERS.length];

  const params = new URLSearchParams();
  if (dateStart) params.set('dateStart', dateStart);
  if (dateEnd) params.set('dateEnd', dateEnd);
  const query = params.toString();
  const bookUrl = `/books/${book.id}${query ? `?${query}` : ''}`;

  const libraryName =
    typeof book.library === 'string' ? book.library : book.library?.name;

  return (
    <article className="book-card-h">
      <div className="book-card-h-main">
        <div className="book-card-h-cover">
          <img src={cover} alt={book.title} />
        </div>
        <div className="book-card-h-body">
          <h3 className="book-card-h-title">{book.title}</h3>
          <BookField label="Автор: " value={book.author} />
          <BookField label="Год: " value={book.year} />
          <BookField
            label="Описание: "
            value={book.description}
            className="book-card-h-desc-field"
            multiline
          />
          <BookField
            label="Библиотека: "
            value={libraryName}
            className="book-card-h-library-field"
          />
        </div>
      </div>
      <Link
        to={bookUrl}
        className={`book-card-h-btn ${!book.isAvailable ? 'is-disabled' : ''}`}
        aria-disabled={!book.isAvailable}
        onClick={(e) => {
          if (!book.isAvailable) e.preventDefault();
        }}
      >
        {book.isAvailable ? buttonLabel : 'Нет в наличии'}
      </Link>
    </article>
  );
}
