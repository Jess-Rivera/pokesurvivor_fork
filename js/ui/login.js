/* ============ login.js — start: sign in, create account or guest ============ */
G.LoginUI = (() => {
  const $ = G.UI.$;
  let mode = 'login';

  function init() {
    document.querySelectorAll('#scr-login .tab').forEach((t) => {
      t.onclick = () => setMode(t.dataset.tab);
    });
    $('login-form').onsubmit = async (e) => {
      e.preventDefault();
      $('login-err').textContent = '';
      $('btn-auth').disabled = true;
      const fn = mode === 'login' ? G.DB.login : G.DB.register;
      const r = await fn($('f-user').value, $('f-pass').value);
      $('btn-auth').disabled = false;
      if (!r.ok) {
        $('login-err').textContent = r.error;
        return;
      }
      $('f-pass').value = '';
      G.Flow.afterLogin();
    };
    $('btn-guest').onclick = () => {
      G.DB.playAsGuest();
      G.Flow.afterLogin();
    };
    $('f-forgot').onclick = (e) => {
      e.preventDefault();
      $('login-err').textContent = '';
      $('forgot-note').classList.toggle('hidden');
    };
  }

  function setMode(m) {
    mode = m;
    document.querySelectorAll('#scr-login .tab').forEach((t) => t.classList.toggle('on', t.dataset.tab === m));
    $('btn-auth').textContent = m === 'login' ? 'Entrar' : 'Crear cuenta';
    $('f-pass').autocomplete = m === 'login' ? 'current-password' : 'new-password';
    $('login-err').textContent = '';
  }

  function open() {
    G.UI.chrome(false);
    G.UI.show('scr-login');
    if (!G.DB.storageOk) $('login-err').textContent = 'Este navegador no deja guardar datos: juega como invitado.';
    $('login-mode').textContent = 'Your game is saved only in this browser.';
    setTimeout(() => $('f-user').focus(), 50);
  }

  return { init, open };
})();
