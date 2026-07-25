const API_BASE = '';

export async function api(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try {
      const json = JSON.parse(text);
      message = json.message || json.error || text;
    } catch {
      // keep text
    }
    throw new Error(Array.isArray(message) ? message.join(', ') : message || 'Ошибка запроса');
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type');
  if (contentType?.includes('application/json')) {
    return response.json();
  }
  return null;
}

export const authApi = {
  login: (data) => api('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => api('/api/auth/logout', { method: 'POST' }),
  me: () => api('/api/auth/me'),
  register: (data) => api('/api/client/register', { method: 'POST', body: JSON.stringify(data) }),
};

export const booksApi = {
  search: (params) => {
    const query = new URLSearchParams(params).toString();
    return api(`/api/common/books?${query}`);
  },
  getById: (id) => api(`/api/common/books/${id}`),
};

export const librariesApi = {
  list: () => api('/api/common/libraries'),
};

export const rentalsApi = {
  create: (data) => api('/api/client/rentals', { method: 'POST', body: JSON.stringify(data) }),
  list: () => api('/api/client/rentals'),
};

export const adminApi = {
  getStats: () => api('/api/admin/stats'),
  createLibrary: (data) =>
    api('/api/admin/libraries', { method: 'POST', body: JSON.stringify(data) }),
  getLibraries: (search = '') => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return api(`/api/admin/libraries${query}`);
  },
  getLibrary: (id) => api(`/api/admin/libraries/${id}`),
  updateLibrary: (id, data) =>
    api(`/api/admin/libraries/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteLibrary: (id) => api(`/api/admin/libraries/${id}`, { method: 'DELETE' }),
  getBooks: (libraryId) => api(`/api/admin/books?libraryId=${libraryId}`),
  createBook: async (formData) => {
    const response = await fetch('/api/admin/books', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    if (!response.ok) throw new Error('Ошибка при добавлении книги');
    return response.json();
  },
  updateBook: async (id, formData) => {
    const response = await fetch(`/api/admin/books/${id}`, {
      method: 'PATCH',
      credentials: 'include',
      body: formData,
    });
    if (!response.ok) throw new Error('Ошибка при сохранении книги');
    return response.json();
  },
  deleteBook: (id) => api(`/api/admin/books/${id}`, { method: 'DELETE' }),
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api(`/api/admin/users?${query}`);
  },
  getUser: (id) => api(`/api/admin/users/${id}`),
  createUser: (data) =>
    api('/api/admin/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id, data) =>
    api(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteUser: (id) => api(`/api/admin/users/${id}`, { method: 'DELETE' }),
  updateProfile: (data) =>
    api('/api/admin/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  getUserSupportRequests: (userId) =>
    api(`/api/admin/support-requests?userId=${userId}`),
};

export const managerApi = {
  getStats: () => api('/api/manager/stats'),
  getLibraries: (search = '') => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return api(`/api/manager/libraries${query}`);
  },
  getLibrary: (id) => api(`/api/manager/libraries/${id}`),
  getBooks: (libraryId) => api(`/api/manager/books?libraryId=${libraryId}`),
  createBook: async (formData) => {
    const response = await fetch('/api/manager/books', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    if (!response.ok) throw new Error('Ошибка при добавлении книги');
    return response.json();
  },
  updateBook: async (id, formData) => {
    const response = await fetch(`/api/manager/books/${id}`, {
      method: 'PATCH',
      credentials: 'include',
      body: formData,
    });
    if (!response.ok) throw new Error('Ошибка при сохранении книги');
    return response.json();
  },
  deleteBook: (id) => api(`/api/manager/books/${id}`, { method: 'DELETE' }),
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api(`/api/manager/users?${query}`);
  },
  getUser: (id) => api(`/api/manager/users/${id}`),
  updateProfile: (data) =>
    api('/api/manager/profile', { method: 'PATCH', body: JSON.stringify(data) }),
};

export const supportApi = {
  clientList: (params) => {
    const query = new URLSearchParams(params).toString();
    return api(`/api/client/support-requests?${query}`);
  },
  managerList: (params) => {
    const query = new URLSearchParams(params).toString();
    return api(`/api/manager/support-requests?${query}`);
  },
  create: (text) =>
    api('/api/client/support-requests', { method: 'POST', body: JSON.stringify({ text }) }),
  getMessages: (id) => api(`/api/common/support-requests/${id}/messages`),
  sendMessage: (id, text) =>
    api(`/api/common/support-requests/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  markRead: (id, createdBefore) =>
    api(`/api/common/support-requests/${id}/messages/read`, {
      method: 'POST',
      body: JSON.stringify({ createdBefore }),
    }),
  close: (id) => api(`/api/manager/support-requests/${id}/close`, { method: 'POST' }),
};
