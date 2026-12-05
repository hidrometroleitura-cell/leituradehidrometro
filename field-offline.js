(() => {
  'use strict';
  const status = document.querySelector('#fieldStatus');
  const retry = document.querySelector('#fieldRetry');
  let generation = 0;
  const deadline = async promise => {
    let timer;
    try {
      return await Promise.race([promise, new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error('A preparação não terminou. Confira a conexão e tente novamente.')), 18000);
      })]);
    } finally { clearTimeout(timer); }
  };
  function verify(worker, repair) {
    const channel = new MessageChannel();
    return deadline(new Promise(resolve => {
      channel.port1.onmessage = event => resolve(event.data);
      worker.postMessage(repair ? 'repair-field' : 'verify-field', [channel.port2]);
    })).finally(() => channel.port1.close());
  }
  async function prepare(repair = false) {
    const current = ++generation;
    status.textContent = 'Verificando os arquivos de leitura neste celular…';
    retry.hidden = true;
    try {
      if (!navigator.serviceWorker || !window.isSecureContext) throw Error('Abra o endereço HTTPS publicado para preparar a leitura offline.');
      // Reuse an installed worker even if its update endpoint is unreachable.
      const sw = navigator.serviceWorker;
      const url = new URL('sw.js', location.href);
      const existing = await sw.getRegistration(url.href);
      if (!existing || existing.active?.scriptURL !== url.href) await deadline(sw.register(url.href));
      else if (navigator.onLine) existing.update().catch(() => {});
      await deadline(sw.ready);
      if (!sw.controller) {
        await deadline(new Promise(resolve => sw.addEventListener('controllerchange', resolve, {once:true})));
      }
      const result = await verify(sw.controller, repair === true);
      if (result.version !== '5.3.51' || !result.ready) throw Error('A atualização está incompleta. Com internet, reabra Leitura in loco e toque em Verificar.');
      const db = await KR2Storage.openOffline(); db.close();
      const state = JSON.parse(localStorage.getItem('kr2melo.hidrometro.v1') || '{}');
      if (current !== generation) return;
      if (!window.__KR2_MOBILE__) throw Error('A tela de leitura não terminou de abrir. Reabra a página e verifique a versão publicada.');
      if (state.blocks?.some(b => b.units?.length)) {
        status.textContent = 'Pronto para leitura offline. Cadastro e arquivos disponíveis neste celular.';
      } else {
        status.textContent = 'Arquivos disponíveis. Importe o cadastro com os apartamentos para começar.';
        retry.hidden = false;
      }
    } catch (e) {
      if (current !== generation) return;
      status.textContent = 'Preparo offline pendente. ' + e.message;
      retry.hidden = false;
    }
  }
  function connection() {
    document.querySelector('#fieldConnection').textContent = navigator.onLine ? 'Com conexão' : 'Sem conexão';
  }
  retry.onclick = () => prepare(true);
  navigator.serviceWorker?.addEventListener('controllerchange', prepare);
  window.addEventListener('online', connection);
  window.addEventListener('offline', connection);
  window.addEventListener('kr2-field-cadastro', prepare);
  connection(); prepare();
})();
