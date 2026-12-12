const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  close: 'M5 5l14 14M19 5 5 19',
  external: 'M5 19 19 5M7 5h12v12',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
  audio: 'M3 9h4l5-4v14l-5-4H3zM16 8q3 4 0 8m3-11q6 7 0 14',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.7 1.7M20 20l-1.7-1.7M4 20l1.7-1.7M20 4l-1.7 1.7',
  moon: 'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z',
  full: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  help: 'M9 8a3.2 3.2 0 1 1 5 2.7q-2 1-2 3M12 17v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
  focus: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 1v5m0 12v5M1 12h5m12 0h5M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  down: 'M5 9l7 7 7-7',
  up: 'M5 15l7-7 7 7',
  books: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  tools: 'M3 4h18v13H3zM8 21h8m-4-4v4M9 8l-2 3 2 2m6-5 2 3-2 2',
  mail: 'M2 5h20v14H2zM2 6l10 8L22 6',
  food: 'M2 12q1 8 10 8t10-8zM8 22h8M7 9q-2-1 0-3t0-3m5 6q-2-1 0-3t0-3m5 6q-2-1 0-3t0-3',
  camp: 'M2 20 12 4l10 16zM8 20l4-7 4 7',
  whale: 'M2 7q4 0 5 4 2-6 8-5 7 1 7 8-1 6-9 6-8 0-9-9L2 7zM7 10q0-4 3-6m7 7v.1M9 16q1 3 4 3m2-15V2m2 2 2-1',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  camera: 'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
};
export const icon = (id) =>
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[id] +
  '"/></svg>';
export const $ = (id) => document.getElementById(id);
export function decorate() {
  document
    .querySelectorAll('[data-icon]')
    .forEach((b) => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)));
}
export function label(btn, id, text) {
  btn.innerHTML = icon(id);
  btn.title = text;
  btn.setAttribute('aria-label', text);
}
