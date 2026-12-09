const AUTH_KEY = 'agri_customer';
function getCustomer() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch { return null; }
}
function setCustomer(c) { localStorage.setItem(AUTH_KEY, JSON.stringify(c)); }
function clearCustomer() { localStorage.removeItem(AUTH_KEY); }
async function authRequest(path, body) {
  const base = window.API_BASE || 'https://marketplace-app-production-6dae1174.up.railway.app/api';
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Store-Code': 'agri' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Erreur');
  return data;
}
