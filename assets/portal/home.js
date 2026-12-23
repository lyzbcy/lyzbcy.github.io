const get = id => document.getElementById(id);
const list = get('list'), sort = get('sort'), notes = [...list.children];
const limit = Number(list.dataset.size) || 10;
const hidesGeo = window.blogGeoReader(get('omit-geo'), () => { show(1); filter(); });
const isGeo = n => (n.dataset.topics || '').split('|').includes('GEO');
let current = Number(list.dataset.page) || 1;
function show(page) {
  const total = Math.max(1, Math.ceil(notes.filter(n => !hidesGeo() || !isGeo(n)).length / limit));
  let index = 0;
  current = Math.max(1, Math.min(total, page));
  const field = sort.value;
  notes.sort((a, b) => b.dataset[field].localeCompare(a.dataset[field]));
  notes.forEach(note => {
    note.hidden = (hidesGeo() && isGeo(note)) || Math.floor(index++ / limit) !== current - 1;
    note.querySelector('time').textContent = note.dataset[field];
    list.append(note);
  });
  get('position').textContent = current + ' / ' + total;
  get('prev').disabled = current === 1;
  get('next').disabled = current === total;
}
for (const [id, step] of [['prev', -1], ['next', 1]]) {
  get(id).onclick = () => {
    show(current + step);
    get('notes').scrollIntoView();
  };
}
sort.onchange = () => show(1);
show(current);
const search = get('search'), input = get('query'), results = get('results');
for (const note of notes) {
  const a = document.createElement('a');
  a.href = note.href;
  a.textContent = note.querySelector('strong').textContent;
  a.dataset.tags = note.dataset.tags;
  a.dataset.topics = note.dataset.topics;
  const label = document.createElement('small');
  label.textContent = note.querySelector('span').textContent;
  a.append(label);
  results.append(a);
}
const normalize = text => text.toLowerCase().replace(/\s+/g, '');
function filter() {
  let count = 0;
  for (const link of results.children) {
    link.hidden = (hidesGeo() && isGeo(link)) || !normalize(link.textContent + link.dataset.tags).includes(normalize(input.value));
    if (!link.hidden) count++;
  }
  get('empty').hidden = count !== 0;
  results.scrollTop = 0;
}
input.oninput = filter;
get('find').onclick = () => { filter(); search.showModal(); input.select(); };
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && search.open) {
    event.preventDefault();
    search.close();
  }
  if (event.key === '/' && !search.open && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    get('find').click();
  }
});
input.onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    results.querySelector('a:not([hidden])')?.click();
  }
};
search.onclick = event => { if (event.target === search) search.close(); };
const freq=new Map();
for(const note of notes)for(const tag of note.dataset.topics.split('|')){
  if(tag && tag!=='加密文件')freq.set(tag,(freq.get(tag)||0)+1);
}
const hot=get('hot');
for(const [tag] of [...freq].sort((a,b)=>b[1]-a[1]).slice(0,5)){
 const a=document.createElement('a');a.textContent='# '+tag;a.href='/tags/?tag='+encodeURIComponent(tag);hot.insertBefore(a,hot.lastElementChild);
}

results.addEventListener('click',event=>{if(event.target.closest('a'))search.close()});
