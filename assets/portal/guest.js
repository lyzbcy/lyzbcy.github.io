(() => {
  const box = document.getElementById('guest');
  if (!box) return;
  const message = document.getElementById('guest-status'),
    retry = document.getElementById('guest-retry'),
    widget = box.querySelector('.giscus');
  let timer,
    loaded = false;
  function status(text, failed = false) {
    clearTimeout(timer);
    message.textContent = text;
    retry.hidden = !failed;
  }
  function boot() {
    if (!box.open || loaded) return;
    loaded = true;
    status('正在连接 GitHub 留言板…');
    timer = setTimeout(() => status('连接较慢。可以直接在 GitHub 留言，或通过邮件联系。', true), 12000);
    const s = document.createElement('script');
    Object.assign(s.dataset, {
      repo: 'lyzbcy/lyzbcy.github.io',
      repoId: 'R_kgDOQMgcsQ',
      category: 'Announcements',
      categoryId: 'DIC_kwDOQMgcsc4DCIAs',
      mapping: 'number',
      term: '5',
      reactionsEnabled: '1',
      emitMetadata: '1',
      inputPosition: 'top',
      theme: 'dark',
      lang: 'zh-CN',
    });
    s.src = 'https://giscus.app/client.js';
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.onerror = () => status('留言板暂时没能加载。可以改用上面的链接。', true);
    widget.append(s);
  }
  window.addEventListener('message', (e) => {
    if (e.origin !== 'https://giscus.app' || e.source !== widget.querySelector('iframe')?.contentWindow)
      return;
    const event = e.data?.giscus;
    if (event?.error) status('暂时无法读取留言，请在 GitHub 查看。', true);
    else if (event?.discussion) status('');
  });
  retry.onclick = () => {
    history.replaceState(null, '', '#guest');
    location.reload();
  };
  box.ontoggle = () => {
    box.querySelector('summary span').textContent = box.open ? '收起 ↑' : '展开留言区 ↓';
    boot();
  };
  function reveal() {
    if (location.hash === '#guest' || new URLSearchParams(location.search).has('giscus')) {
      box.open = true;
      boot();
      box.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', reveal);
  document.querySelectorAll('a[href="#guest"]').forEach(
    (a) =>
      (a.onclick = () => {
        box.open = true;
      }),
  );
  reveal();
  boot();
})();
