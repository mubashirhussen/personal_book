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

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, config);
  } catch {
    throw new ApiError(
      'Unable to reach the server. Please check that the backend is running.',
      0
    );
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
