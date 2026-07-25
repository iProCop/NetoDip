import { Link, useLocation, Navigate } from 'react-router-dom';
import { BookOpen, MapPin, CalendarDays } from 'lucide-react';
import './BookingSuccessPage.css';
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function BookingSuccessPage() {
  const { state } = useLocation();

  if (!state?.book) return <Navigate to="/" />;

  const { book, library, dateStart, dateEnd } = state;
  const libraryName = library?.name || book.library?.name || '—';
  const libraryAddress = library?.address || book.library?.address || '—';

  return (
    <div className="container booking-success-page">
      <div className="booking-success-page__header-gap" aria-hidden="true" />

      <h1 className="booking-success-page__title">Бронирование успешно оформлено!</h1>

      <section className="booking-success-module">
        <div className="booking-success-module__visual">
          <img src="/assets/books.svg" alt="" />
        </div>

        <div className="booking-success-module__info">
          <p className="booking-success-module__lead">
            Книга будет ожидать вас в выбранной библиотеке.
          </p>

          <div className="booking-success-details">
            <p className="booking-success-details__line">
              <BookOpen size={22} strokeWidth={2} className="booking-success-details__icon" aria-hidden="true" />
              <span>
                {book.title}
                <span className="booking-success-details__muted"> / {book.author}</span>
              </span>
            </p>
            <p className="booking-success-details__line">
              <MapPin size={22} strokeWidth={2} className="booking-success-details__icon" aria-hidden="true" />
              <span>
                {libraryName}
                <span className="booking-success-details__muted"> / {libraryAddress}</span>
              </span>
            </p>
            <p className="booking-success-details__line">
              <CalendarDays size={22} strokeWidth={2} className="booking-success-details__icon" aria-hidden="true" />
              <span>
                <span className="booking-success-details__muted">Дата получения: </span>
                {formatDate(dateStart)}
                <span className="booking-success-details__muted"> / Дата возврата: </span>
                {formatDate(dateEnd)}
              </span>
            </p>
          </div>
          <p className="booking-success-module__note">
            Пожалуйста, заберите книгу в указанный срок. Если вы не успеете, бронь автоматически
            снимется
          </p>

          <div className="booking-success-actions">
            <Link to="/" className="btn-booking-success btn-booking-success--primary">
              На главную
            </Link>
            <Link to="/my-rentals" className="btn-booking-success btn-booking-success--secondary">
              Мои бронирования
            </Link>
          </div>
        </div>
      </section>

      <section className="booking-success-map">
        <h2 className="booking-success-map__title">Библиотека на карте</h2>
        <div className="booking-success-map__frame">
          <iframe
            title="Карта библиотек Москвы"
            src="https://www.openstreetmap.org/export/embed.html?bbox=37.3192%2C55.5815%2C37.9456%2C55.9575&layer=mapnik&marker=55.7558%2C37.6173"
            loading="lazy"
          />
        </div>
      </section>
    </div>
  );
}
