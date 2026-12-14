export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = { 'X-Requested-With': 'techxnom' };
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`/api/admin/${path}`, { method, headers, body: form || (body && JSON.stringify(body)) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== 'login' && path !== 'me') dispatchEvent(new Event('admin-signed-out'));
  if (!res.ok) throw new Error(data.error || 'The request failed.');
  return data;
}
