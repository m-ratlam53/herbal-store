
export const BACKEND = process.env.E2E_BACKEND_URL || 'http://localhost:5050';

export function api(context) {
  const req = context.request;
  const h = (data) => ({ data, headers: { 'Content-Type': 'application/json' } });

  return {
    get: (path) => req.get(`${BACKEND}${path}`),
    post: (path, data) => req.post(`${BACKEND}${path}`, h(data)),
    put: (path, data) => req.put(`${BACKEND}${path}`, h(data)),
    patch: (path, data) => req.patch(`${BACKEND}${path}`, h(data)),
    delete: (path) => req.delete(`${BACKEND}${path}`),
  };
}

export async function loginAsApi(request, email, password) {
  const res = await request.post(`${BACKEND}/api/auth/login`, {
    data: { email, password },
  });
  if (!res.ok()) throw new Error(`loginAsApi(${email}) failed: ${res.status()}`);
  return request;
}
