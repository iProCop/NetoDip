import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SearchForm.css';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function SearchForm({
  initial = {},
  onSearch,
  compact = false,
  variant = 'default',
  submitLabel,
}) {
  const navigate = useNavigate();
  const isHero = variant === 'hero';

  const [filters, setFilters] = useState({
    title: initial.title || '',
    author: initial.author || '',
    dateStart: initial.dateStart || todayIso(),
    dateEnd: initial.dateEnd || '',
    yearFrom: initial.yearFrom || '',
    yearTo: initial.yearTo || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(filters);
      return;
    }
    const params = new URLSearchParams();
    if (filters.title) params.set('title', filters.title);
    if (filters.author) params.set('author', filters.author);
    if (filters.dateStart) params.set('dateStart', filters.dateStart);
    if (filters.dateEnd) params.set('dateEnd', filters.dateEnd);
    if (!isHero) {
      if (filters.yearFrom) params.set('yearFrom', filters.yearFrom);
      if (filters.yearTo) params.set('yearTo', filters.yearTo);
    }
    navigate(`/search?${params.toString()}`);
  };

  if (isHero) {
    return (
      <form className="hero-panel hero-search-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Название</label>
          <input
            placeholder="Например, Евгений Онегин"
            value={filters.title}
            onChange={(e) => setFilters({ ...filters, title: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Автор</label>
          <input
            placeholder="Например, Пушкин А.С."
            value={filters.author}
            onChange={(e) => setFilters({ ...filters, author: e.target.value })}
          />
        </div>
        <div className="form-row-dates">
          <div className="form-group">
            <label>Выдача книги</label>
            <input
              type="date"
              value={filters.dateStart}
              min={todayIso()}
              onChange={(e) => setFilters({ ...filters, dateStart: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Возврат книги</label>
            <input
              type="date"
              value={filters.dateEnd}
              min={filters.dateStart || todayIso()}
              onChange={(e) => setFilters({ ...filters, dateEnd: e.target.value })}
            />
          </div>
        </div>
        <div className="hero-search-form__submit-wrap">
          <button type="submit" className="btn-search-submit">
            {submitLabel || 'Найти книгу'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form className={compact ? '' : 'hero-panel'} onSubmit={handleSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : '1fr 1fr', gap: 16 }}>
        <div className="form-group">
          <label>Название</label>
          <input
            placeholder="Три товарища"
            value={filters.title}
            onChange={(e) => setFilters({ ...filters, title: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Автор</label>
          <input
            placeholder="Эрих Мария Ремарк"
            value={filters.author}
            onChange={(e) => setFilters({ ...filters, author: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Год (от)</label>
          <input
            type="number"
            placeholder="1900"
            value={filters.yearFrom}
            onChange={(e) => setFilters({ ...filters, yearFrom: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Год (до)</label>
          <input
            type="number"
            placeholder="2026"
            value={filters.yearTo}
            onChange={(e) => setFilters({ ...filters, yearTo: e.target.value })}
          />
        </div>
      </div>
      <button type="submit" className="btn btn-accent" style={{ marginTop: 8, width: compact ? 'auto' : '100%' }}>
        {submitLabel || (compact ? 'Найти' : 'Найти книгу')}
      </button>
    </form>
  );
}
