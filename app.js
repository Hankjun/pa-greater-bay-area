'use strict';

const all = [...accounts, ...hongKong, ...expansion];
const one = (selector) => document.querySelector(selector);
const filters = ['city', 'sample', 'kind', 'focus', 'evidence', 'sort'].map(id => document.getElementById(id));
const [city, sample, kind, focus, evidence, sort] = filters;
const query = one('#search');
const localOnly = one('#local-only');
const results = one('#results');
const dialog = one('#dossier');
const dossierContent = one('#dossier-content');

const shelves = [
  { id: 'reach', title: '高关注账号', label: '按粉丝数排序', group: '数据观察', style: 'reach',
    match: account => numeric(account.fans) >= 3000 },
  { id: 'art', title: '艺术作品集', label: '设计、纯艺、时尚与游戏', group: '专业方向', style: 'art',
    match: account => account.focus.includes('艺术') },
  { id: 'music', title: '音乐与试镜', label: '作曲、声乐、器乐与录制', group: '专业方向', style: 'music',
    match: account => account.focus.includes('音乐') },
  { id: 'teachers', title: '个人老师', label: '课程、教学方向与所属关系', group: '账号角色', style: 'teacher',
    match: account => account.kind === '个人老师' }
];

let activeShelf = '';
let savedOnly = false;
let currentDossier = '';
let opener;
let saved;
try {
  const persisted = JSON.parse(localStorage.getItem('pa-gba-saved') || '[]');
  saved = new Set(Array.isArray(persisted) ? persisted.filter(key => all.some(a => a.key === key)) : []);
} catch {
  saved = new Set();
}

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[char]);
}

function numeric(value) {
  if (!value) return -1;
  const number = Number(value.replace('万', ''));
  return value.includes('万') ? number * 10000 : number;
}

function inCity(account, name, confirmedOnly) {
  if (!name) return !confirmedOnly || Boolean(account.city);
  return account.city === name || (!confirmedOnly && account.coverage?.split('／').includes(name));
}

function evidenceGroup(account) {
  if (account.status.startsWith('小红书')) return 'native';
  if (account.status === '参考站历史快照') return 'archive';
  return 'official';
}

function anchor(url, title) {
  return '<a href="' + escape(url) + '" target="_blank" rel="noopener">' + escape(title) + '</a>';
}

function saveButton(account, small) {
  const selected = saved.has(account.key);
  const action = selected ? '取消收藏' : '收藏档案';
  return '<button type="button" class="' + (small ? 'save-icon' : 'action') + '" data-save="' + account.key +
    '" aria-pressed="' + selected + '" aria-label="' + action + ' ' + escape(account.name) + '">' +
    (small ? (selected ? '★' : '☆') : action) + '</button>';
}

function renderShelves() {
  one('#shelf-list').innerHTML = shelves.map(shelf => {
    const count = all.filter(shelf.match).length;
    return '<button class="shelf ' + shelf.style + '" data-shelf="' + shelf.id + '" aria-pressed="' + (shelf.id === activeShelf) +
      '"><span class="shelf-meta">' + shelf.group + '<span>' + count + ' 份</span></span><span class="shelf-art" aria-hidden="true"></span>' +
      '<strong>' + shelf.title + '</strong><span class="shelf-desc">' + shelf.label + '</span></button>';
  }).join('');
}

function accountRow(account) {
  const place = account.city || (account.coverage ? '覆盖' + account.coverage : '坐标待核');
  const coverage = account.city && account.coverage ? ' · 覆盖' + account.coverage : '';
  const tags = [place + coverage, account.kind, account.focus, account.role, account.matrix === 'wang' && '王老师／老王'].filter(Boolean).map(escape).join(' · ');
  const tone = account.focus === '音乐' ? 'music' : account.focus === '艺术' ? 'art' : 'dual';
  return '<article class="account"><div class="account-mark ' + tone + '" aria-hidden="true">' +
    (tone === 'music' ? '音' : tone === 'art' ? '艺' : '双') + '</div><div class="account-main">' +
    '<button class="account-name" data-open="' + account.key + '">' + escape(account.name) + '</button>' +
    '<div class="account-meta">' + tags + '</div></div>' +
    '<div class="measure"><small>粉丝</small><strong>' + escape(account.fans ?? '未采') + '</strong></div>' +
    '<div class="measure"><small>获赞与收藏</small><strong>' + escape(account.engagement ?? '未采') + '</strong></div>' +
    '<span class="evidence-tag ' + (evidenceGroup(account) === 'native' ? '' : 'web') + '">' + escape(account.status) + '</span>' +
    saveButton(account, true) + '</article>';
}

function render() {
  const word = query.value.trim().toLocaleLowerCase();
  const shelf = shelves.find(item => item.id === activeShelf);
  const visible = all.filter(account =>
    (!savedOnly || saved.has(account.key)) &&
    (!shelf || shelf.match(account)) &&
    inCity(account, city.value, localOnly.checked) &&
    (sample.value === 'wang' ? account.matrix === 'wang' : !sample.value || account.sample === sample.value) &&
    (!kind.value || account.kind === kind.value) &&
    (!focus.value || account.focus.includes(focus.value)) &&
    (!evidence.value || evidenceGroup(account) === evidence.value) &&
    (!word || [account.name, account.handle, account.city, account.coverage, account.location, account.focus, account.kind, account.role,
      account.summary, account.title, account.topics, account.aliases].some(value => value?.toLocaleLowerCase().includes(word)))
  );
  if (sort.value) visible.sort((a, b) => numeric(b[sort.value]) - numeric(a[sort.value]));
  const tag = savedOnly ? '我的清单 · ' : shelf ? shelf.title + ' · ' : '';
  one('#result-summary').textContent = tag + visible.length + ' 份档案';
  results.innerHTML = visible.length ? visible.map(accountRow).join('') :
    '<p class="empty">' + (savedOnly && !saved.size ? '你的清单还是空的。点击档案旁的星标即可收藏。' :
    '当前筛选下没有档案。可试试其他城市、角色或关键词。') + '</p>';
  one('#saved-total').textContent = saved.size;
  one('#open-saved').setAttribute('aria-pressed', String(savedOnly));
  document.querySelectorAll('[data-shelf]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.shelf === activeShelf));
  });
}

function detailSection(title, text) {
  return '<section class="detail-section"><h3>' + title + '</h3><p>' + escape(text) + '</p></section>';
}

function showDossier(account, updateUrl) {
  currentDossier = account.key;
  const relation = all.find(item => item.key === account.relation);
  const observedAt = account.checkedAt || (account.handle ? '2026-12-06' : '2026-12-07');
  const info = [account.city || '本地坐标待核对', account.coverage && '覆盖 ' + account.coverage, account.kind,
    account.focus, account.role, account.sample === 'national' && '全国对照', '核对日期 ' + observedAt].filter(Boolean).map(escape).join(' · ');
  const dates = account.dates ? detailSection('近期发文样本', account.dates + '。' + account.topics) : '';
  const related = account.related?.length ? '<ul class="detail-links">' + account.related.map(item =>
    '<li>' + anchor(item.url, item.title) + '</li>').join('') + '</ul>' : '';
  dossierContent.innerHTML =
    '<div class="modal-bar"><span class="evidence-tag">' + escape(account.status) + '</span>' +
    '<button class="close" aria-label="关闭档案">×</button></div>' +
    '<p class="account-meta">' + info + '</p><h2 id="dossier-title">' + escape(account.name) + '</h2>' +
    '<p class="dossier-intro">' + escape(account.summary) + '</p>' +
    '<dl class="dossier-stats"><div><dt>小红书号</dt><dd>' + escape(account.handle ?? '待核对') + '</dd></div>' +
    '<div><dt>粉丝</dt><dd>' + escape(account.fans ?? '未采') + '</dd></div>' +
    '<div><dt>获赞与收藏</dt><dd>' + escape(account.engagement ?? '未采') + '</dd></div>' +
    '<div><dt>30／90 天发文下界</dt><dd>' + escape(account.cadence ?? '未采') + '</dd></div></dl>' +
    detailSection('地域证据', account.location) + dates +
    (account.relationship ? detailSection('矩阵关联证据', account.relationship) : '') +
    '<section class="detail-section"><h3>' + (account.handle ? '代表笔记与来源' : '公开核对来源') + '</h3>' +
    '<p>' + anchor(account.source, account.title) + (account.metrics ? ' · 赞／藏／评 ' + escape(account.metrics) : '') + '</p>' +
    '<p>' + escape(account.evidence) + '</p>' + related + '</section>' +
    (relation ? '<section class="detail-section"><h3>关联档案</h3><button class="text-button" data-open="' + relation.key + '">' +
      escape(relation.name) + '</button></section>' : '') +
    '<div class="dossier-actions">' + saveButton(account, false) +
    (/^[a-f0-9]{24}$/.test(account.key) ? '<a href="strategy.html?account=' + account.key + '">查看策略图谱</a>' : '') +
    (account.url === account.source ? '' : anchor(account.url, (account.platform || '小红书') + '主页')) + '</div>';

  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  one('.close').focus();
  if (updateUrl) history.replaceState(null, '', '#account-' + account.key);
}

function reset() {
  filters.forEach(input => { input.value = ''; });
  query.value = '';
  localOnly.checked = false;
  activeShelf = '';
  savedOnly = false;
}

function catalog() {
  one('#catalog').scrollIntoView({block:'start'});
}

function toggleSave(key) {
  if (saved.has(key)) saved.delete(key);
  else saved.add(key);
  try {
    localStorage.setItem('pa-gba-saved', JSON.stringify([...saved]));
  } catch { /* Keep the in-session list when local storage is unavailable. */ }
  render();
  const controls = [results, dossierContent];
  for (const control of controls) {
    const button = control.querySelector('[data-save="' + key + '"]');
    const account = all.find(item => item.key === key);
    if (button && account) button.outerHTML = saveButton(account, control === results);
  }
  const scope = dialog.open ? dossierContent : results;
  (scope.querySelector('[data-save="' + key + '"]') || one('#open-saved')).focus();
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset;
  if (action.open) {
    if (!dialog.open) opener = action.open;
    showDossier(all.find(account => account.key === action.open), true);
  }
  if (action.save) toggleSave(action.save);
  if (action.city) {
    reset();
    city.value = action.city;
    render();
    catalog();
  }
  if (action.shelf) {
    const next = activeShelf === action.shelf ? '' : action.shelf;
    reset();
    activeShelf = next;
    if (next === 'reach') sort.value = 'fans';
    render();
    catalog();
  }
  if (button.id === 'open-saved') {
    const next = !savedOnly;
    reset();
    savedOnly = next;
    render();
    catalog();
  }
  if (button.id === 'reset') {
    reset();
    render();
  }
  if (button.classList.contains('close')) dialog.close();
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  }
});
dialog.addEventListener('close', () => {
  if (location.hash === '#account-' + currentDossier) history.replaceState(null, '', '#catalog');
  (opener && results.querySelector('[data-open="' + opener + '"]'))?.focus();
  currentDossier = '';
});

function followHash() {
  const account = all.find(item => location.hash === '#account-' + item.key);
  if (account) showDossier(account, false);
}

filters.forEach(input => input.addEventListener('change', render));
localOnly.addEventListener('change', render);
query.addEventListener('input', render);
window.addEventListener('hashchange', followHash);

for (const button of document.querySelectorAll('[data-city]')) {
  const name = button.dataset.city;
  const direct = all.filter(account => account.city === name).length;
  const covered = all.filter(account => account.city !== name && inCity(account, name, false)).length;
  button.querySelector('.city-count').textContent = direct + ' 本地' + (covered ? ' · ' + covered + ' 覆盖' : '');
}
const existingCities = new Set(Array.from(city.options, option => option.value));
const extraCities = [...new Set(all.flatMap(account => [account.city, ...(account.coverage || '').split('／')]))]
  .filter(name => name && !existingCities.has(name));
extraCities.sort((a, b) => a.localeCompare(b, 'zh-Hans'));
for (const name of extraCities) city.add(new Option(name));
const requestedSample = new URLSearchParams(location.search).get('sample');
if (requestedSample === 'wang' || requestedSample === 'national') sample.value = requestedSample;

const profileCount = new Set(all.map(account => account.url).filter(url =>
  /^https:\/\/www\.xiaohongshu\.com\/user\/profile\/[a-f\d]{24}$/.test(url)
)).size;
one('#snapshot-count').textContent = profileCount + ' 个小红书号 · ' + all.length + ' 份档案';

renderShelves();
render();
followHash();
