(() => {
  const $ = id => document.getElementById(id);
  const cards = ['loginCard', 'adminCodeCard', 'resultCard', 'failedCard'];
  const show = id => cards.forEach(card => $(card).classList.toggle('hidden', card !== id));
  const cfg = window.CS_CONFIG || {};
  const endpoint = () => cfg.SCRIPT_URL || '';
  $('year').textContent = new Date().getFullYear();
  let currentUser = { username: '', fullname: '' };

  function sendToSheet(payload) {
    return new Promise((resolve, reject) => {
      const url = endpoint();
      if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(url)) {
        reject(new Error('config.js ගොනුවේ නිවැරදි Apps Script Web App URL එක (/exec) දාන්න.'));
        return;
      }
      const nonce = 'cs_' + Date.now() + '_' + Math.random().toString(36).slice(2);
      const frameName = 'cs_frame_' + nonce;
      const iframe = document.createElement('iframe');
      iframe.name = frameName; iframe.hidden = true;
      const form = document.createElement('form');
      form.method = 'POST'; form.action = url; form.target = frameName; form.hidden = true;
      Object.entries({ ...payload, nonce }).forEach(([key, value]) => {
        const input = document.createElement('input'); input.name = key; input.value = String(value ?? ''); form.appendChild(input);
      });
      let finished = false;
      const cleanup = () => { window.removeEventListener('message', onMessage); form.remove(); iframe.remove(); };
      const timer = setTimeout(() => {
        if (finished) return; finished = true; cleanup();
        reject(new Error('Server එකෙන් පිළිතුරක් ලැබුණේ නැහැ. Apps Script deployment සහ URL පරීක්ෂා කරන්න.'));
      }, 20000);
      const onMessage = event => {
        const data = event.data;
        if (!data || data.source !== 'CS_SECURE_LOGIN' || data.nonce !== nonce || finished) return;
        finished = true; clearTimeout(timer); cleanup();
        if (data.ok) resolve(data); else reject(new Error(data.error || 'Request failed'));
      };
      window.addEventListener('message', onMessage);
      document.body.append(iframe, form);
      form.submit();
    });
  }

  $('loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    currentUser = { username: $('username').value.trim(), fullname: $('fullname').value.trim() };
    if (!currentUser.username || !currentUser.fullname) return;
    $('continueBtn').disabled = true; $('message').textContent = 'Connecting…';
    const isAdmin = currentUser.username.toLowerCase() === String(cfg.ADMIN_USERNAME || '').trim().toLowerCase() &&
      currentUser.fullname.toLowerCase() === String(cfg.ADMIN_FULLNAME || '').trim().toLowerCase();
    try {
      if (isAdmin) {
        $('message').textContent = ''; show('adminCodeCard'); $('adminCode').focus();
      } else {
        await sendToSheet({ action: 'record_user', username: currentUser.username, fullname: currentUser.fullname });
        show('resultCard');
      }
    } catch (error) { $('message').textContent = error.message; }
    finally { $('continueBtn').disabled = false; }
  });

  $('adminForm').addEventListener('submit', async event => {
    event.preventDefault(); $('adminBtn').disabled = true; $('adminMessage').textContent = 'Verifying…';
    try {
      const code = $('adminCode').value;
      await sendToSheet({ action: 'admin_login', username: currentUser.username, fullname: currentUser.fullname, admin_code: code });
      sessionStorage.setItem('cs_admin_code', code);
      sessionStorage.setItem('cs_admin_user', JSON.stringify(currentUser));
      location.href = 'admin.html';
    } catch (error) {
      $('adminMessage').textContent = error.message;
      show('failedCard');
    } finally { $('adminBtn').disabled = false; }
  });

  $('backBtn').addEventListener('click', () => { $('adminCode').value = ''; $('message').textContent = ''; show('loginCard'); });
  $('retryBtn').addEventListener('click', () => { $('adminCode').value = ''; $('adminMessage').textContent = ''; show('adminCodeCard'); $('adminCode').focus(); });
})();
