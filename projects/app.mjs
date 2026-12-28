import { tools } from './tools.mjs';
import { getUpdateInfo } from './tool-updates.mjs';

const icons = {
  pdf: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5Z M14 3v5h5 M8 13h8 M8 17h5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  audio: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10v4m4-7v10m4-14v18m4-14v10m4-7v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  inkread: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1m0-15c3-2 6-2 9-1v15c-3-1-6-1-9 1V5Z M6 8h3m6 0h3M6 12h3m6 0h3" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  tflite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function documentPreview() {
  return `<div class="preview preview-pdf" aria-hidden="true"><div class="paper paper-back"></div><div class="paper paper-front"><div class="paper-title"></div><div class="paper-line long"></div><div class="paper-line"></div><div class="paper-line short"></div><div class="paper-image"><svg viewBox="0 0 140 54" fill="none"><path d="m0 47 37-27 28 19 30-32 45 40" stroke="currentColor" stroke-width="2"/><circle cx="39" cy="10" r="5" fill="currentColor"/></svg></div><div class="paper-line long"></div><div class="paper-line"></div></div><span class="preview-badge badge-pdf">PDF <span>↗</span></span><span class="preview-caption">DOCUMENTS, IN ORDER.</span></div>`;
}
function audioPreview() {
  const heights = Array.from({length: 58}, (_, i) => Math.round(10 + Math.abs(Math.sin(i * .71) * Math.cos(i * .23)) * 70));
  return `<div class="preview preview-audio" aria-hidden="true"><div class="wave-window"><div class="wave-top"><span class="wave-led"></span><span>A LITTLE SOUND</span><span class="wave-time">01:24</span></div><div class="wave-track"><div class="wave-selection"></div>${heights.map(h => `<span class="wave-bar" style="--bar-height:${h}%"></span>`).join('')}<div class="wave-cursor"></div></div><div class="wave-ruler"><span>00:00</span><span>00:30</span><span>01:00</span></div><div class="wave-controls"><span class="play-icon">▶</span><span class="wave-progress"></span><span class="wave-format">MP3 / WAV</span></div></div><span class="preview-caption">SOUND, SIMPLIFIED.</span></div>`;
}
function readingPreview() {
  return `<div class="preview preview-reading" aria-hidden="true"><div class="reading-window"><div class="reading-toolbar"><span class="reading-mark">i.</span><span>INKREAD</span><span class="reading-menu">···</span></div><div class="reading-body"><div class="reading-sidebar"><i></i><i></i><i></i><i></i></div><div class="reading-page"><span class="reading-heading">Markdown</span><div class="reading-lines"><i></i><i></i><i></i></div><div class="reading-formula">a² + b² = c²</div><svg class="reading-diagram" viewBox="0 0 168 22" fill="none"><rect x="1" y="2" width="42" height="18" rx="3"/><path d="M43 11h18m-4-3 4 3-4 3"/><rect x="62" y="2" width="42" height="18" rx="3"/><path d="M104 11h18m-4-3 4 3-4 3"/><rect x="123" y="2" width="42" height="18" rx="3"/></svg></div></div></div><span class="preview-caption">WORDS, WELL READ.</span></div>`;
}
function modelPreview() {
  return `<div class="preview preview-model" aria-hidden="true"><div class="model-window"><div class="model-toolbar"><span class="model-mark">◇</span><span>MODEL LENS</span><span class="model-file">.tflite</span></div><svg class="model-graph" viewBox="0 0 320 132" fill="none"><g stroke="#9caf93" stroke-width="1.2"><path d="M40 65h23m56 0h23m62 0h23m56 0h22"/><path d="m58 62 5 3-5 3m79-6 5 3-5 3m80-6 5 3-5 3m17-23V21h61v30" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="65" r="10" fill="#eff2e7"/><circle cx="299" cy="65" r="10" fill="#eff2e7"/><rect x="64" y="50" width="54" height="30" rx="5" fill="#fcfcf7"/><rect x="143" y="50" width="60" height="30" rx="5" fill="#f1e6d1" stroke="#b3905f"/><rect x="228" y="50" width="54" height="30" rx="5" fill="#fcfcf7"/></g><g fill="#60715a" font-family="sans-serif" font-size="7" text-anchor="middle"><text x="91" y="68">Reshape</text><text x="173" y="68">Transpose</text><text x="255" y="68">Reshape</text></g><path d="M75 105h170" stroke="#d7dfcb"/><rect x="108" y="101" width="104" height="18" rx="9" fill="#e3e9d8"/><text x="160" y="113" fill="#6d805f" font-family="sans-serif" font-size="6" text-anchor="middle" letter-spacing="1">FIND THE CONNECTIONS</text></svg></div><span class="preview-caption">MODELS, MADE VISIBLE.</span></div>`;
}
icons.clippocket = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M3 16h18M8 3v5m8-5v5M8 16v5m8-5v5"/><path d="m10 10 4 2-4 2v-4Z" stroke-linejoin="round"/></svg>';
function clipPreview() {
  return `<div class="preview preview-clip" aria-hidden="true"><div class="clip-window"><div class="clip-toolbar"><span class="clip-dot"></span><span>CLIPPOCKET</span><span class="clip-local">ON YOUR COMPUTER</span></div><svg class="clip-screen" viewBox="0 0 300 100" fill="none"><rect width="300" height="100" rx="3" fill="#e3e9d7"/><circle cx="231" cy="26" r="13" fill="#d9bc8c"/><path d="m0 90 64-58 64 52 50-31 72 47H0Z" fill="#c0ceb1"/><path d="m164 100 76-49 60 38v11H164Z" fill="#a4b99a"/><circle cx="150" cy="50" r="24" fill="#fcfbf7"/><path d="m145 39 17 11-17 11V39Z" fill="#35563f"/></svg><div class="clip-bottom"><span class="clip-progress"></span><span class="clip-format">MP4 / MP3</span><svg viewBox="0 0 20 20" fill="none"><path d="M10 3v9m-4-4 4 4 4-4M4 14v3h12v-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div><span class="preview-caption">A LITTLE VIDEO, TO GO.</span></div>`;
}
icons.trace = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 3v18h18M7 7h6m-6 5h11m-11 5h8" stroke-linecap="round"/><path d="M11 5v4m5 1v4m-3 1v4" stroke-linecap="round"/></svg>';
function tracePreview() {
  return `<div class="preview preview-model" aria-hidden="true"><div class="model-window"><div class="model-toolbar"><span class="model-mark">▥</span><span>TRACE STUDIO</span><span class="model-file">.json</span></div><svg class="model-graph" viewBox="0 0 320 132" fill="none"><g stroke="#d7dfcb" stroke-width="1"><path d="M38 18v96m62-96v96m62-96v96m62-96v96m62-96v96M22 47h278M22 78h278M22 109h278"/></g><g fill="#bdcdb1" stroke="#7d9770"><rect x="42" y="25" width="118" height="15" rx="3"/><rect x="72" y="56" width="62" height="15" rx="3"/><rect x="166" y="56" width="100" height="15" rx="3"/></g><rect x="140" y="87" width="82" height="15" rx="3" fill="#eadbc1" stroke="#b3905e"/><path d="M160 40v9h25v7" stroke="#b3905e" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M22 118h278" stroke="#9caf93"/></svg></div><span class="preview-caption">TIME, MADE CLEAR.</span></div>`;
}

icons.putty = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 4 3-4 3m7 0h5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function terminalPreview() {
  return `<div class="preview preview-model" aria-hidden="true"><div class="model-window"><div class="model-toolbar"><span class="model-mark">›_</span><span>REMOTE WORKSPACE</span><span class="model-file">SSH / SFTP</span></div><svg class="model-graph" viewBox="0 0 320 142" fill="none"><rect x="10" y="14" width="192" height="111" rx="4" fill="#355c50"/><rect x="212" y="14" width="98" height="111" rx="4" fill="#edf3ee" stroke="#c5d8ce"/><path d="M212 41h98" stroke="#c5d8ce"/><g fill="#d4e4db" font-family="monospace" font-size="10"><text x="23" y="39">workspace</text><text x="23" y="63">› ready to connect</text></g><path d="m24 86 6 5-6 5m17 0h44" stroke="#d4e4db" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g fill="#8ba897"><rect x="226" y="56" width="13" height="10" rx="2"/><rect x="226" y="78" width="13" height="10" rx="2"/><rect x="226" y="100" width="13" height="10" rx="2"/></g><g stroke="#b2c9bb" stroke-width="3" stroke-linecap="round"><path d="M248 61h40M248 83h32M248 105h36"/></g><text x="228" y="32" fill="#60756a" font-family="sans-serif" font-size="8" letter-spacing="1">FILES</text></svg></div><span class="preview-caption">WORK, CONNECTED.</span></div>`;
}
const previews = { pdf: documentPreview, audio: audioPreview, inkread: readingPreview, tflite: modelPreview, clippocket: clipPreview, trace: tracePreview, putty: terminalPreview };
const grid = document.querySelector('#tool-grid');
// Keep the project anchor independent from each card's heading ID.
function normalizeSearch(text) {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ').trim();
}
document.querySelector('.nav-number').textContent = String(tools.length).padStart(2, '0');
for (const [index, tool] of tools.entries()) {
  const article = document.createElement('article');
  article.className = `tool-card tool-${tool.id}`;
  article.id = 'project-' + tool.id;
  article.dataset.usage = tool.usage || 'online';
  // Ignore copy spacing so queries such as "PDF合併" and "TraceStudio" also match.
  article.dataset.searchText = normalizeSearch([tool.name, tool.category, tool.description, ...tool.tags].join(' ')).replace(/ /g, '');
  article.setAttribute('aria-labelledby', `tool-${tool.id}`);
  // Copy is maintained in tools.mjs; all values below are local, trusted site content.
  article.innerHTML = `<a class="tool-card-link" href="${tool.url}" target="_blank" rel="noopener noreferrer" aria-labelledby="tool-${tool.id}" aria-describedby="tool-newtab-note"><div class="card-top"><span class="tool-category">${icons[tool.id] || icons.pdf}${tool.category}</span><span class="tool-number">${String(index + 1).padStart(2, '0')}</span></div>${(previews[tool.id] || documentPreview)()}<div class="card-content"><p class="tool-english">${tool.english}</p><h3 id="tool-${tool.id}">${tool.name}</h3><p class="tool-description">${tool.description}</p><ul class="tool-tags" aria-label="${tool.name}功能">${tool.tags.map(t => `<li>${t}</li>`).join('')}</ul></div></a>`;
  grid.append(article);
  const updateInfo = getUpdateInfo(tool.update);
  if (updateInfo) {
    const update = document.createElement('p');
    update.className = 'tool-update';
    update.id = `tool-update-${tool.id}`;
    const badge = document.createElement('span');
    badge.className = 'tool-update-badge';
    badge.textContent = '有更新';
    badge.hidden = !updateInfo.recent;
    const date = document.createElement('time');
    date.dateTime = updateInfo.publishedAt;
    date.textContent = `${tool.update.version ? `${tool.update.version} · ` : ''}${updateInfo.date} 更新`;
    update.append(badge, date);
    article.querySelector('h3').after(update);
    article.querySelector('a').setAttribute('aria-describedby', `tool-newtab-note ${update.id}`);
  }
}

// A tab left open also drops the badge at expiry without changing filters or focus.
let updateTimer;
function refreshUpdateBadges() {
  clearTimeout(updateTimer);
  const now = Date.now();
  let nextExpiry = Infinity;
  for (const tool of tools) {
    const info = getUpdateInfo(tool.update, now);
    const badge = document.getElementById(`tool-update-${tool.id}`)?.querySelector('.tool-update-badge');
    if (badge) badge.hidden = !info?.recent;
    if (info?.recent) nextExpiry = Math.min(nextExpiry, info.expiresAt);
  }
  if (Number.isFinite(nextExpiry)) updateTimer = setTimeout(refreshUpdateBadges, nextExpiry - now + 1);
}
refreshUpdateBadges();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshUpdateBadges();
});

const filterBar = document.querySelector('.tool-filter-bar');
const filterButtons = [...filterBar.querySelectorAll('[data-tool-filter]')];
const filterStatus = filterBar.querySelector('.tool-filter-status');
const filterLabels = { all: '全部', online: '線上使用', download: '下載使用' };
const searchBox = document.querySelector('.tool-search');
const searchInput = document.querySelector('#tool-search');
const clearSearchButton = document.querySelector('.tool-search-clear');
const emptyState = document.querySelector('.tool-empty');
let activeUsage = 'all';
let composing = false;
let restoringTools = false;
// Store only this tab's filters. A direct project link must remain reachable.
const filterKey = 'gh-studio:filter:v1';
function previousTools() {
  try {
    const state = JSON.parse(sessionStorage.getItem(filterKey));
    if (state && Object.hasOwn(filterLabels, state.usage) && typeof state.query === 'string') return state;
  } catch {}
  return {usage: 'all', query: ''};
}
function rememberTools() {
  try {
    if (activeUsage === 'all' && !searchInput.value) sessionStorage.removeItem(filterKey);
    else sessionStorage.setItem(filterKey, JSON.stringify({usage: activeUsage, query: searchInput.value}));
  } catch {}
}
function updateTools() {
  // A filter selected after a deep link supersedes that card on reload.
  if (!restoringTools && location.hash.startsWith('#project-')) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  const query = normalizeSearch(searchInput.value);
  const terms = query ? query.split(/ +|(?<=[a-z0-9])(?=\p{Script=Han})|(?<=\p{Script=Han})(?=[a-z0-9])/u) : [];
  let visibleCount = 0;
  for (const article of grid.children) {
    const matchesUsage = activeUsage === 'all' || article.dataset.usage === activeUsage;
    const matchesSearch = terms.every(term => article.dataset.searchText.includes(term));
    article.hidden = !matchesUsage || !matchesSearch;
    if (!article.hidden) visibleCount++;
  }
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.toolFilter === activeUsage));
  }
  filterStatus.textContent = `${filterLabels[activeUsage]}：${query ? '找到 ' : ''}${visibleCount} 個工具`;
  clearSearchButton.hidden = searchInput.value.length === 0;
  emptyState.hidden = visibleCount !== 0;
  if (!composing) rememberTools();
}
function filterTools(usage) {
  activeUsage = usage;
  updateTools();
}
function clearSearch() {
  searchInput.value = '';
  updateTools();
  searchInput.focus();
}
for (const button of filterButtons) {
  button.addEventListener('click', () => filterTools(button.dataset.toolFilter));
}
searchInput.addEventListener('compositionstart', () => { composing = true; });
searchInput.addEventListener('compositionend', () => {
  composing = false;
  updateTools();
});
searchInput.addEventListener('input', event => {
  if (!composing && !event.isComposing) updateTools();
});
searchInput.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !composing && !event.isComposing && searchInput.value) {
    event.preventDefault();
    clearSearch();
  }
});
clearSearchButton.addEventListener('click', clearSearch);
emptyState.querySelector('.tool-reset').addEventListener('click', () => {
  searchInput.value = '';
  filterTools('all');
  searchInput.focus();
});
function restoreTools() {
  const state = previousTools();
  searchInput.value = state.query;
  restoringTools = true;
  try { filterTools(state.usage); } finally { restoringTools = false; }
}
restoreTools();
window.addEventListener('pageshow', event => { if (event.persisted) restoreTools(); });
searchBox.hidden = false;
filterBar.hidden = false;

function focusTool() {
  const hash = location.hash.slice(1);
  const item = document.getElementById(hash);
  if (!item || !item.classList.contains('tool-card')) return;
  if (item.hidden) { restoringTools = true; try { searchInput.value = ''; filterTools('all'); } finally { restoringTools = false; } }
  item.querySelector('a').focus({preventScroll:true});
  item.scrollIntoView({block:'start'});
}
// Returning to the same search result does not dispatch hashchange.
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const result = event.target.closest('#results a');
  if (!result || result.href !== location.href || !location.hash.startsWith('#project-')) return;
  event.preventDefault();
  focusTool();
});
window.addEventListener('hashchange',focusTool);
if(location.hash) requestAnimationFrame(focusTool);
