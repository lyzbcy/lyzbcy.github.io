(() => {
  const $ = (id) => document.getElementById(id);
  const link = document.querySelector('header nav a[href="' + location.pathname + '"]');
  if (link) link.setAttribute('aria-current', 'page');
  if (!$('notebook')) return;
  const records = [...document.querySelectorAll('.record')].map((node) => {
    const names = (kind) =>
      Array.from(node.querySelectorAll('[data-kind=' + kind + ']'), (b) => b.textContent.trim());
    const cat = names('cat'),
      tag = names('tag'),
      year = [node.dataset.published.slice(0, 4)];
    return {
      node,
      cat,
      tag,
      year,
      text: [node.querySelector('a').textContent, ...cat, ...tag, ...year].join(' ').toLowerCase(),
    };
  });
  const hidesGeo = window.blogGeoReader($('omit-geo'), () => render());
  const counts = {};
  for (const kind of ['cat', 'tag', 'year']) {
    const freq = new Map();
    for (const record of records) for (const name of record[kind]) freq.set(name, (freq.get(name) || 0) + 1);
    counts[kind] = [...freq].sort(([a, x], [b, y]) =>
      kind === 'year' ? b.localeCompare(a) : y - x || a.localeCompare(b, 'zh-CN'),
    );
  }
  const tabs = { cat: $('byCategory'), tag: $('byTag'), year: $('byYear') };
  let terms, mode, expanded;
  function load() {
    const params = new URLSearchParams(location.search);
    const sub = location.pathname.startsWith('/tags/')
      ? 'tag'
      : location.pathname.startsWith('/categories/')
        ? 'cat'
        : '';
    mode = Object.hasOwn(tabs, params.get('view')) ? params.get('view') : sub || 'year';
    expanded = false;
    terms = {};
    for (const kind of Object.keys(tabs)) {
      terms[kind] = new Set(params.getAll(kind));
      if (kind === sub && location.pathname.split('/').filter(Boolean).length > 1 && !params.has('view')) {
        const slug = decodeURIComponent(location.pathname.split('/').filter(Boolean).pop());
        const term = $('notebook').dataset.term;
        const match = counts[kind].find(([n]) => n === term || n.toLowerCase() === slug.toLowerCase());
        if (match) terms[kind].add(match[0]);
      }
    }
    $('words').value = params.get('q') || '';
    $('order').value = params.get('sort') || 'updated';
    if (!$('order').value) $('order').value = 'updated';
    render();
  }
  function update(replace = false) {
    const params = new URLSearchParams({ view: mode });
    for (const kind in terms) for (const name of terms[kind]) params.append(kind, name);
    if ($('words').value) params.set('q', $('words').value);
    if ($('order').value !== 'updated') params.set('sort', $('order').value);
    history[replace ? 'replaceState' : 'pushState'](null, '', '?' + params);
    render();
  }
  function toggle(kind, name) {
    const set = terms[kind];
    if (set.has(name)) set.delete(name);
    else {
      if (kind !== 'tag') set.clear();
      set.add(name);
    }
    update();
  }
  function button(text, fn) {
    const btn = document.createElement('button');
    btn.textContent = text;
    btn.onclick = fn;
    return btn;
  }
  function render() {
    const box = $('terms'),
      chosen = $('active'),
      words = $('words').value.trim().toLowerCase().split(/\s+/);
    const active = Object.entries(terms).flatMap(([k, s]) => Array.from(s, (name) => [k, name]));
    const fit = records.filter(
      (r) => (!hidesGeo() || terms.tag.has('GEO') || !r.tag.includes('GEO')) && words.every((w) => r.text.includes(w)) && active.every(([k, n]) => r[k].includes(n)),
    );
    chosen.replaceChildren(...active.map(([k, n]) => button(n + ' ×', () => toggle(k, n))));
    for (const k in tabs) tabs[k].setAttribute('aria-pressed', String(k === mode));
    const limit = innerWidth < 650 ? 10 : 18;
    const more = $('expandTerms');
    more.hidden = counts[mode].length <= limit;
    more.textContent = expanded ? '收起 ↑' : '展开全部 ' + counts[mode].length + ' 项 ↓';
    box.replaceChildren();
    for (const [idx, [name, n]] of counts[mode].entries()) {
      const selected = terms[mode].has(name);
      if (idx >= limit && !expanded && !selected) continue;
      const b = button((mode === 'tag' ? '# ' : '') + name, () => toggle(mode, name));
      const num = document.createElement('small');
      num.textContent = n;
      b.append(num);
      b.setAttribute('aria-pressed', String(selected));
      box.append(b);
    }
    $('matches').textContent = fit.length + ' 篇笔记' + (hidesGeo() && terms.tag.has('GEO') ? ' · 已为本次主动选择显示 GEO' : '');
    $('nothing').hidden = fit.length > 0;
    $('articles').hidden = !fit.length;
    const sort = $('order').value,
      field = sort === 'updated' ? 'updated' : 'published';
    fit.sort(
      (a, b) => b.node.dataset[field].localeCompare(a.node.dataset[field]) * (sort === 'oldest' ? -1 : 1),
    );
    for (const r of fit)
      r.node.querySelector('time').textContent =
        (field === 'updated' ? '更新于 ' : '发布于 ') + r.node.dataset[field];
    $('articles').replaceChildren(...fit.map((r) => r.node));
  }
  for (const k in tabs)
    tabs[k].onclick = () => {
      mode = k;
      expanded = false;
      update();
    };
  $('expandTerms').onclick = () => {
    expanded = !expanded;
    render();
  };
  $('words').oninput = () => update(true);
  $('order').onchange = () => update();
  $('clear').onclick = () => {
    Object.values(terms).forEach((s) => s.clear());
    $('words').value = '';
    update();
  };
  $('articles').onclick = (e) => {
    const b = e.target.closest('[data-kind]');
    if (b) {
      mode = b.dataset.kind;
      toggle(mode, b.textContent);
      $('notebook').scrollIntoView();
    }
  };
  window.addEventListener('popstate', load);
  load();
})();
