import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { managerApi } from '../../api';
import AdminModal from '../../components/AdminModal';
import AdminPagination from '../../components/AdminPagination';
import { formatNumber, paginateItems } from '../../admin/utils';
import '../admin/admin-shared.css';

const PAGE_SIZE = 8;

export default function ManagerLibraryCatalogPage() {
  const { id } = useParams();
  const [library, setLibrary] = useState(null);
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [showAddBook, setShowAddBook] = useState(false);
  const [showEditBook, setShowEditBook] = useState(null);
  const [showDeleteBook, setShowDeleteBook] = useState(null);
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    year: '',
    description: '',
    totalCopies: 1,
  });
  const [coverFile, setCoverFile] = useState(null);

  const loadData = () => {
    managerApi.getLibrary(id).then(setLibrary).catch(() => setLibrary(null));
    managerApi.getBooks(id).then(setBooks).catch(() => setBooks([]));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const { items, totalPages } = useMemo(
    () => paginateItems(books, page, PAGE_SIZE),
    [books, page],
  );

  const resetBookForm = () => {
    setBookForm({ title: '', author: '', year: '', description: '', totalCopies: 1 });
    setCoverFile(null);
  };

  const createBook = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', bookForm.title);
    fd.append('author', bookForm.author);
    fd.append('year', bookForm.year);
    fd.append('description', bookForm.description);
    fd.append('libraryId', id);
    fd.append('totalCopies', String(bookForm.totalCopies));
    if (coverFile) fd.append('coverImage', coverFile);

    try {
      await managerApi.createBook(fd);
      setShowAddBook(false);
      resetBookForm();
      setMessage('Книга добавлена');
      loadData();
    } catch {
      setMessage('Ошибка при добавлении книги');
    }
  };

  const openEditBook = (book) => {
    setShowEditBook(book);
    setBookForm({
      title: book.title,
      author: book.author,
      year: book.year || '',
      description: book.description || '',
      totalCopies: book.totalCopies || 1,
    });
    setCoverFile(null);
  };

  const saveBook = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', bookForm.title);
    fd.append('author', bookForm.author);
    fd.append('year', bookForm.year);
    fd.append('description', bookForm.description);
    fd.append('totalCopies', String(bookForm.totalCopies));
    if (coverFile) fd.append('coverImage', coverFile);

    try {
      await managerApi.updateBook(showEditBook.id, fd);
      setShowEditBook(null);
      resetBookForm();
      setMessage('Книга обновлена');
      loadData();
    } catch {
      setMessage('Ошибка при сохранении книги');
    }
  };

  const deleteBook = async () => {
    try {
      await managerApi.deleteBook(showDeleteBook.id);
      setShowDeleteBook(null);
      setMessage('Книга удалена');
      loadData();
    } catch (err) {
      setMessage(err.message || 'Ошибка удаления');
    }
  };

  if (!library) {
    return <p className="admin-message">Загрузка...</p>;
  }

  return (
    <div>
      <div className="admin-page__header">
        <h1 className="admin-page__title">{library.name}</h1>
        <Link to="/manager/books" className="admin-btn admin-btn--accent">
          <ArrowLeft size={18} />
          Назад
        </Link>
      </div>

      {message && <p className="admin-message">{message}</p>}

      <section className="admin-info-card">
        <h2>Информация</h2>
        <dl>
          <div><dt>Название</dt><dd>{library.name}</dd></div>
          <div><dt>Адрес</dt><dd>{library.address}</dd></div>
          <div><dt>Описание</dt><dd>{library.description || '—'}</dd></div>
          <div><dt>Всего книг</dt><dd>{formatNumber(library.totalBooks)}</dd></div>
          <div><dt>Доступно книг</dt><dd>{formatNumber(library.availableBooks)}</dd></div>
        </dl>
      </section>

      <div className="admin-page__header">
        <div className="admin-filters" style={{ marginBottom: 0 }}>
          <button type="button" className="admin-filter is-active">Все</button>
        </div>
        <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowAddBook(true)}>
          Добавить книгу
        </button>
      </div>

      <div className="admin-table-module">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Название</th>
              <th>Автор</th>
              <th>Год</th>
              <th>Описание</th>
              <th>Кол-во экземпляров</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map((book) => (
              <tr key={book.id}>
                <td>{book.id}</td>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.year || '—'}</td>
                <td>{book.description || '—'}</td>
                <td>{book.totalCopies}</td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="admin-btn admin-btn--ghost"
                      style={{ minHeight: 36, padding: '6px 10px', boxShadow: 'none' }}
                      onClick={() => openEditBook(book)}
                      aria-label="Редактировать"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger"
                      style={{ minHeight: 36, padding: '6px 10px', boxShadow: 'none' }}
                      onClick={() => setShowDeleteBook(book)}
                      aria-label="Удалить"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} />

      {(showAddBook || showEditBook) && (
        <AdminModal
          title={showEditBook ? 'Редактировать книгу' : 'Добавить книгу'}
          onClose={() => {
            setShowAddBook(false);
            setShowEditBook(null);
            resetBookForm();
          }}
          footer={
            <>
              <button
                type="button"
                className="admin-btn admin-btn--accent"
                onClick={() => {
                  setShowAddBook(false);
                  setShowEditBook(null);
                  resetBookForm();
                }}
              >
                Отменить
              </button>
              <button type="submit" form="manager-book-form" className="admin-btn admin-btn--green">
                Сохранить изменения
              </button>
            </>
          }
        >
          <form id="manager-book-form" onSubmit={showEditBook ? saveBook : createBook}>
            <div className="admin-field">
              <label htmlFor="manager-book-title">Название</label>
              <input
                id="manager-book-title"
                required
                placeholder="Например, Братья Карамазовы"
                value={bookForm.title}
                onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
              />
            </div>
            <div className="admin-field-row">
              <div className="admin-field">
                <label htmlFor="manager-book-author">Автор</label>
                <input
                  id="manager-book-author"
                  required
                  placeholder="Например, Достоевский Ф.М."
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="manager-book-year">Год издания</label>
                <input
                  id="manager-book-year"
                  placeholder="Например, 1998"
                  value={bookForm.year}
                  onChange={(e) => setBookForm({ ...bookForm, year: e.target.value })}
                />
              </div>
            </div>
            <div className="admin-field">
              <label htmlFor="manager-book-description">Описание</label>
              <textarea
                id="manager-book-description"
                placeholder="Добавьте описание"
                value={bookForm.description}
                onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
              />
            </div>
            <div className="admin-field-row">
              <div className="admin-field">
                <label>Кол-во экземпляров</label>
                <div className="admin-counter">
                  <button
                    type="button"
                    onClick={() =>
                      setBookForm({
                        ...bookForm,
                        totalCopies: Math.max(0, Number(bookForm.totalCopies) - 1),
                      })
                    }
                  >
                    −
                  </button>
                  <span>{bookForm.totalCopies}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setBookForm({
                        ...bookForm,
                        totalCopies: Number(bookForm.totalCopies) + 1,
                      })
                    }
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="admin-field">
                <label htmlFor="manager-book-cover">Обложка</label>
                <input
                  id="manager-book-cover"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                />
              </div>
            </div>
          </form>
        </AdminModal>
      )}

      {showDeleteBook && (
        <AdminModal
          onClose={() => setShowDeleteBook(null)}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--accent" onClick={() => setShowDeleteBook(null)}>
                Нет, вернуться назад
              </button>
              <button type="button" className="admin-btn admin-btn--danger" onClick={deleteBook}>
                Да, удалить книгу
              </button>
            </>
          }
        >
          <p className="admin-modal__confirm-text">Вы действительно хотите удалить эту книгу?</p>
        </AdminModal>
      )}
    </div>
  );
}
