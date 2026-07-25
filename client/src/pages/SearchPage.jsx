import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { booksApi } from '../api';
import BookCard from '../components/BookCard';
import SearchForm from '../components/SearchForm';
import './SearchPage.css';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const initial = {
    title: searchParams.get('title') || '',
    author: searchParams.get('author') || '',
    dateStart: searchParams.get('dateStart') || '',
    dateEnd: searchParams.get('dateEnd') || '',
    yearFrom: searchParams.get('yearFrom') || '',
    yearTo: searchParams.get('yearTo') || '',
  };

  const loadBooks = async (filters = initial) => {
    setLoading(true);
    try {
      const params = {};
      if (filters.title) params.title = filters.title;
      if (filters.author) params.author = filters.author;
      if (filters.yearFrom) params.yearFrom = filters.yearFrom;
      if (filters.yearTo) params.yearTo = filters.yearTo;
      const data = await booksApi.search(params);
      setBooks(data);
    } catch (e) {
      console.error(e);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, [searchParams]);

  const handleSearch = (filters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  return (
    <div className="container search-page" style={{ paddingTop: 64 }}>
      <section className="section">
        <div className="search-hero">
          <div className="search-module">
            <SearchForm
              variant="hero"
              submitLabel="Найти книгу"
              initial={initial}
              onSearch={handleSearch}
            />
          </div>
          <div className="search-hero__image">
            <img src="/assets/libraries-hero.svg" alt="Читатель с книгой на карте" />
          </div>
        </div>
      </section>

      {!loading && books.length === 0 && (
        <div className="search-empty">
          <h2 className="search-empty__title">
            По вашему запросу ничего не найдено
          </h2>
          <p className="search-empty__text">
            К сожалению, по указанным данным книга не найдена. Проверьте правильность
            написания или попробуйте изменить параметры поиска (автор, название, дата).
          </p>
        </div>
      )}

      {loading ? (
        <p>Загрузка...</p>
      ) : books.length > 0 ? (
        <>
          <p style={{ marginBottom: 20, color: 'var(--color-text-muted)' }}>
            Найдено: {books.length} {books.length === 1 ? 'книга' : books.length < 5 ? 'книги' : 'книг'}
          </p>
          <div className="books-row">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                buttonLabel="Забронировать"
                dateStart={initial.dateStart}
                dateEnd={initial.dateEnd}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
