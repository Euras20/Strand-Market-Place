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
    <div id="popupCard" style="background:#fff;max-width:440px;width:100%;border-radius:16px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.2);transform:translateY(-40px);opacity:0;transition:transform .45s ease,opacity .45s ease;">
      <div style="background:#3d2b22;color:#fff;text-align:center;padding:32px 24px 28px;position:relative;">
        <button id="closePopup" type="button" style="position:absolute;top:12px;right:12px;background:transparent;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1;">×</button>
        <div style="font-size:28px;margin-bottom:8px;">🎁</div>
        <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#ffb694;font-weight:600;">Votre avantage bienvenue</div>
        <div style="font-size:36px;font-weight:800;margin:8px 0 4px;letter-spacing:-0.02em;">–10 % OFFERTS</div>
        <div style="font-size:14px;color:rgba(255,255,255,.85);">Équipez-vous mieux, dépensez moins.</div>
      </div>
      <div style="padding:28px 24px;text-align:center;">
        <h2 style="font-size:20px;font-weight:700;margin:0 0 12px;color:#1a1c1a;">Vos projets méritent le meilleur.</h2>
        <p style="font-size:14px;color:#5a5f62;line-height:1.5;margin:0 0 8px;">Que vous soyez particulier, artisan, agriculteur ou entreprise, bénéficiez de notre offre de bienvenue en créant votre compte JS Europe.</p>
        <p style="font-size:14px;color:#5a5f62;margin:0 0 20px;">Votre code de réduction vous sera envoyé directement par e-mail.</p>
        <a href="inscription.html" style="display:block;text-align:center;background:#9d3e00;color:#fff;border-radius:10px;padding:14px;font-weight:700;text-decoration:none;font-size:15px;">Obtenir mon code de réduction</a>
        <button type="button" onclick="document.getElementById('closePopup').click()" style="margin-top:12px;width:100%;background:transparent;border:0;color:#8a817c;font-size:13px;cursor:pointer;">Non merci, je poursuis ma visite</button>
        <div style="margin-top:8px;font-size:12px;color:#b0a9a4;">Gratuit · Sans engagement</div>
      </div>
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
