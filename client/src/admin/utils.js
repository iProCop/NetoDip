export const ADMIN_ROLE_LABELS = {
  client: 'Клиент',
  manager: 'Библиотекарь',
  admin: 'Администратор',
};

export function getRoleLabel(role) {
  return ADMIN_ROLE_LABELS[role] || role;
}

export function formatAdminDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatAdminDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatNumber(value) {
  return new Intl.NumberFormat('ru-RU').format(value || 0);
}

export function getGreetingName(name) {
  if (!name) return 'администратор';
  return name.trim().split(/\s+/)[0];
}

export function paginateItems(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    totalPages,
  };
}
