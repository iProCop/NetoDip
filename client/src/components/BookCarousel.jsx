import { useEffect, useState } from 'react';
import BookCard from './BookCard';
import './BookCarousel.css';

const VISIBLE_COUNT = 2;

export default function BookCarousel({ books, buttonLabel = 'Забронировать', dateStart, dateEnd }) {
  const [index, setIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(VISIBLE_COUNT);

  useEffect(() => {
    const updateVisibleCount = () => {
      if (window.innerWidth < 900) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1280) {
        setVisibleCount(2);
      } else {
        setVisibleCount(VISIBLE_COUNT);
      }
    };

    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  useEffect(() => {
    setIndex(0);
  }, [books.length, visibleCount]);

  if (!books.length) {
    return <p className="book-carousel-empty">Книги загружаются...</p>;
  }

  const maxIndex = Math.max(0, books.length - visibleCount);
  const safeIndex = Math.min(index, maxIndex);
  const visibleBooks = books.slice(safeIndex, safeIndex + visibleCount);
  const canPrev = safeIndex > 0;
  const canNext = safeIndex < maxIndex;

  return (
    <div className="book-carousel">
      <div className="book-carousel-track">
        {visibleBooks.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            buttonLabel={buttonLabel}
            dateStart={dateStart}
            dateEnd={dateEnd}
          />
        ))}
      </div>

      {books.length > visibleCount && (
        <div className="carousel-nav">
          <button
            type="button"
            className="carousel-btn"
            disabled={!canPrev}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            aria-label="Предыдущие книги"
          >
            ←
          </button>
          <button
            type="button"
            className="carousel-btn"
            disabled={!canNext}
            onClick={() => setIndex((i) => Math.min(maxIndex, i + 1))}
            aria-label="Следующие книги"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
