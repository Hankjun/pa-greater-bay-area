'use strict';

const catalog = [...accounts, ...hongKong, ...expansion];
const tracked = catalog.filter(account =>
  /^https:\/\/www\.xiaohongshu\.com\/user\/profile\/[a-f\d]{24}$/.test(account.url));
const accountMap = new Map(tracked.map(account => [account.key, account]));
const state = {city: '', batches: []};
const byId = (id) => document.getElementById(id);
const feed = byId('feed');
const filterCity = byId('feed-city');
const statusNames = {
  complete: '采集完成',
  partial: '部分覆盖',
  blocked: '待登录或访问受限',
  archive: '历史回顾'
};
const shanghaiDay = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', month: 'long', day: 'numeric', weekday: 'short'
});

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value != null) node.textContent = value;
  return node;
}

function dayName(day) {
  return shanghaiDay.format(new Date(day + 'T00:00:00+08:00'));
}

function accountCities(account) {
  return [account.city, ...(account.coverage || '').split('／')].filter(Boolean);
}

function matches(post) {
  const account = accountMap.get(post.account);
  if (!account || !/^[a-f\d]{24}$/.test(post.id)) return false;
  const query = byId('feed-search').value.trim().toLocaleLowerCase();
  const focus = byId('feed-focus').value;
  const matchesScope = state.city === 'wang' ? account.matrix === 'wang' :
    state.city === 'national' ? account.sample === 'national' :
    !state.city || accountCities(account).includes(state.city);
  return matchesScope &&
    (!focus || (post.focus || account.focus || '').includes(focus)) &&
    (!query || [post.title, post.summary, account.name, account.aliases].some(value =>
      String(value ?? '').toLocaleLowerCase().includes(query)));
}

function renderPost(post) {
  const account = accountMap.get(post.account);
  const row = element('li', 'feed-post');
  const meta = element('p', 'post-meta');
  const time = post.dateLabel ? '笔记时间 ' + post.dateLabel : '笔记时间未核对';
  const parts = [...new Set(accountCities(account)), account.sample === 'national' && '全国对照', post.focus, time, post.basis].filter(Boolean);
  meta.append(element('strong', '', account.name), ' · ' + parts.join(' · '));
  const heading = element('h4');
  const link = element('a', '', post.title);
  link.href = 'https://www.xiaohongshu.com/explore/' + post.id;
  link.target = '_blank';
  link.rel = 'noopener';
  heading.append(link);
  row.append(meta, heading, element('p', '', post.summary));
  return row;
}

function renderBatch(batch, posts) {
  const section = element('article', 'feed-batch');
  const head = element('div', 'batch-head');
  const window = batch.window ? batch.window + ' · ' : '';
  head.append(
    element('h3', '', window + batch.label),
    element('span', 'batch-label', statusNames[batch.status] || '待核对'),
    element('span', 'post-meta', posts.length ? posts.length + ' 条笔记' : '')
  );
  section.append(head, element('p', 'batch-summary', batch.digest));
  if (posts.length) {
    const list = element('ul', 'feed-posts');
    list.append(...posts.map(renderPost));
    section.append(list);
  }
  return section;
}

function render() {
  const kind = byId('feed-kind').value;
  const hasPostFilter = state.city || byId('feed-search').value.trim() || byId('feed-focus').value;
  const byDay = new Map();
  for (const batch of state.batches) {
    if (kind && batch.kind !== kind) continue;
    const posts = batch.posts.filter(matches);
    if (hasPostFilter && !posts.length) continue;
    if (!byDay.has(batch.day)) byDay.set(batch.day, []);
    byDay.get(batch.day).push(renderBatch(batch, posts));
  }
  const blocks = Array.from(byDay, ([day, items]) => {
    const section = element('section', 'feed-day');
    const header = element('h2');
    const date = element('time', '', dayName(day));
    date.dateTime = day;
    header.append(date);
    const list = element('div', 'feed-batches');
    list.append(...items);
    section.append(header, list);
    return section;
  });
  feed.replaceChildren(...(blocks.length ? blocks : [
    element('p', 'feed-status', '当前条件下没有可显示的记录。')
  ]));
}

async function load() {
  byId('monitor-targets').textContent = tracked.length + ' 个账号';
  try {
    const response = await fetch('timeline.json', {cache: 'no-cache'});
    if (!response.ok) throw new Error('Timeline unavailable');
    const data = await response.json();
    if (data.version !== 1 || !Array.isArray(data.batches)) throw new Error('Unexpected feed');
    state.batches = [...data.batches].sort((a,b) =>
      (b.at || b.day).localeCompare(a.at || a.day));
    const last = state.batches.find(batch => ['scheduled', 'manual', 'check'].includes(batch.kind));
    if (last) {
      const status = byId('monitor-status');
      status.textContent = statusNames[last.status] || '待核对';
      status.dataset.state = last.status;
      byId('monitor-last').textContent = last.day + (last.window ? ' · ' + last.window : ' · ' + last.label);
      byId('monitor-coverage').textContent = last.checked + ' / ' + last.target + ' 个账号';
    } else {
      byId('monitor-status').textContent = '等待首批采集';
    }
    render();
  } catch {
    byId('monitor-status').textContent = '数据暂不可读';
    feed.replaceChildren(element('p', 'feed-status', '动态数据暂时无法加载。刷新后可重试。'));
  } finally {
    feed.setAttribute('aria-busy', 'false');
  }
}

filterCity.addEventListener('click', event => {
  const button = event.target.closest('button[data-city]');
  if (!button) return;
  state.city = button.dataset.city;
  filterCity.querySelectorAll('button').forEach(item =>
    item.setAttribute('aria-pressed', String(item === button)));
  render();
});
for (const [id, event] of [['feed-search', 'input'], ['feed-focus', 'change'], ['feed-kind', 'change']]) {
  byId(id).addEventListener(event, render);
}
load();
