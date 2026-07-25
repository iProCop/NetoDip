import BookCarousel from '../components/BookCarousel';
import SearchForm from '../components/SearchForm';
import { DEV_FALLBACK_EDITOR_BOOKS, DEV_FALLBACK_NEW_ARRIVALS } from '../data/devFallbackBooks';
import './HomePage.css';

export default function HomePage() {
  const editorBooks = DEV_FALLBACK_EDITOR_BOOKS;
  const newArrivals = DEV_FALLBACK_NEW_ARRIVALS;

  return (
    <div className="container home-page" style={{ paddingTop: 64 }}>
      <section className="section">
        <div className="search-hero">
          <SearchForm variant="hero" submitLabel="Найти книгу" />
          <div className="search-hero__image">
            <img src="/assets/stack-of-books-2.svg" alt="Стопка книг" />
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Выбор редакции</h2>
        <BookCarousel books={editorBooks} />
      </section>

      <section className="section about-section" id="about">
        <div className="about-band">
          <div className="about-band__inner">
            <div className="about-band__content">
              <h2 className="about-band__title">О нас</h2>
              <div className="about-band__text">
                <p>
                  Наш сервис — это единый портал, соединяющий все крупнейшие и малые
                  библиотеки Москвы. Здесь работают лучшие библиотекари, краеведы и
                  историки города, бережно собирающие и описывающие книжные сокровища
                  столицы. Через наш агрегатор вы сможете быстро найти любую книгу — от
                  редких дореволюционных изданий до новинок современной литературы.
                </p>
                <p>
                  Достаточно ввести название или автора и система покажет, в каких
                  библиотеках есть нужный экземпляр. Вы можете выбрать удобный филиал,
                  забронировать книгу онлайн и забрать её в назначенное время.
                </p>
                <p>
                  Сервис охватывает все округа Москвы, так что любимые книги всегда
                  окажутся рядом.
                </p>
              </div>
            </div>
            <div className="about-band__visual" aria-hidden="true">
              <img
                className="about-band__bg"
                src="/assets/amorphous-shape-3.svg"
                alt=""
              />
              <img
                className="about-band__book"
                src="/assets/stack-of-books-1.svg"
                alt=""
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Новые поступления</h2>
        <BookCarousel books={newArrivals} />
      </section>

      <section className="section">
        <h2 className="section-title">Библиотеки Москвы</h2>
        <div className="home-map">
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
