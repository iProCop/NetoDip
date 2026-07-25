import { Link } from 'react-router-dom';
import './NotFoundPage.css';

export default function NotFoundPage() {
  return (
    <div className="not-found-page">
      <img
        src="/assets/amorphous-shape-1.svg"
        alt=""
        className="not-found-page__shape not-found-page__shape--top"
        aria-hidden="true"
      />
      <img
        src="/assets/amorphous-shape-3.svg"
        alt=""
        className="not-found-page__shape not-found-page__shape--bottom"
        aria-hidden="true"
      />

      <div className="not-found-page__inner">
        <div className="not-found-page__visual">
          <img src="/assets/books.svg" alt="" className="not-found-page__books" />
        </div>

        <div className="not-found-page__content">
          <h1 className="not-found-page__label">Ошибка</h1>
          <p className="not-found-page__code" aria-hidden="true">
            404
          </p>
          <p className="not-found-page__message">
            Упс, кажется что-то
            <br />
            пошло не так
          </p>
          <Link to="/" className="not-found-page__btn">
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
}
