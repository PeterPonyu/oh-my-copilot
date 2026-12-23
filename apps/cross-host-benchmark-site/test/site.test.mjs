// Builds the site and compares the pages with what they are made of: npm test. No dependencies.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(APP, '..', '..');
const PLUGIN = join(ROOT, 'packages', 'copilot-cli-plugin');
const OUT = join(APP, 'out');
const SITE = 'https://peterponyu.github.io/oh-my-copilot/';

execFileSync(process.execPath, [join(APP, 'build.mjs')], { stdio: 'pipe' });

const read = (path) => readFileSync(join(OUT, path), 'utf8');
const json = (path) => JSON.parse(readFileSync(join(APP, 'generated', path), 'utf8'));
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));
const files = walk(OUT).map((f) => relative(OUT, f).split('\\').join('/'));
const PAGES = ['index.html', 'history/index.html', 'methodology/index.html', '404.html'];
const records = [...json('copilot-snapshots.json'), ...json('cursor-snapshots.json')].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
const front = read('index.html'), history = read('history/index.html'), method = read('methodology/index.html');

test('every recorded run is on the history page with its own numbers, and nothing else is', () => {
  const rows = [...history.matchAll(/<li><div class="ran">([\s\S]*?)<\/div><\/li>/g)].map((m) => m[1]);
  assert.equal(rows.length, records.length);
  records.forEach((r, i) => {
    const row = text(rows[i]);
    assert.ok(rows[i].includes(`datetime="${r.timestamp}"`), `time of ${r.repo} ${r.profile}/${r.variant}`);
    for (const part of [r.repo, r.timestamp.slice(11, 19), `${r.score} of ${r.maxScore}`, `needed ${r.thresholdScore}`, r.sha]) assert.ok(row.includes(part), `"${part}" is missing in: ${row}`);
    const boxes = [...rows[i].matchAll(/<i class="(pass|skip)[^"]*">(\d+)<\/i>/g)].map((m) => [m[1] === 'pass', Number(m[2])]);
    assert.deepEqual(boxes, r.dimensions.map((d) => [d.passed, d.weight]));
  });
});

test('the front page shows the same scores and times', () => {
  const board = front.slice(front.indexOf('data-checks'), front.indexOf('data-note'));
  const shown = [...board.matchAll(/<time datetime="([^"]+)">[\s\S]*?class="sum"><b>(\d+)<\/b> <span>of (\d+)<\/span>/g)].map((m) => [m[1], Number(m[2]), Number(m[3])]);
  assert.deepEqual(shown.sort(), records.map((r) => [r.timestamp, r.score, r.maxScore]).sort());
});

test('the points of every check on the method page are those of the data', () => {
  for (const r of records) for (const d of r.dimensions) {
    const row = method.match(new RegExp(`<tr role="row" id="${d.name}">([\\s\\S]*?)</tr>`))?.[1];
    assert.ok(row, `no row for ${d.name}`);
    const label = { quick: 'quick', full: 'full', backbone: 'points' }[r.profile];
    assert.equal(Number(row.match(new RegExp(`data-l="${label}">(\\d+)<`))?.[1]), d.weight, `${r.profile} ${d.name}`);
  }
});

test('how far two results may be compared is said on the pages', () => {
  const { comparisonPolicy } = json('manifest.json');
  for (const label of comparisonPolicy.allowedComparabilityClasses) assert.ok(text(method).includes(label), label);
  assert.ok(method.includes(`<b>${comparisonPolicy.currentPairingClass}</b>`));
  assert.ok(text(front).includes('cannot be weighed against each other'));
});

test('the front page lists what is in the plugin', () => {
  const names = (dir, end) => readdirSync(join(PLUGIN, dir)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length));
  const agents = names('agents', '.agent.md'), commands = names('commands', '.md');
  const hooks = Object.keys(JSON.parse(readFileSync(join(PLUGIN, 'hooks.json'), 'utf8')).hooks);
  const tools = [...readFileSync(join(PLUGIN, 'mcp-server', 'server.mjs'), 'utf8').matchAll(/^\s+name: "([a-z_]+)",$/gm)].map((m) => m[1]);
  assert.ok(text(front).includes(`Installs ${commands.length} commands, ${agents.length} agents, ${hooks.length} hooks and an MCP server with ${tools.length} tools.`));
  for (const a of agents) assert.ok(front.includes(`id="a-${a}"`), `agent ${a}`);
  for (const c of commands) assert.ok(front.includes(`id="c-${c}"`), `command ${c}`);
  for (const h of hooks) assert.ok(front.includes(`>${h}</a>`), `hook ${h}`);
  for (const t of tools) assert.ok(front.includes(`<code>${t}</code>`), `tool ${t}`);
});

test('the install commands are those of the README', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  const block = text(front.match(/<pre><code>(git clone[\s\S]*?)<\/code>/)[1].replace(/\n/g, '@')).split('@');
  assert.equal(block.length, 3);
  for (const line of block) assert.ok(readme.includes(line), line);
});

test('addresses: all pages exist, and every link inside the site leads to something', () => {
  for (const p of [...PAGES, 'history.html', 'methodology.html']) assert.ok(existsSync(join(OUT, p)), p);
  for (const [from, to] of [['history.html', 'history/'], ['methodology.html', 'methodology/']]) assert.ok(read(from).includes(`url=${to}"`), from);
  for (const p of PAGES) {
    const html = read(p), base = new URL(p.replace(/index\.html$/, ''), SITE);
    for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const u = new URL(link, base);
      if (!u.href.startsWith(SITE)) { assert.equal(u.protocol, 'https:', `${p}: ${link}`); continue; }
      let path = u.pathname.slice(new URL(SITE).pathname.length);
      if (path === '' || path.endsWith('/')) path = posix.join(path, 'index.html');
      assert.ok(existsSync(join(OUT, path)) && statSync(join(OUT, path)).isFile(), `${p} links to ${link}`);
      if (u.hash && extname(path) === '.html') assert.ok(read(path).includes(`id="${decodeURIComponent(u.hash.slice(1))}"`), `${p}: no target for ${link}`);
    }
  }
});

test('head of every page', () => {
  for (const p of PAGES) {
    const html = read(p), description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
    assert.ok(/<html lang="en">/.test(html) && /<title>[^<]{10,}<\/title>/.test(html), p);
    assert.ok(description.length > 40 && description.length <= 160, `${p}: description of ${description.length} characters`);
    const picture = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(picture.startsWith(SITE) && existsSync(join(OUT, picture.slice(SITE.length))), `${p}: preview picture`);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, `${p}: one h1`);
  }
});

test('nothing is loaded from another host, and nothing private is published', () => {
  for (const f of files.filter((n) => /\.(html|css|js|svg|txt)$/.test(n))) {
    const t = read(f);
    assert.doesNotMatch(t, /<(?:script|img|iframe)[^>]+src="(?:https?:)?\/\//, f);
    assert.doesNotMatch(t, /<link[^>]+rel="(?:stylesheet|preload|icon)"[^>]+href="(?:https?:)?\/\//, f);
    assert.doesNotMatch(t, /url\((?:https?:)?\/\//, f);
    assert.doesNotMatch(t, /[\w.+-]+@[\w-]+\.[a-z]{2,}/i, `${f} holds an e-mail address`);
    assert.doesNotMatch(t, /\/home\/|\/Users\/|<workspace>/, `${f} holds a local path`);
  }
});
