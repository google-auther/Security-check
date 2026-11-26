(() => {
  const $ = id => document.getElementById(id);
  const code = sessionStorage.getItem('cs_admin_code');
  if (!code) { location.replace('index.html'); return; }

  function send(payload) {
    return new Promise((resolve, reject) => {
      const url = window.CS_CONFIG?.SCRIPT_URL || '';
      if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(url)) {
        reject(new Error('config.js ගොනුවේ නිවැරදි Apps Script URL එක සකස් කරන්න.')); return;
      }
      const nonce = 'cs_' + Date.now() + '_' + Math.random().toString(36).slice(2);
      const name = 'cs_admin_frame_' + nonce;
      const iframe = document.createElement('iframe'); iframe.name = name; iframe.hidden = true;
      const form = document.createElement('form'); form.method = 'POST'; form.action = url; form.target = name; form.hidden = true;
      Object.entries({ ...payload, nonce }).forEach(([key, value]) => {
        const input = document.createElement('input'); input.name = key; input.value = String(value ?? ''); form.appendChild(input);
      });
      let finished = false;
      const cleanup = () => { removeEventListener('message', listener); iframe.remove(); form.remove(); };
      const timer = setTimeout(() => { if (finished) return; finished = true; cleanup(); reject(new Error('Server response timeout. Check Apps Script deployment and URL.')); }, 20000);
      const listener = event => {
        const data = event.data;
        if (!data || data.source !== 'CS_SECURE_LOGIN' || data.nonce !== nonce || finished) return;
        finished = true; clearTimeout(timer); cleanup();
        data.ok ? resolve(data) : reject(new Error(data.error || 'Request failed'));
      };
      addEventListener('message', listener); document.body.append(iframe, form); form.submit();
    });
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  async function load() {
    $('refreshBtn').disabled = true; $('adminStatus').textContent = 'Loading…';
    try {
      const result = await send({ action: 'get_logs', admin_code: code });
      const rows = result.logs || [];
      $('totalCount').textContent = rows.length;
      $('adminCount').textContent = rows.filter(row => String(row[3]).toLowerCase().includes('admin')).length;
      $('userCount').textContent = rows.filter(row => !String(row[3]).toLowerCase().includes('admin')).length;
      $('logRows').innerHTML = rows.length
        ? rows.slice().reverse().map(row => `<tr><td>${esc(row[0])}</td><td>${esc(row[1])}</td><td>${esc(row[2])}</td><td>${esc(row[3])}</td><td><span class="status-pill ${String(row[4]).toLowerCase().includes('failed') ? 'bad' : ''}">${esc(row[4])}</span></td></tr>`).join('')
        : '<tr><td colspan="5" class="empty">No records yet.</td></tr>';
      $('updatedAt').textContent = 'Updated: ' + new Date().toLocaleString();
      $('adminStatus').textContent = '';
    } catch (error) {
      $('adminStatus').textContent = error.message;
      $('logRows').innerHTML = '<tr><td colspan="5" class="empty">Could not load records.</td></tr>';
      if (String(error.message).toLowerCase().includes('admin verification')) {
        sessionStorage.removeItem('cs_admin_code'); location.replace('index.html');
      }
    } finally { $('refreshBtn').disabled = false; }
  }
  $('refreshBtn').addEventListener('click', load);
  $('signOutLink').addEventListener('click', () => { sessionStorage.removeItem('cs_admin_code'); sessionStorage.removeItem('cs_admin_user'); });
  load();
})();
