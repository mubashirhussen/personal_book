const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  const { body, headers, ...rest } = options;

  const config = {
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...rest,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...config,
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new ApiError(
        'The server is taking too long to respond. It may be waking up—please try again in a moment.',
        408
      );
    }
    throw new ApiError(
      'Unable to reach the server. Please check that the backend is running.',
      0
    );
  } finally {
    clearTimeout(timeoutId);
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || 'Something went wrong. Please try again.',
      response.status,
      payload?.errors || null
    );
  }

  return payload;
}

export const authApi = {
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  login: (data) => request('/auth/login', { method: 'POST', body: data }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me', { method: 'GET' }),
};

export const booksApi = {
  list: ({ status = '', tag = '' } = {}) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (tag) params.set('tag', tag);
    const query = params.toString();
    return request(`/books${query ? `?${query}` : ''}`, { method: 'GET' });
  },
  get: (id) => request(`/books/${id}`, { method: 'GET' }),
  create: (data) => request('/books', { method: 'POST', body: data }),
  update: (id, data) => request(`/books/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/books/${id}`, { method: 'DELETE' }),
};

export const dashboardApi = {
  stats: () => request('/dashboard', { method: 'GET' }),
};

export const catalogueApi = {
  list: ({ q = '', category = '', status = '', sort = 'title', page = 1, limit = 18 } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (status) params.set('status', status);
    if (sort) params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', String(limit));
    return request(`/catalogue?${params.toString()}`, { method: 'GET' });
  },
  get: (id) => request(`/catalogue/${id}`, { method: 'GET' }),
  categories: () => request('/catalogue/categories', { method: 'GET' }),
};

export const myBooksApi = {
  list: ({ status = '', category = '' } = {}) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (category) params.set('category', category);
    const query = params.toString();
    return request(`/my-books${query ? `?${query}` : ''}`, { method: 'GET' });
  },
  add: ({ catalogueBookId, status = 'want-to-read' }) =>
    request('/my-books', { method: 'POST', body: { catalogueBookId, status } }),
  updateStatus: (recordId, status) =>
    request(`/my-books/${recordId}/status`, { method: 'PATCH', body: { status } }),
  remove: (recordId) => request(`/my-books/${recordId}`, { method: 'DELETE' }),
};

export const adminApi = {
  dashboard: () => request('/admin/dashboard', { method: 'GET' }),
  listCatalogue: ({ q = '', category = '', includeArchived = false, page = 1, limit = 20 } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    params.set('includeArchived', String(includeArchived));
    params.set('page', String(page));
    params.set('limit', String(limit));
    return request(`/admin/catalogue?${params.toString()}`, { method: 'GET' });
  },
  createBook: (data) => request('/admin/catalogue', { method: 'POST', body: data }),
  updateBook: (id, data) => request(`/admin/catalogue/${id}`, { method: 'PUT', body: data }),
  archiveOrDelete: (id) => request(`/admin/catalogue/${id}`, { method: 'DELETE' }),
  restoreBook: (id) => request(`/admin/catalogue/${id}/restore`, { method: 'PATCH' }),
  bulkImport: (books) => request('/admin/catalogue/import', { method: 'POST', body: { books } }),
};

export const goalsApi = {
  list: () => request('/reading-goals', { method: 'GET' }),
  save: (data) => request('/reading-goals', { method: 'POST', body: data }),
  update: (id, target) => request(`/reading-goals/${id}`, { method: 'PUT', body: { target } }),
};

export const progressApi = {
  get: ({ year, month } = {}) => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const params = new URLSearchParams({ today });
    if (year) params.set('year', String(year));
    if (month) params.set('month', String(month));
    return request(`/reading-progress?${params.toString()}`, { method: 'GET' });
  },
};

export const sessionsApi = {
  list: () => request('/reading-sessions', { method: 'GET' }),
  create: (data) => request('/reading-sessions', { method: 'POST', body: data }),
  remove: (id) => request(`/reading-sessions/${id}`, { method: 'DELETE' }),
};

export const ratingsApi = {
  getForBook: (bookId) => request(`/ratings/book/${bookId}`, { method: 'GET' }),
  save: (catalogueBookId, rating) =>
    request('/ratings', { method: 'POST', body: { catalogueBookId, rating } }),
  remove: (bookId) => request(`/ratings/book/${bookId}`, { method: 'DELETE' }),
};

export const reviewsApi = {
  mine: () => request('/reviews/mine', { method: 'GET' }),
  getForBook: (bookId) => request(`/reviews/book/${bookId}`, { method: 'GET' }),
  create: (data) => request('/reviews', { method: 'POST', body: data }),
  update: (id, data) => request(`/reviews/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),
};

export const notesApi = {
  getForBook: (bookId) => request(`/notes/book/${bookId}`, { method: 'GET' }),
  create: (data) => request('/notes', { method: 'POST', body: data }),
  update: (id, data) => request(`/notes/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/notes/${id}`, { method: 'DELETE' }),
};

export const highlightsApi = {
  getForBook: (bookId) => request(`/highlights/book/${bookId}`, { method: 'GET' }),
  create: (data) => request('/highlights', { method: 'POST', body: data }),
  update: (id, data) => request(`/highlights/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/highlights/${id}`, { method: 'DELETE' }),
};

export const recommendationsApi = {
  forYou: (limit = 12) => request(`/recommendations?limit=${limit}`, { method: 'GET' }),
  similar: (bookId, limit = 8) =>
    request(`/recommendations/similar/${bookId}?limit=${limit}`, { method: 'GET' }),
  popular: (limit = 12) => request(`/recommendations/popular?limit=${limit}`, { method: 'GET' }),
  trending: (limit = 12) => request(`/recommendations/trending?limit=${limit}`, { method: 'GET' }),
  dismiss: (bookId) => request(`/recommendations/${bookId}/dismiss`, { method: 'POST' }),
};

export const challengesApi = {
  list: () => request('/challenges', { method: 'GET' }),
  mine: () => request('/my-challenges', { method: 'GET' }),
  join: (id) => request(`/challenges/${id}/join`, { method: 'POST' }),
  leave: (id) => request(`/challenges/${id}/leave`, { method: 'DELETE' }),
};

export const achievementsApi = {
  list: () => request('/achievements', { method: 'GET' }),
  mine: () => request('/my-achievements', { method: 'GET' }),
};

export const calendarApi = {
  month: (year, month) =>
    request(`/reading-calendar?year=${year}&month=${month}`, { method: 'GET' }),
  day: (date) => request(`/reading-calendar/day/${date}`, { method: 'GET' }),
  activity: ({ from = '', to = '' } = {}) => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const q = params.toString();
    return request(`/reading-activity${q ? `?${q}` : ''}`, { method: 'GET' });
  },
  statistics: (year) => request(`/reading-statistics?year=${year}`, { method: 'GET' }),
};
