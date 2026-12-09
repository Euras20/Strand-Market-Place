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

function paintAccount() {
  const c = getCustomer();
  const links = new Set();
  document.querySelectorAll('a[aria-label="Compte pro"], a[aria-label="Compte"], a[aria-label="Mon compte"], a[aria-label="Connexion"]').forEach(a => links.add(a));
  document.querySelectorAll('.material-symbols-outlined').forEach(icon => {
    if ((icon.textContent || '').trim() === 'account_circle') {
      const a = icon.closest('a');
      if (a) links.add(a);
    }
  });
  links.forEach(a => {
    a.href = c ? 'compte.html' : 'connexion.html';
    a.setAttribute('aria-label', c ? 'Mon compte' : 'Connexion');
    if (c && c.first_name && !a.dataset.named) {
      const label = document.createElement('span');
      label.className = 'hidden lg:inline text-xs font-semibold ml-1';
      label.textContent = c.first_name;
      a.appendChild(label);
      a.dataset.named = '1';
    }
  });
}
function paintNav() {
  const c = getCustomer();
  const hello = document.getElementById('navHello');
  const name = document.getElementById('navName');
  const account = document.getElementById('navAccount');
  const orders = document.getElementById('navOrders');
  if (hello) hello.textContent = 'Bonjour';
  if (name) name.textContent = c ? (c.first_name || 'Mon compte') : 'Identifiez-vous';
  if (account) account.href = c ? 'compte.html' : 'connexion.html';
  if (orders) orders.href = c ? 'compte.html' : 'connexion.html';
}
document.addEventListener('DOMContentLoaded', () => { paintAccount(); paintNav(); });

function showSignupPopup() {
  if (getCustomer()) return;
  if (sessionStorage.getItem('agri_popup_closed')) return;
  if (!/index\.html$|\/$/.test(location.pathname) && location.pathname !== '/') return;

  const wrap = document.createElement('div');
  wrap.id = 'accountPopup';
  wrap.style.cssText = 'position:fixed;inset:0;background:rgba(26,28,26,.45);z-index:80;display:flex;align-items:center;justify-content:center;padding:16px;';
  wrap.innerHTML = `
    <div style="background:#fff;max-width:420px;width:100%;border-radius:16px;padding:24px;box-shadow:0 12px 40px rgba(0,0,0,.15);">
      <div style="font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#9d3e00;font-weight:700;">Offre bienvenue</div>
      <h2 style="font-size:22px;font-weight:700;margin:8px 0 6px;color:#1a1c1a;">Créez votre compte</h2>
      <p style="font-size:14px;color:#594238;line-height:1.5;margin:0 0 16px;">Inscrivez-vous et recevez un code de réduction à utiliser au moment du paiement.</p>
      <a href="inscription.html" style="display:block;text-align:center;background:#9d3e00;color:#fff;border-radius:10px;padding:12px;font-weight:600;text-decoration:none;">Créer mon compte</a>
      <button id="closePopup" type="button" style="margin-top:10px;width:100%;background:transparent;border:0;color:#5a5f62;font-size:14px;cursor:pointer;">Plus tard</button>
    </div>`;
  document.body.appendChild(wrap);
  document.getElementById('closePopup').onclick = () => {
    sessionStorage.setItem('agri_popup_closed', '1');
    wrap.remove();
  };
  wrap.addEventListener('click', (e) => { if (e.target === wrap) document.getElementById('closePopup').click(); });
}
document.addEventListener('DOMContentLoaded', () => setTimeout(showSignupPopup, 1200));
