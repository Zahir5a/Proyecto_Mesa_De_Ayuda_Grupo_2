const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3005'

const request = async (method, path, body) => {
  const headers = { 'Content-Type': 'application/json' };
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;

  const text = await res.text();

  if (text)
    data = JSON.parse(text)

  if (!res.ok) {
    const error = new Error(data?.message || `HTTP ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path, body) => request('DELETE', path, body)
}

export default api;

export function fallo(error) {
  const sinRespuesta = !error.data;
  return {
    ok: false,
    status: error.status,
    motivo: sinRespuesta ? 'conexion' : 'rechazo',
    mensaje: sinRespuesta ? 'No pudimos conectar con el servidor. Inténtalo otra vez.' : error.message,
    ...error.data
  };
}
