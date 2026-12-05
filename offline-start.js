(async function() {
  'use strict';
  const key = 'kr2melo.hidrometro.v1', activeKey = 'kr2melo.desktop.activeSession';
  const sessionKey = 'kr2melo.desktop.session', readyKey = 'kr2melo.desktop.ready';
  const APP_VERSION = '5.3.51', APP_UPDATED_AT = '05/12/2026';
  const entry = new URL(location.href);
  try {
    if (!entry.search && !entry.hash && localStorage.getItem('kr2melo.resumeField') === '1') {
      location.replace(new URL('mobile.html', entry).href);
      return;
    }
  } catch {}
  const shell = document.querySelector('.app-shell');
  shell.hidden = true;
  const panel = document.createElement('main');
  panel.style.cssText = 'max-width:680px;margin:60px auto;padding:24px';
  panel.innerHTML = `<article class="card">
    <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#181818;color:#fff;padding:10px 16px;border-radius:8px;margin-bottom:18px;font-size:13px">
      <span><strong style="color:#ff1100">KR²MELO</strong> · Versão em execução: <b style="color:#00e5ff">v${APP_VERSION}</b></span>
      <span>Última atualização: <b>${APP_UPDATED_AT}</b></span>
    </div>
    <h1>Iniciar o painel</h1>
    <p><a class="secondary" href="mobile.html">Abrir leitura offline do celular</a></p>
    <p id="startupStatus" role="status">Preparando a abertura.</p>
    <p>Escolha um BKP completo do painel ou continue com os dados já salvos neste navegador. Ao encerrar, baixe um BKP atualizado.</p>
    <label for="startupFile">Escolher arquivo BKP</label>
    <input id="startupFile" type="file" accept=".json,application/json" disabled>
    <pre id="startupPreview" style="white-space:pre-wrap;overflow-wrap:anywhere"></pre>
    <div class="button-row" style="display:flex;gap:10px;flex-wrap:wrap">
      <button id="startupContinue" class="primary" disabled>Conferi o arquivo · Iniciar</button>
      <button id="startupExisting" class="secondary" hidden>Continuar com dados deste navegador</button>
      <button id="startupExport" class="secondary" hidden>Baixar BKP dos dados salvos</button>
      <button id="previousCopy" class="secondary" type="button">Baixar base anterior à importação</button>
      <button id="startupRetry" class="secondary" type="button">Tentar novamente</button>
    </div>
  </article>`;
  document.body.append(panel);
  const status = panel.querySelector('#startupStatus'), input = panel.querySelector('#startupFile');
  const button = panel.querySelector('#startupContinue'), existingButton = panel.querySelector('#startupExisting');
  const exportButton = panel.querySelector('#startupExport'), retryButton = panel.querySelector('#startupRetry');
  const preview = panel.querySelector('#startupPreview');
  let totalFile = null;
  let token = '', incoming = null, selection = 0, busy = false, locked = false;
  const loadedScripts = new Set();
  const assertCurrent = () => {
    if (locked || localStorage.getItem(activeKey) !== token) throw new Error('Outra sessão foi aberta. Recarregue para usar a sessão atual.');
  };
  window.KR2DesktopSession = { assertCurrent };
  retryButton.onclick = () => location.reload();
  const recoveryButton = panel.querySelector('#previousCopy');
  if (recoveryButton) recoveryButton.onclick = async () => {
    try {
      const raw = await window.KR2Storage.previous();
      const href = URL.createObjectURL(new Blob([raw], {type:'application/json'}));
      const a = document.createElement('a'); a.href=href; a.download='kr2melo-base-anterior.json';
      a.click(); setTimeout(() => URL.revokeObjectURL(href), 1000);
    } catch(e) { status.textContent=e.message; }
  };
  function lock() {
    locked = true; shell.hidden = true; document.body.append(panel); panel.hidden = false;
    input.disabled = true; button.disabled = true; existingButton.disabled = true;
    status.textContent = 'Outra sessão foi aberta. Seus dados foram preservados. Recarregue para continuar na sessão atual.';
  }
  window.addEventListener('storage', event => { if (event.key === activeKey && event.newValue !== token) lock(); });
  async function loadApp() {
    assertCurrent();
    if (!window.__kr2StartupWriteGuard) {
      const write = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
      Storage.prototype.setItem = function(k, v) { if (this === localStorage && String(k).startsWith('kr2melo.')) assertCurrent(); return write.call(this, k, v); };
      Storage.prototype.removeItem = function(k) { if (this === localStorage && String(k).startsWith('kr2melo.')) assertCurrent(); return remove.call(this, k); };
      window.__kr2StartupWriteGuard = true;
    }
    for (const src of ['sync.js','financial.js','auditor.js','history-bills.js','dashboard.js','reading-average.js','app.js']) {
      if (loadedScripts.has(src)) continue;
      await new Promise((resolve, reject) => {
        const script = document.createElement('script'); script.src = src;
        script.onload = () => { loadedScripts.add(src); resolve(); };
        script.onerror = () => { script.remove(); reject(new Error('Não foi possível carregar ' + src + '. Confira os arquivos publicados e tente novamente.')); };
        document.body.append(script);
      });
    }
    assertCurrent(); panel.remove(); shell.hidden = false;
    document.querySelector('.sidebar-foot').textContent = `v${APP_VERSION} (${APP_UPDATED_AT}) · Dados preservados no navegador`;
  }
  function validatedExisting() {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    try { return window.KR2Backup.validate(JSON.parse(raw)); } catch { return null; }
  }
  function restoreControls(error) {
    panel.hidden = false; document.body.append(panel); shell.hidden = true;
    status.textContent = error.message || String(error); busy = false;
    input.disabled = locked; button.disabled = locked || !incoming;
    existingButton.disabled = locked || !validatedExisting();
  }
  try {
    const url = new URL(location.href);
    const loopback = ['127.0.0.1','localhost','[::1]'].includes(url.hostname);
    const launcherSession = loopback ? url.searchParams.get('session') : null;
    token = launcherSession || localStorage.getItem(activeKey) || crypto.randomUUID();
    localStorage.setItem(activeKey, token);
    if (localStorage.getItem(activeKey) !== token) throw new Error('O navegador não confirmou o armazenamento da sessão.');
    sessionStorage.setItem(sessionKey, token);
    // Não há limpeza automática nem dependência das marcas resetComplete antigas.
    // Filas, fotos, configurações e dados de recuperação são mantidos.
    input.disabled = false;
    const existing = validatedExisting();
    existingButton.hidden = !existing;
    exportButton.hidden = !localStorage.getItem(key);
    status.textContent = existing ? 'Há dados salvos. Você pode continuar ou selecionar outro BKP.' : 'Escolha o BKP completo do painel para começar.';
    exportButton.onclick = () => {
      try {
        const raw = localStorage.getItem(key); if (!raw) throw new Error('Nenhum dado local disponível.');
        const payload = { exportedAt: new Date().toISOString(), appVersion: APP_VERSION, state: JSON.parse(raw) };
        const href = URL.createObjectURL(new Blob([JSON.stringify(payload)], { type: 'application/json' }));
        const a = document.createElement('a'); a.href = href; a.download = 'kr2melo-bkp-antes-da-importacao.json';
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href), 1000);
      } catch (error) { status.textContent = 'Não foi possível exportar os dados locais: ' + error.message; }
    };
    existingButton.onclick = async () => {
      if (busy || locked) return;
      busy = true; input.disabled = true; button.disabled = true; existingButton.disabled = true;
      try {
        assertCurrent(); if (!validatedExisting()) throw new Error('Os dados salvos não são um BKP completo válido. Selecione um arquivo.');
        sessionStorage.setItem(readyKey, token); await loadApp();
      } catch (error) { restoreControls(error); }
    };
    input.onchange = async () => {
      const currentSelection = ++selection; incoming = null; totalFile = null; button.disabled = true; preview.textContent = '';
      const file = input.files?.[0]; if (!file) return;
      try {
        assertCurrent(); const parsed = JSON.parse(await file.text());
        if (currentSelection !== selection) return;
        const candidate = window.KR2Backup.validate(parsed); assertCurrent(); incoming = candidate; totalFile = parsed.kind === 'KR2MELO_FULL_BROWSER_BACKUP' ? parsed : null;
        preview.textContent = `Arquivo: ${file.name}\nExportado: ${parsed.exportedAt || 'data não informada'}\n` + incoming.blocks.map(b => `${b.name || 'Sem nome'} · ${b.month} · ${b.units.length} unidades`).join('\n');
        status.textContent = 'Confira o arquivo e as competências antes de iniciar.'; button.disabled = false;
      } catch (error) { if (currentSelection === selection) { incoming = null; status.textContent = error.message; } }
    };
    button.onclick = async () => {
      if (busy || locked) return;
      busy = true; button.disabled = true; input.disabled = true; existingButton.disabled = true;
      try {
        assertCurrent(); if (!incoming) throw new Error('Selecione um BKP válido.');
        const json = JSON.stringify(incoming), previous = localStorage.getItem(key);
        if (totalFile) {
          await window.KR2Storage.restoreTotal(totalFile, assertCurrent);
        } else {
        if (previous && previous !== json) {
          if (!confirm('Substituir os dados atuais deste navegador pelo BKP selecionado?\n\nBaixe antes o BKP dos dados salvos. Uma cópia anterior também será preservada localmente. Leituras locais mais recentes continuam nos registros de recuperação e podem ser recuperadas pelo painel.')) { busy = false; input.disabled = false; button.disabled = false; existingButton.disabled = !validatedExisting(); return; }
          await window.KR2Storage.checkpoint(previous);
          assertCurrent();
        }
        localStorage.setItem(key, json);
        if (localStorage.getItem(key) !== json) throw new Error('O navegador não confirmou a gravação do BKP.');
        }
        sessionStorage.setItem(readyKey, token); await loadApp();
      } catch (error) { restoreControls(error); }
    };
    if (sessionStorage.getItem(readyKey) === token && existing) await existingButton.onclick();
  } catch (error) { status.textContent = 'Não foi possível abrir o painel: ' + error.message + ' Seus dados não foram apagados. Use Tentar novamente.'; }
})();
