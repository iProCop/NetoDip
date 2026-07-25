const LIBRARY_NEKRASOV = 'Центральная городская библиотека им. Н.А. Некрасова';
const LIBRARY_TURGENEV = 'Библиотека-читальня им. И.С. Тургенева';

export const DEV_FALLBACK_EDITOR_BOOKS = [
  {
    id: '1',
    title: 'Мастер и Маргарита',
    author: 'М.А. Булгаков',
    year: 1967,
    description:
      'Роман о добре и зле, любви и свободе. Один из главных шедевров русской литературы XX века.',
    coverImage: '/assets/book-covers/master-and-margarita.jpg',
    isAvailable: true,
    library: { name: LIBRARY_NEKRASOV },
  },
  {
    id: '2',
    title: 'Братья Карамазовы',
    author: 'Ф.М. Достоевский',
    year: 1880,
    description:
      'Философский роман о вере, семье и нравственном выборе — вершина творчества Достоевского.',
    coverImage: '/assets/book-covers/brothers-karamazov.jpg',
    isAvailable: true,
    library: { name: LIBRARY_NEKRASOV },
  },
  {
    id: '5',
    title: 'Евгений Онегин',
    author: 'А.С. Пушкин',
    year: 1833,
    description:
      'Роман в стихах о любви, дружбе и судьбе «лишнего человека» — основополагающее произведение русской литературы.',
    coverImage: '/assets/book-covers/onegin.jpg',
    isAvailable: true,
    library: { name: LIBRARY_NEKRASOV },
  },
  {
    id: '6',
    title: 'Преступление и наказание',
    author: 'Ф.М. Достоевский',
    year: 1866,
    description:
      'Психологический роман о нравственных исканиях, вине и возможности искупления.',
    coverImage: '/assets/book-covers/brothers-karamazov.jpg',
    isAvailable: true,
    library: { name: LIBRARY_NEKRASOV },
  },
];

export const DEV_FALLBACK_NEW_ARRIVALS = [
  {
    id: '3',
    title: 'Путь жизни',
    author: 'Л.Н. Толстой',
    year: 1910,
    description:
      'Сборник мыслей и нравственных правил, в котором Толстой размышляет о смысле жизни и духовном пути человека.',
    coverImage: '/assets/book-covers/path-of-life.jpg',
    isAvailable: true,
    library: { name: LIBRARY_TURGENEV },
  },
  {
    id: '4',
    title: 'Мертвые души',
    author: 'Н.В. Гоголь',
    year: 1842,
    description:
      'Сатирический роман о России первой половины XIX века — одно из ключевых произведений русской классики.',
    coverImage: '/assets/book-covers/dead-souls.jpg',
    isAvailable: true,
    library: { name: LIBRARY_TURGENEV },
  },
  {
    id: '7',
    title: 'Анна Каренина',
    author: 'Л.Н. Толстой',
    year: 1877,
    description:
      'Роман о любви, семье и обществе — одно из самых значимых произведений мировой литературы.',
    coverImage: '/assets/book-covers/path-of-life.jpg',
    isAvailable: true,
    library: { name: LIBRARY_TURGENEV },
  },
  {
    id: '8',
    title: 'Ревизор',
    author: 'Н.В. Гоголь',
    year: 1836,
    description:
      'Комедия о чиновничьем мирке и человеческих слабостях — классика русской драматургии.',
    coverImage: '/assets/book-covers/dead-souls.jpg',
    isAvailable: true,
    library: { name: LIBRARY_TURGENEV },
  },
];

/** @deprecated используйте DEV_FALLBACK_EDITOR_BOOKS */
export const DEV_FALLBACK_BOOKS = [
  ...DEV_FALLBACK_EDITOR_BOOKS,
  ...DEV_FALLBACK_NEW_ARRIVALS.filter(
    (book) => !DEV_FALLBACK_EDITOR_BOOKS.some((item) => item.id === book.id),
  ),
];

/** Наличие книг по библиотекам для страницы бронирования (макет Figma) */
export const DEV_FALLBACK_LIBRARY_STOCK = {
  1: { available: 3, total: 3 },
  2: { available: 2, total: 2 },
  3: { available: 2, total: 5 },
  4: { available: 1, total: 2 },
  5: { available: 0, total: 4 },
};

export const DEV_FALLBACK_LIBRARIES = [
  {
    id: 1,
    name: LIBRARY_TURGENEV,
    address: 'г. Москва, ул. Большая Никитская, 58',
  },
  {
    id: 2,
    name: LIBRARY_NEKRASOV,
    address: 'г. Москва, ул. Большая Никитская, 36',
  },
  {
    id: 3,
    name: 'Центральная городская библиотека',
    address: 'г. Москва, ул. Большая Никитская, 15',
  },
  {
    id: 4,
    name: 'Центральная детская библиотека им. А.С. Пушкина',
    address: 'г. Москва, ул. Воронцово Поле, 17',
  },
  {
    id: 5,
    name: 'Библиотека № 151 им. У.И. Черушина',
    address: 'г. Москва, ул. Чертановская, 2',
  },
];

export function getDevFallbackBookById(id) {
  return DEV_FALLBACK_BOOKS.find((book) => String(book.id) === String(id)) || null;
}

export function mergeBookWithFallback(book) {
  if (!book) return null;
  const fallback = getDevFallbackBookById(book.id);
  if (!fallback) return book;

  return {
    ...book,
    title: fallback.title,
    author: fallback.author,
    year: fallback.year ?? book.year,
    description: fallback.description ?? book.description,
    coverImage: fallback.coverImage || book.coverImage,
    library: book.library || fallback.library,
    isAvailable: book.isAvailable ?? fallback.isAvailable,
  };
}

/** Демо-брони для страницы «Мои книги» — макет booksbron.png */
export const DEV_FALLBACK_RENTALS = [
  {
    id: '1',
    status: 'reserved',
    dateStart: '2025-08-10',
    dateEnd: '2025-08-25',
    book: {
      id: '1',
      title: 'Мастер и Маргарита',
      author: 'М.А. Булгаков',
      coverImage: '/assets/book-covers/master-and-margarita.jpg',
    },
    library: {
      id: String(DEV_FALLBACK_LIBRARIES[1].id),
      name: LIBRARY_NEKRASOV,
    },
  },
  {
    id: '2',
    status: 'completed',
    dateStart: '2025-04-15',
    dateEnd: '2025-04-30',
    book: {
      id: '2',
      title: 'Братья Карамазовы',
      author: 'Ф.М. Достоевский',
      coverImage: '/assets/book-covers/brothers-karamazov.jpg',
    },
    library: {
      id: String(DEV_FALLBACK_LIBRARIES[1].id),
      name: LIBRARY_NEKRASOV,
    },
  },
  {
    id: '3',
    status: 'completed',
    dateStart: '2024-09-05',
    dateEnd: '2024-09-28',
    book: {
      id: '3',
      title: 'Путь жизни',
      author: 'Л.Н. Толстой',
      coverImage: '/assets/book-covers/path-of-life.jpg',
    },
    library: {
      id: String(DEV_FALLBACK_LIBRARIES[0].id),
      name: LIBRARY_TURGENEV,
    },
  },
  {
    id: '4',
    status: 'completed',
    dateStart: '2024-03-12',
    dateEnd: '2024-04-02',
    book: {
      id: '4',
      title: 'Мертвые души',
      author: 'Н.В. Гоголь',
      coverImage: '/assets/book-covers/dead-souls.jpg',
    },
    library: {
      id: String(DEV_FALLBACK_LIBRARIES[0].id),
      name: LIBRARY_TURGENEV,
    },
  },
  {
    id: '5',
    status: 'completed',
    dateStart: '2023-10-22',
    dateEnd: '2023-11-05',
    book: {
      id: '5',
      title: 'Евгений Онегин',
      author: 'А.С. Пушкин',
      coverImage: '/assets/book-covers/onegin.jpg',
    },
    library: {
      id: String(DEV_FALLBACK_LIBRARIES[1].id),
      name: LIBRARY_NEKRASOV,
    },
  },
];

export function mergeRentalsWithDemo(apiRentals) {
  const existingIds = new Set((apiRentals || []).map((rental) => String(rental.id)));
  const demos = DEV_FALLBACK_RENTALS.filter((rental) => !existingIds.has(String(rental.id)));
  return [...(apiRentals || []), ...demos];
}

export function getRentalStatusLabel(status) {
  switch (status) {
    case 'reserved':
      return 'Забронирована';
    case 'active':
      return 'Читается';
    case 'completed':
      return 'Возвращена';
    case 'cancelled':
      return 'Отменена';
    default:
      return status || '—';
  }
}
