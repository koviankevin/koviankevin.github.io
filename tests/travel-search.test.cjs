// npm install --no-save --package-lock=false playwright && npx playwright install chromium
// node --test tests/travel-search.test.cjs  (set BROWSER_CHANNEL=msedge for installed Edge)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const home = 'https://journal.test/';
const trip = '/travel/2018-czech-austria/index.html';
const last = trip + '#day11';
const port = '/2024-haishan-tide.html#day1';
let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL }); });
after(async () => { await browser?.close(); });

async function openSearch(t, extraRows = []) {
  const page = await browser.newPage({ viewport: { width: 390, height: 640 } });
  page.setDefaultTimeout(6000);
  t.after(() => page.close());
  // Serve the actual page, scripts and index without contacting the published site.
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(home)) return route.abort();
    const file = new URL(url).pathname.slice(1) || 'index.html';
    if (file === 'index-data.js' && extraRows.length) {
      const source = readFileSync(path.join(root, file), 'utf8');
      return route.fulfill({ contentType: 'text/javascript',
        body: source + '\nSEARCH_INDEX.push(...' + JSON.stringify(extraRows) + ');' });
    }
    return route.fulfill({ path: path.join(root, file) });
  });
  await page.goto(home);
  await page.locator('.find').click();
  const input = page.locator('#finder input');
  async function search(text) {
    await input.fill(text);
    return page.locator('#results a.hit').evaluateAll(links => links.map(a => a.pathname + a.hash));
  }
  return { page, input, search };
}

test('9/28 includes both trips, but a year or a keyword narrows the chapters', async t => {
  const { search } = await openSearch(t);
  assert.deepEqual(await search('9/27'), [last]);
  assert.deepEqual((await search('9/28')).sort(), [port, last]);
  assert.deepEqual(await search('蜜月 9/28'), [last]);
  assert.deepEqual(await search('海山 9/28'), [port]);
  assert.deepEqual(await search('2024/9/28'), [port]);
  for (const q of ['2019/9/28', '蜜月 2024/9/28', '9/29', '蜜月 9/26', '蜜月 第2天 9/28']) {
    assert.ok(!(await search(q)).includes(last), q);
  }
});

test('full dates locate the section and show its entire date range', async t => {
  const { page, search } = await openSearch(t);
  for (const q of ['2018.09.27', '2018.09.28', '2018/9/28', '2018-09-28', '2018年9月28日',
                   '2018 年 9 月 28 日', '2018 / 9 / 28', '2018 . 09 . 28', '２０１８　年 ９ 月２８ 日',
                   '蜜月2018/09/28', '９月２８日 蜜月', '蜜月 第十一天 9/28']) {
    assert.deepEqual(await search(q), [last], q);
    assert.match(await page.locator('#results .hit small').innerText(), /2018\.09\.27 – 28/);
  }
});

test('combined days use one bookmark without falling back to unrelated body text', async t => {
  const { page, search } = await openSearch(t);
  for (const q of ['蜜月 第12天', '捷奧 第十二天', '蜜月 Day 12', '蜜月 D12', '2018/9/28 第 12 天']) {
    assert.deepEqual(await search(q), [last], q);
    assert.match(await page.locator('#results .hit small').innerText(), /第 12 天.*2018\.09\.27 – 28/);
  }
  assert.deepEqual(await search('2018/9/28'), [last]);
  assert.match(await page.locator('#results .hit small').innerText(), /第 11–12 天/);
  assert.deepEqual(await search('蜜月 第13天'), []);
  assert.deepEqual(await search('蜜月 第12天 9/26'), []);
});

test('inclusive chapter ranges cross month and year boundaries without rolling invalid dates', async t => {
  const { search } = await openSearch(t, [
    ['測試旅程', '旅行', 'fixture.html', '', ''],
    ['閏年', '旅行 · 2024.02.28 – 03.01', 'fixture.html#d1', '', ''],
    ['跨年', '旅行 · 2024.12.30 – 2025.01.02', 'fixture.html#d2', '', ''],
    ['省略年份', '旅行 · 2026.12.31 – 01.02', 'fixture.html#d3', '', '']
  ]);
  for (const date of ['2/28', '2024.02.29', '3/1']) {
    assert.deepEqual(await search('測試旅程 ' + date), ['/fixture.html#d1'], date);
  }
  for (const date of ['2024/12/31', '2025/1/1', '2025/1/2']) {
    assert.deepEqual(await search('測試旅程 ' + date), ['/fixture.html#d2'], date);
  }
  assert.deepEqual(await search('測試旅程 1/1'), ['/fixture.html#d2', '/fixture.html#d3']);
  assert.deepEqual(await search('測試旅程 2027/1/2'), ['/fixture.html#d3']);
  for (const date of ['2023/2/29', '2/30', '3/2', '2024/1/1', '2025/1/3']) {
    assert.deepEqual(await search('測試旅程 ' + date), [], date);
  }
});

test('day numbers, ordinary searches and browser Back preserve the selected result', async t => {
  const { page, input, search } = await openSearch(t);
  for (const q of ['蜜月第二天', '蜜月 Day 2', '蜜月 D2', '蜜月 9/18']) {
    assert.deepEqual(await search(q), [trip + '#day2'], q);
  }
  assert.deepEqual(await search('環島 第2天'), ['/2009-taiwan.html#day2']);
  assert.deepEqual(await search('臺東'), await search('台東'));
  assert.ok((await search('PDF')).includes('/projects/#project-pdf'));
  const query = '蜜月 2018/9/28';
  assert.deepEqual(await search(query), [last]);
  await input.press('Enter');
  await page.waitForURL(home.slice(0, -1) + last);
  await page.goBack();
  await input.waitFor();
  assert.equal(await input.inputValue(), query);
  assert.equal(await page.evaluate(() => document.activeElement.hash), '#day11');

  // Check a scrolled, expanded group as well as a single date result.
  await page.setViewportSize({ width: 390, height: 320 });
  await search('布拉格');
  await page.locator('#results summary').first().click();
  const chapter = page.locator('#results details[open] a').last();
  const position = await chapter.evaluate(link => {
    const finder = document.querySelector('#finder');
    finder.scrollTop = finder.scrollHeight;
    return { top: finder.scrollTop, href: link.href };
  });
  assert.ok(position.top > 0);
  await chapter.click();
  await page.waitForURL(position.href);
  await page.goBack();
  await input.waitFor();
  assert.equal(await input.inputValue(), '布拉格');
  assert.ok(await chapter.isVisible());
  await page.waitForFunction(({ top, href }) =>
    document.activeElement.href === href && document.querySelector('#finder').scrollTop === top, position);
});

test('whole years and months match visit dates, grouping only the matching days', async t => {
  const { page, search } = await openSearch(t, [
    ['跨年行', '旅行 · 2024.12.30 – 2025.01.02', 'year.html', '', ''],
    ['一起跨年', '旅行 · 2024.12.30 – 2025.01.02', 'year.html#d1', '', ''],
  ]);
  for (const q of ['2018/9', '2018 年 9 月', '2018-09', '2018.9', '蜜月 2018年']) {
    assert.ok((await search(q)).some(p => p.startsWith(trip)), q);
    assert.equal(await page.locator('#results a[href*="#day11"]').count(), 1);
  }
  assert.ok((await search('2024 年 7 月 日本')).some(p => p.includes('2024-chubu')));
  assert.ok((await search('2025年')).includes('/year.html#d1'));
  assert.ok((await search('2025/01')).includes('/year.html#d1'));
  assert.ok(!(await search('2025/02')).includes('/year.html#d1'));
  assert.deepEqual(await search('2035年6月 日本'), []);
});
