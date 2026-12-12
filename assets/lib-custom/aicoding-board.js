/* AI Coding 比赛看板 — 渲染与筛选 v2
 * 数据: /assets/data/aicoding.json(每日 tools/aicoding/update-aicoding.mjs 多源生成)
 * 筛选: 形式(线上/线下) × 截止时间 × 地点(中国城市/🚄无锡通勤圈)
 * 全部用 DOM API 构建节点,零 HTML 字符串拼接 —— 免疫构建链改写(docs/pitfalls/jekyll-build.md)
 */
(function () {
  'use strict';

  /* 🚄 无锡通勤圈:无锡出发高铁二等座单程估算(元)。
   * 表外城市 = 超出通勤圈(广州/深圳/成都/重庆/昆明等)。数值为估算,以 12306 为准。 */
  var WUXI_COMMUTE = {
    无锡: 0,
    常州: 15,
    苏州: 20,
    上海: 40,
    镇江: 35,
    南通: 50,
    扬州: 60,
    湖州: 60,
    嘉兴: 80,
    马鞍山: 90,
    泰州: 70,
    南京: 70,
    芜湖: 100,
    盐城: 100,
    滁州: 110,
    杭州: 110,
    淮安: 110,
    绍兴: 120,
    蚌埠: 130,
    宿迁: 130,
    铜陵: 130,
    黄山: 150,
    宁波: 150,
    合肥: 150,
    连云港: 150,
    舟山: 160,
    徐州: 160,
    池州: 160,
    义乌: 160,
    淮南: 160,
    安庆: 180,
    金华: 180,
    衢州: 200,
    台州: 220,
    丽水: 230,
    温州: 250,
    济南: 280,
    郑州: 310,
    武汉: 330,
    南昌: 380,
    石家庄: 420,
    青岛: 420,
    太原: 450,
    长沙: 460,
    天津: 470,
    烟台: 500,
    北京: 530,
    西安: 540,
    威海: 540,
    福州: 550,
    厦门: 600,
  };
  const $ = (id) => document.getElementById(id);
  const key = 'lyzbcy.contests.v1',
    types = {
      all: '全部',
      ai_coding: 'AI Coding',
      pure_coding: '算法编程',
      dev: '开发者',
      saved: '我的收藏',
    };
  let saved = new Set(),
    data = [],
    type = 'all',
    today;
  try {
    saved = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {}
  const controls = {
    mode: $('mode'),
    deadline: $('deadline'),
    city: $('city'),
    sort: $('sortby'),
    q: $('contest-query'),
  };
  const el = (tag, cl, str) => {
    const e = document.createElement(tag);
    e.className = cl;
    e.textContent = str || '';
    return e;
  };
  const cn = (d) => new Date(+d + 28800000).toISOString().slice(0, 10);
  const eventDay = (r) => (r.startsAt && r.startsAt >= today ? r.startsAt : r.endsAt);
  const left = (r) =>
    eventDay(r) ? Math.round((Date.parse(eventDay(r)) - Date.parse(today)) / 86400000) : Infinity;
  function sync() {
    const parts = Object.entries({ ...controls, type: { value: type } }).map(
      ([k, v]) => k + ':' + encodeURIComponent(v.value),
    );
    history.replaceState(null, '', '#f=' + parts.join(','));
    render();
  }
  function read() {
    const params = {};
    for (const pair of location.hash.replace(/^#f=/, '').split(',')) {
      const [k, v] = pair.split(':');
      if (v)
        try {
          params[k] = decodeURIComponent(v);
        } catch {}
    }
    type = Object.hasOwn(types, params.type) ? params.type : 'all';
    for (const [k, e] of Object.entries(controls)) {
      e.value = params[k] || '';
      if (e.tagName === 'SELECT' && !e.value) e.selectedIndex = 0;
    }
    render();
  }
  function card(r) {
    const a = el('article', 'panel race ' + r.type),
      top = el('div', 'meta');
    const star = el('button', 'favorite', saved.has(r.id) ? '★ 已收藏' : '☆ 收藏');
    star.setAttribute('aria-pressed', String(saved.has(r.id)));
    star.onclick = () => {
      if (saved.has(r.id)) saved.delete(r.id);
      else saved.add(r.id);
      try {
        localStorage.setItem(key, JSON.stringify([...saved]));
      } catch {
        star.title = '仅本次有效';
      }
      render();
    };
    top.append(el('b', '', types[r.type]), star);
    const title = el('a', 'race-title', r.title + ' ↗');
    title.href = r.url;
    title.rel = 'noopener';
    title.target = '_blank';
    const where = r.isOnline ? '线上' : r.city || r.location || '地点待确认';
    const detail = el('p', '', where + '  ·  ' + r.platform + (r.prize ? '  ·  ' + r.prize : ''));
    const day = eventDay(r),
      n = left(r);
    const date = day
      ? r.startsAt === day
        ? (r.startTime || day) + ' 开赛'
        : (r.source === 'competehub' ? '约 ' : '') + day + ' 结束'
      : '时间待确认';
    const d = el('div', 'race-date', date);
    d.append(
      el(
        'span',
        n <= 7 ? 'soon' : '',
        n === 0 ? '今天' : n === 1 ? '明天' : Number.isFinite(n) ? n + ' 天后' : '查看原文',
      ),
    );
    a.append(top, title, detail, d);
    return a;
  }
  function render() {
    today = cn(new Date());
    const { mode, deadline, city, sort, q } = controls;
    const ongoing = data.filter(
      (r) =>
        (!r.endsAt || r.endsAt >= today) && (!r.endTime || Date.parse(r.endTime) > Date.now()) && !r.stale,
    );
    const filtered = ongoing.filter(
      (r) =>
        (mode.value === 'all' || r.isOnline === (mode.value === 'online')) &&
        (deadline.value === 'all' || left(r) <= +deadline.value) &&
        (city.value === 'all' ||
          (city.value === 'china' && r.isChina) ||
          (city.value === 'wuxi600' && Object.hasOwn(WUXI_COMMUTE, r.city)) ||
          city.value === (r.city || r.location)) &&
        [r.title, r.platform, r.city, r.location, ...(r.tags || [])]
          .join(' ')
          .toLowerCase()
          .includes(q.value.toLowerCase().trim()),
    );
    const group = (k) =>
      filtered.filter((r) => k === 'all' || r.type === k || (k === 'saved' && saved.has(r.id)));
    $('types').replaceChildren(
      ...Object.entries(types).map(([k, t]) => {
        const b = el('button', '', t + ' ' + group(k).length);
        b.setAttribute('aria-pressed', String(k === type));
        b.onclick = () => {
          type = k;
          sync();
        };
        return b;
      }),
    );
    const shown = group(type);
    shown.sort(
      (a, b) =>
        (sort.value === 'prize'
          ? b.prizeValue - a.prizeValue
          : sort.value === 'new'
            ? b.firstSeen.localeCompare(a.firstSeen)
            : 0) || left(a) - left(b),
    );
    $('race-count').textContent = '找到 ' + shown.length + ' 场比赛';
    $('events').replaceChildren(...shown.map(card));
    $('no-race').hidden = !!shown.length;
    $('no-race').textContent = !ongoing.length
      ? '目前没有可确认的赛程，可以从下方来源查看新比赛。'
      : type === 'saved' && !saved.size
        ? '点比赛卡片上的星星，收藏感兴趣的比赛。'
        : '没有符合条件的比赛。试试其他城市，或重置筛选。';
  }
  for (const c of Object.values(controls)) c.oninput = sync;
  $('reset-filters').onclick = () => {
    history.replaceState(null, '', location.pathname);
    read();
  };
  fetch('/assets/data/aicoding.json', { cache: 'no-cache' })
    .then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    })
    .then((d) => {
      data = d.competitions.filter((r) => /^https:\/\//.test(r.url));
      const day = cn(new Date(d.updatedAt));
      $('updated').textContent =
        '赛程更新于 ' +
        day +
        (Date.now() - Date.parse(d.updatedAt) > 3 * 86400000
          ? ' · 数据可能过期，请核对原文'
          : ' · 可筛选地点和时间');
      for (const name of [
        ...new Set(
          data
            .filter((r) => r.isOnline === false)
            .map((r) => r.city || r.location)
            .filter(Boolean),
        ),
      ].sort())
        controls.city.add(new Option(name, name));
      read();
      window.addEventListener('hashchange', read);
      setInterval(() => {
        if (!document.hidden) render();
      }, 60000);
    })
    .catch(() => {
      $('updated').textContent = '暂时无法读取赛程，请刷新页面或查看下方来源。';
    });
})();
