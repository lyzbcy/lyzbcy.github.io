import catalog from '../../_data/software.json';
import posts from './data/posts.json';
import { sites } from './village.js';
import { $, icon } from './icons.js';
import { bell } from './music.js';

const copy = {
  books: ['01   /   LIGHTHOUSE', '灯亮了。挑一篇笔记，坐在窗边慢慢读。'],
  tools: ['02   /   WORKSHOP', '望远镜对准了捞鱼工作室。这里是软件中心里的全部公开工具。'],
  mail: ['03   /   POST OFFICE', '小猫和鲸鱼在等你的来信。留一句话，把眼前的星球带回去。'],
  food: ['04   /   NOODLE BAR', '今晚吃什么？从我尝过的泡面、饮料和食堂档口里挑一个。'],
  camp: ['05   /   WINDMILL', '风车另一边，藏着我走过的路、练过的动作和旅行记录。'],
};
const $node = (type, cl, text) => {
  const e = document.createElement(type);
  if (cl) e.className = cl;
  if (text !== undefined) e.textContent = text;
  return e;
};
const btn = (text, cl, act) => {
  const e = $node('button', cl, text);
  e.onclick = act;
  return e;
};
function link(url, text, cl) {
  const e = $node('a', cl, text);
  e.href = url;
  e.target = '_blank';
  e.rel = 'noopener';
  e.insertAdjacentHTML('beforeend', icon('external'));
  return e;
}
const storeKey = 'laoyu.planet.visits.1',
  trophyKey = 'laoyu.planet.flight.1';
function read(key) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}
function keep(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
const visited = new Set(read(storeKey).split(',').filter(Boolean));
const panel = $('panel'),
  inside = $('inside'),
  reader = $('reader');
let previousFocus;
export function earned() {
  return !!read(trophyKey);
}
export function award() {
  keep(trophyKey, '1');
}
function article(post) {
  reader.querySelector('strong').textContent = post.title;
  reader.querySelector('a').href = post.url;
  reader.querySelector('iframe').src = post.url;
  reader.showModal();
  bell(16);
}
$('exit').onclick = () => reader.close();
reader.onclose = () => {
  reader.querySelector('iframe').src = 'about:blank';
};
function library(key, list) {
  const tools = key === 'tools',
    source = tools ? catalog.products : posts;
  let data = source;
  if (key === 'food') data = source.filter((i) => i.category === '美食');
  if (key === 'camp')
    data = source.filter((i) => ['健身', '旅游', '营养', '生活', '社会体验报告'].includes(i.category));
  if (key === 'mail') data = source.filter((i) => i.category === '星星布丁');
  const finder = $node('div', 'finder'),
    input = $node('input');
  input.type = 'search';
  input.placeholder = tools ? '搜索工具、用途、系统' : '搜索笔记或分类';
  input.setAttribute('aria-label', input.placeholder);
  finder.innerHTML = icon('search');
  finder.append(input);
  const categories = $node('div', 'chips'),
    results = $node('div', 'entries');
  let active = '全部';
  function render() {
    const term = input.value.toLowerCase().trim();
    const matches = data.filter(
      (i) =>
        (active === '全部' || i.category === active) &&
        [i.title, i.name, i.category, i.summary, i.platform, i.id].join(' ').toLowerCase().includes(term),
    );
    results.replaceChildren();
    if (!matches.length) results.append($node('p', 'soft', '没有匹配项。换个词试一试。'));
    for (const item of matches) {
      const entry = tools ? link(item.siteUrl, '', 'entry') : btn('', 'entry', () => article(item));
      if (tools) {
        const img = $node('img');
        img.alt = '';
        img.loading = 'lazy';
        img.src = item.iconImage ? '/corporate-website/' + item.iconImage : '/assets/portal/desk.webp';
        img.onerror = () => {
          img.hidden = true;
        };
        entry.prepend(img);
      }
      const text = $node('div');
      text.append(
        $node('strong', null, item.name || item.title),
        $node(
          'small',
          null,
          tools ? item.platform + ' · ' + item.stage : item.category + '  /  ' + item.date,
        ),
      );
      if (tools) text.append($node('p', null, item.summary));
      if (tools) entry.insertBefore(text, entry.lastChild);
      else {
        entry.append(text);
        entry.insertAdjacentHTML('beforeend', icon('books'));
      }
      results.append(entry);
    }
  }
  if (tools) list.append(link(catalog.center.downloadUrl, '下载捞鱼软件中心', 'action'));
  if (key === 'books' || tools) {
    for (const name of ['全部', ...new Set(data.map((i) => i.category))]) {
      const item = btn(name === '全部' ? name + ' ' + data.length : name, 'chip', () => {
        active = name;
        for (const c of categories.children) c.setAttribute('aria-pressed', String(c === item));
        render();
      });
      item.setAttribute('aria-pressed', String(name === active));
      categories.append(item);
    }
    list.append(finder, categories);
    input.oninput = render;
  } else if (data.length > 1) {
    list.append(
      btn(key === 'food' ? '让捞鱼帮我选一份' : '随机打开一篇', 'action', () =>
        article(data[Math.floor(Math.random() * data.length)]),
      ),
    );
  }
  render();
  list.append(results);
  if (key === 'books') list.append(link('/archives/', '完整文章归档', 'more'));
  if (tools) list.append(link('/corporate-website/', '参观捞鱼工作室', 'more'));
}
export function panels({ focus, fly, save }) {
  function close() {
    panel.hidden = true;
    document.body.classList.remove('open');
    focus(null);
    previousFocus?.focus?.({ preventScroll: true });
  }
  function open(id) {
    if (panel.hidden) previousFocus = document.activeElement;
    const site = sites.find((o) => o.id === id);
    focus(site);
    panel.hidden = false;
    document.body.classList.add('open');
    inside.replaceChildren();
    const heading = (tag, title, desc) => {
      inside.append($node('small', 'eyebrow', tag), $node('h2', null, title), $node('p', 'soft', desc));
    };
    const map = () => {
      const choices = $node('div', 'places');
      for (const s of sites) {
        const e = btn('', 'place', () => open(s.id));
        e.innerHTML =
          icon(s.id) +
          '<b>' +
          s.title +
          '</b><small>' +
          (visited.has(s.id) ? '已到访 ✓' : '前往 →') +
          '</small>';
        choices.append(e);
      }
      inside.append(
        choices,
        btn(earned() ? '再骑一次鲸鱼' : '骑鲸环游 · 收集 7 颗星', 'action', () => {
          close();
          fly();
        }),
      );
    };
    if (site) {
      visited.add(id);
      keep(storeKey, [...visited].join(','));
      heading(copy[id][0], site.title, copy[id][1]);
      if (id === 'mail' || id === 'camp') {
        const caption = $node('input', 'message');
        caption.placeholder = '给明天的自己留句话…';
        caption.maxLength = 30;
        caption.setAttribute('aria-label', '明信片寄语');
        inside.append(
          caption,
          btn('保存星球明信片 ↓', 'action', () => save(caption.value.trim())),
          $node('h3', null, id === 'mail' ? '关于星星布丁' : '沿途笔记'),
        );
      }
      library(id, inside);
    } else if (id === 'help') {
      heading('TRAVEL GUIDE', '初次登岛', '向左或向右拖动星球，找找灯塔背后的风车。');
      const rows = [
        ['map', '转动与靠近', '拖动或按方向键旋转，双指捏合或滚轮缩放。点击建筑或标签就能进门。'],
        ['books', '读一篇笔记', '在书屋搜索公开笔记。面馆收藏了美食榜，工坊收录了工作室软件。'],
        [
          'whale',
          '骑着鲸鱼去追星',
          '上下滑动，或用 ↑ ↓ 控制飞行高度。星星会再次绕回来。集齐七颗，就能获得金色纪念邮戳。',
        ],
        ['camera', '带走今天的风景', '点星星邮局保存明信片。右上角可以切换昼夜、开启八音盒。'],
      ];
      for (const [ico, title, text] of rows) {
        const item = $node('section', 'rule');
        item.innerHTML = icon(ico);
        item.append($node('b', null, title), $node('p', 'soft', text));
        inside.append(item);
      }
      inside.append(btn('去探索', 'action', close));
    } else if (id === 'won') {
      heading(
        '✦   07 / 07   ✦',
        '星海领航员',
        '你和小猫把七颗星星都捞回来了。金色邮戳已经盖好，给今天的航行留张纪念吧。',
      );
      inside.append(
        $node('div', 'medal', '✦'),
        btn('保存金色明信片 ↓', 'action', () => save('我从星海里，捞回了七颗星。')),
        btn('再飞一圈', 'more', () => {
          close();
          fly();
        }),
      );
    } else {
      heading(
        'ISLAND ATLAS',
        '岛屿地图',
        '已到访 ' + visited.size + ' / ' + sites.length + ' 处地标' + (earned() ? '   ·   ✦ 星海领航员' : ''),
      );
      map();
      inside.append(link('/corporate-website/', '捞鱼工作室', 'more'));
    }
    if (site || id === 'help' || id === 'won') inside.append(btn('查看岛屿地图', 'more', () => open('map')));
    inside.scrollTop = 0;
    $('close').focus({ preventScroll: true });
    bell(12 + Math.floor(Math.random() * 3) * 2);
  }
  $('help').onclick = () => open('help');
  $('close').onclick = close;
  $('places').onclick = () => open('map');
  for (const s of sites) s.el.onclick = () => open(s.id);
  return { open, close };
}
