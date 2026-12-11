(function () {
  const KEY = 'jse_cookie_choice';
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function banner() {
    if (document.getElementById('cookieBanner')) return;
    const el = document.createElement('div');
    el.id = 'cookieBanner';
    el.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:90;max-width:560px;margin:0 auto;background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.18);padding:20px;font-family:Inter,system-ui,sans-serif;';
    el.innerHTML = `
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#9d3e00;font-weight:700;">Cookies</p>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.5;color:#1a1c1a;">JS Europe utilise des cookies pour le panier et, si vous acceptez, pour mesurer la fréquentation. <a href="politique-cookies.html" style="color:#9d3e00;">Politique de cookies</a></p>
      <div id="cookieChoices" style="display:none;margin-bottom:12px;font-size:13px;color:#1a1c1a;">
        <label style="display:flex;gap:8px;margin-bottom:6px;"><input type="checkbox" checked disabled> Nécessaires (panier, session)</label>
        <label style="display:flex;gap:8px;"><input id="cookieStats" type="checkbox"> Statistiques</label>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="cookieAccept" type="button" style="flex:1;min-width:120px;background:#9d3e00;color:#fff;border:0;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">Tout accepter</button>
        <button id="cookieReject" type="button" style="flex:1;min-width:120px;background:#f4f3f1;color:#1a1c1a;border:0;border-radius:10px;padding:10px;font-weight:600;cursor:pointer;">Tout refuser</button>
        <button id="cookieCustom" type="button" style="flex:1;min-width:120px;background:transparent;color:#9d3e00;border:1px solid #9d3e00;border-radius:10px;padding:10px;font-weight:600;cursor:pointer;">Personnaliser</button>
      </div>`;
    document.body.appendChild(el);
    document.getElementById('cookieAccept').onclick = () => { save('all'); el.remove(); };
    document.getElementById('cookieReject').onclick = () => { save('necessary'); el.remove(); };
    document.getElementById('cookieCustom').onclick = () => {
      const box = document.getElementById('cookieChoices');
      if (box.style.display === 'none') { box.style.display = 'block'; return; }
      save(document.getElementById('cookieStats').checked ? 'stats' : 'necessary');
      el.remove();
    };
  }

  window.openCookieBanner = function () { try { localStorage.removeItem(KEY); } catch (e) {} banner(); };
  document.addEventListener('DOMContentLoaded', () => { if (!saved()) banner(); });
})();
