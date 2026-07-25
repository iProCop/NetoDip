import { ChevronLeft, ChevronRight } from 'lucide-react';

function buildPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  if (current > 3) pages.push('...');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i += 1) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

export default function AdminPagination({ page, totalPages, onChange }) {
  const pages = buildPages(page, totalPages);

  return (
    <div className="admin-pagination">
      <button
        type="button"
        className="admin-pagination__btn"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        aria-label="Предыдущая страница"
      >
        <ChevronLeft size={18} />
      </button>
      {pages.map((item, index) =>
        item === '...' ? (
          <span key={`dots-${index}`} className="admin-pagination__dots">
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={`admin-pagination__page${item === page ? ' is-active' : ''}`}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className="admin-pagination__btn"
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
        aria-label="Следующая страница"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
