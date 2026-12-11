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
    if (c && c.first_name && !a.dataset.named && !a.querySelector('#navName')) {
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
    <div id="popupCard" style="background:#fff;max-width:440px;width:100%;border-radius:20px;padding:28px;box-shadow:0 20px 50px rgba(0,0,0,.2);transform:translateY(-40px);opacity:0;transition:transform .45s ease,opacity .45s ease;">
      <div style="display:inline-block;background:#fff3ec;color:#9d3e00;font-weight:800;font-size:28px;border-radius:12px;padding:6px 14px;">−10 %</div>
      <h2 style="font-size:26px;font-weight:800;margin:14px 0 6px;color:#1a1c1a;">Votre code vous attend</h2>
      <p style="font-size:15px;color:#594238;line-height:1.5;margin:0 0 18px;">Créez votre compte JS Europe. Le code −10 % arrive par email, à utiliser au paiement.</p>
      <a href="inscription.html" style="display:block;text-align:center;background:#9d3e00;color:#fff;border-radius:12px;padding:14px;font-weight:700;text-decoration:none;font-size:16px;">Créer mon compte</a>
      <button id="closePopup" type="button" style="margin-top:10px;width:100%;background:transparent;border:0;color:#5a5f62;font-size:14px;cursor:pointer;">Plus tard</button>
    </div>`;
  document.body.appendChild(wrap);
  requestAnimationFrame(() => { const c = document.getElementById('popupCard'); if (c) { c.style.transform = 'translateY(0)'; c.style.opacity = '1'; } });
  document.getElementById('closePopup').onclick = () => {
    sessionStorage.setItem('agri_popup_closed', '1');
    wrap.remove();
  };
  wrap.addEventListener('click', (e) => { if (e.target === wrap) document.getElementById('closePopup').click(); });
}
document.addEventListener('DOMContentLoaded', () => setTimeout(showSignupPopup, 1200));
