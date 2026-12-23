// Writes the website into out/: node build.mjs. No dependencies.
// The texts are here; everything that is counted, listed or drawn comes from data.mjs.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { HERE, readPlugin, readRuns } from './data.mjs';

const SITE = 'https://peterponyu.github.io/oh-my-copilot/';
const REPO = 'https://github.com/PeterPonyu/oh-my-copilot';
const SISTER = 'https://peterponyu.github.io/oh-my-cursor/';
const OUT = join(HERE, 'out');

const plugin = readPlugin();
const { manifest, runs, forms } = readRuns();

// ------------------------------------------------------------------------------------------------ small tools
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const file = (path) => `${REPO}/blob/main/${path}`;
const inPlugin = (path) => file(`packages/copilot-cli-plugin/${path}`);
const commit = (repo, sha) => `https://github.com/PeterPonyu/${repo}/commit/${sha}`;
const clock = (iso) => iso.slice(11, 19);
const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const day = (iso) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const word = (n) => words[n] ?? String(n);
const Word = (n) => word(n).replace(/^./, (c) => c.toUpperCase());
// File names, paths, commands and options inside a sentence are set in the typed face.
const typed = (s) => esc(s).replace(/(?<![\w/.-])((?:\.omcp|\.copilot-hooks|~\/|\/omcp:)[\w./*:-]*[\w/*]|rm -rf \/|[A-Z]+(?:_[A-Z]+)+|AGENTS\.md|cursor-agent)(?![\w-])/g, '<code>$1</code>');
const tick = (n = 0) => `<svg class="tick" viewBox="0 0 20 18" aria-hidden="true"><use href="#tick${n % 3}"/></svg>`;
const command = (s) => s.split('\n').map((l) => l.split(' ').map((w) => (w.length > 27 || !w.includes('-') ? esc(w) : `<n-b>${esc(w)}</n-b>`)).join(' ')).join('\n');
const copy = (what) => `<button type="button" class="copy" data-copy>Copy<span class="off"> ${esc(what)}</span></button>`;

// ------------------------------------------------------------------------------------------------ frame
const NAV = [['', 'oh-my-copilot'], ['#commands', 'Commands'], ['#first', 'First job'], ['#checks', 'Checks'], ['history/', 'History'], ['methodology/', 'Method'], [REPO, 'Code']];

// The two names are never broken at a hyphen.
const whole = (html) => html.replace(/>[^<]+/g, (s) => (s.includes('://') ? s : s.replace(/oh-my-(?:copilot|cursor)(?!\.git)/g, '<n-b>$&</n-b>')));

function page({ path, title, description, body, up = path ? '../' : '' }) {
  const here = path || '';
  const nav = NAV.map(([to, name]) => {
    const href = to.startsWith('http') ? to : (to.startsWith('#') && !here ? to : `${up}${to}` || './');
    return `<a href="${href}"${to === here ? ' aria-current="page"' : ''}>${name}</a>`;
  }).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="${up}theme.js"></script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${path === '404.html' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="oh-my-copilot">
<meta property="og:url" content="${SITE}${path === '404.html' ? '' : path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}assets/oh-my-copilot-social-preview.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="oh-my-copilot: strips with ticks for the agents that each command calls">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#cbd5dd" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#10161c" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${up}icon.svg" type="image/svg+xml">
<link rel="preload" href="${up}fonts/strip-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${up}fonts/text-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}site.css">
<script src="${up}site.js" defer></script>
</head>
<body>
<a class="to-main" href="#main">Skip to the text</a>
<svg class="off" aria-hidden="true" width="0" height="0"><symbol id="tick0" viewBox="0 0 20 18"><path d="M2.6 10.4c1.8 1 3 2.4 4 4.4C8.700 9.800 12 5.300 17.600 2"/></symbol><symbol id="tick1" viewBox="0 0 20 18"><path d="M3 9.400c1.500 1.400 2.600 3 3.400 5.200C9 9.400 12.300 5.600 17 2.800"/></symbol><symbol id="tick2" viewBox="0 0 20 18"><path d="M2.300 11c1.700.6 3 1.900 4.200 3.900C8.400 10.500 11.900 6 18.100 3"/></symbol></svg>
<header class="wrap top">
<nav aria-label="Site">${nav}</nav>
<button class="theme" type="button" data-theme-toggle><i aria-hidden="true"></i>Light or dark</button>
</header>
<main id="main">
${whole(body)}
</main>
<footer class="wrap foot">
<p>oh-my-copilot by <a href="https://peterponyu.github.io/">Zeyu Fu</a>. <a href="${file('LICENSE')}">MIT licence</a>. <a href="${REPO}">Code on GitHub</a>. Sister project: <a href="${SISTER}">oh-my-cursor</a>.</p>
<p><a href="${REPO}/tree/site-2026-12">Earlier version of this site</a></p>
</footer>
</body>
</html>
`;
}

// ------------------------------------------------------------------------------------------------ command strips
const agentText = Object.fromEntries(plugin.agents.map((a) => [a.name, a.text]));
const columns = plugin.agents.filter((a) => a.by.length);
const alone = plugin.agents.filter((a) => !a.by.length);

function strip(c, boxes) {
  const cells = boxes ? `<span class="boxes" aria-hidden="true">${columns.map((a, i) => (c.calls.includes(a.name) ? `<i class="on">${tick(i + c.name.length)}</i>` : '<i></i>')).join('')}</span>` : '';
  const who = boxes ? `<span class="who"><span class="off">Calls </span>${c.calls.map((a) => `<span>${a}</span>`).join('<span class="off">, </span>')}</span>` : '';
  const agents = c.calls.length ? `<ul class="cast">${c.calls.map((a) => `<li><a href="#a-${a}">${a}</a> ${typed(agentText[a])}</li>`).join('')}</ul>` : '';
  const files = [['Command file', `commands/${c.name}.md`], c.skill && ['Skill file', `skills/${c.name}/SKILL.md`]].filter(Boolean);
  return `<details class="strip${boxes ? '' : ' plain'}" id="c-${c.name}"${boxes ? ` data-calls="${c.calls.join(' ')}"` : ''}>
<summary><span class="row"><span class="cmd">/omcp:${c.name}</span>${cells}<span class="what">${typed(c.text)}</span>${who}</span></summary>
<div class="more">
<ul class="forms">${c.forms.map((f) => `<li><code>${esc(f)}</code></li>`).join('')}</ul>
${agents}
<p>${files.map(([name, path]) => `<a href="${inPlugin(path)}">${name}</a>`).join(' ')}</p>
</div>
</details>`;
}

const commandBoard = `<div class="board" data-calls-board>
<div class="heads">
<div class="names">${columns.map((a) => `<button type="button" data-agent="${a.name}" data-text="${esc(a.text)}" data-by="${a.by.length}" aria-pressed="false"><span>${a.name}</span></button>`).join('')}</div>
<div class="say" data-say aria-live="polite"><p>Choose an agent by its name to see which strips call it.</p></div>
</div>
${plugin.withAgents.map(([title, cs]) => `<section class="bay" data-fold><h3>${title}</h3><div class="rack">${cs.map((c) => strip(c, true)).join('\n')}</div></section>`).join('\n')}
</div>`;

const otherCommands = `<div class="pairs">
${plugin.withoutAgents.map(([title, cs]) => `<section class="small-bay" data-fold><h3>${title}</h3><div class="rack">${cs.map((c) => strip(c, false)).join('\n')}</div></section>`).join('\n')}
</div>`;

// ------------------------------------------------------------------------------------------------ check strips
const share = (n) => `minmax(0,${n}fr)`;
const HOSTS = {
  copilot: { title: 'oh-my-copilot', where: 'in GitHub Copilot CLI 1.0.34' },
  cursor: { title: 'oh-my-cursor', where: 'in Cursor’s command-line agent' },
};

function checkForm(f, link) {
  const cols = f.checks.map((c) => share(c.points)).join(' ');
  const rows = f.checks.map((c) => `${Math.round(c.points * 3.2)}px`).join(' ');
  const n = f.checks.length;
  const head = `<div role="row" class="r"><span role="columnheader" class="h run-h"><span class="off">Run</span></span>${f.checks.map((c, i) => `<span role="columnheader" class="h${c.prompt ? ' prompt' : ''}" style="--i:${i + 1}"><a href="${link}#${c.id}" data-check="${c.id}">${c.label}</a></span>`).join('')}<span role="columnheader" class="h sum-h">points</span></div>`;
  const body = f.runs.map((r, j) => `<div role="row" class="r" style="--r:${j + 1}"><i class="paper" aria-hidden="true"></i><span role="rowheader" class="run"><b>${r.name}</b> <time datetime="${r.time}">${clock(r.time)}</time></span>${r.checks.map((c, i) => `<span role="cell" class="c ${c.skipped ? 'skip' : c.passed ? 'pass' : 'fail'}${c.prompt ? ' prompt' : ''}" style="--i:${i + 1}" data-check="${c.id}">${c.skipped ? `<span class="n">${c.points}</span><span class="w">skipped</span>` : `${c.passed ? tick(i + j) : ''}<span class="n">${c.points}</span><span class="off"> points, ${c.passed ? 'passed' : 'failed'}</span>`}</span>`).join('')}<span role="cell" class="sum"><b>${r.score}</b> <span>of ${r.max}</span></span></div>`).join('');
  return `<div role="table" aria-label="${HOSTS[f.host].title}, ${f.profile} list" class="form" style="--cols:${cols};--rows:${rows};--runs:${f.runs.length};--n:${n}">${head}${body}</div>`;
}

const byId = {};
for (const f of forms) for (const c of f.checks) (byId[c.id] ??= { ...c, host: f.host, seen: [] }).seen.push(...f.runs.map((r) => ({ run: r.name, ...r.checks.find((x) => x.id === c.id) })));
const FIRST_CHECK = 'PLUGIN_AGENT_OK';

function checkBoard(link) {
  const hosts = ['copilot', 'cursor'].map((h) => {
    const fs = forms.filter((f) => f.host === h);
    const r = fs[0].runs[0];
    return `<section class="host"><h3>${HOSTS[h].title} <span>${HOSTS[h].where}, ${fs[0].max} points, commit <a href="${commit(r.repo, r.sha)}">${r.sha}</a></span></h3>${fs.map((f) => checkForm(f, link)).join('')}</section>`;
  }).join('');
  const notes = Object.values(byId).map((c) => `<div data-for="${c.id}"${c.id === FIRST_CHECK ? '' : ' class="hid"'}><p><b>${c.label}</b> ${typed(c.text)}</p><p class="seen">${c.seen.map((s) => `<span>${s.run}: ${s.skipped ? 'skipped' : s.passed ? 'passed' : 'failed'}, ${s.points} points</span>`).join(' ')}</p></div>`).join('');
  return `<div class="checks" data-checks>
<ul class="key"><li><i class="pass"></i>files, set-up, hooks</li><li><i class="pass prompt"></i>an agent answers a prompt</li><li><i class="skip"></i>skipped in this run</li><li>size of a box = its share of the points</li></ul>
${hosts}
<div class="note" data-note aria-live="polite">${notes}</div>
</div>`;
}

// ------------------------------------------------------------------------------------------------ front page
const named = plugin.withAgents.reduce((n, [, cs]) => n + cs.length, 0);
const other = plugin.commands.length - named;
const latest = runs.at(-1);
const steps = [
  ['First', '/omcp:deep-interview "build me a CLI that watches markdown files and hot-reloads a preview"', 'Asks questions until the idea is clear enough.', 'Writes <mark>the spec</mark> to <code>.omcp/specs/deep-interview-&lt;slug&gt;.md</code>'],
  ['Then', '/omcp:ralplan', 'Planner, architect and critic work on <mark>the spec</mark> until they agree.', 'Writes <mark>the plan</mark> to <code>.omcp/plans/&lt;slug&gt;-plan.md</code>'],
  ['Last', '/omcp:autopilot', 'Writes the code from <mark>the plan</mark> and tests it.', 'Leaves working code in your project'],
];

const front = page({
  path: '',
  title: 'oh-my-copilot: commands and agents for GitHub Copilot CLI',
  description: `A plugin for GitHub Copilot CLI: ${plugin.commands.length} commands that call ${plugin.agents.length} agents, ${plugin.hooks.length} hooks, ${plugin.toolCount} MCP tools. Which command calls whom, how to install it, its test runs.`,
  body: `<div class="wrap hero">
<div>
<h1>oh-my-copilot</h1>
<p class="lead">A plugin for GitHub Copilot CLI. You type one command, and it calls the agents that the job needs: a planner, a critic, someone who writes the code, someone who checks it.</p>
</div>
<div class="get">
<div class="slip"><pre><code>git clone ${REPO}.git
cd oh-my-copilot
copilot plugin install ./packages/copilot-cli-plugin</code></pre>${copy('the three install commands')}</div>
<p>Installs ${plugin.commands.length} commands, ${plugin.agents.length} agents, ${plugin.hooks.length} hooks and an MCP server with ${plugin.toolCount} tools. Needs Copilot CLI and Node.js 22 or later. Version ${plugin.version}, MIT licence. <a href="#install">More on installing</a></p>
</div>
</div>

<section id="commands" class="wrap" aria-labelledby="h-commands">
<div class="over"><h2 id="h-commands">Which agents a command calls</h2>
<p>Each strip is one command, and a tick is an agent that its skill file names. Open a strip for its arguments, its agents and its files.</p></div>
${commandBoard}
<p class="after">${named} of the ${plugin.commands.length} commands name their agents. ${alone.length ? `${list(alone.map((a) => `<a href="#a-${a.name}">${a.name}</a>`))} is the one agent that no command names. It delegates to the others by itself.` : ''}</p>
</section>

<section id="first" class="wrap" aria-labelledby="h-first">
<div class="over"><h2 id="h-first">A first job in three commands</h2>
<p>The example from the plugin’s own README, from an idea to working code. Start <code>copilot</code> in a project and type each command by itself, without a sentence around it.</p></div>
<ol class="chain">
${steps.map(([when, cmd, what, leaves]) => `<li><span class="when">${when}</span><div class="slip"><div class="ask"><code>${command(cmd)}</code>${copy(cmd.split(' ')[0])}</div><p class="does">${what}</p><p class="leaves">${leaves}</p></div></li>`).join('\n')}
</ol>
<p class="after">The file <code>.omcp/state/pipeline-state.json</code> shows at any time how far the job has come. <code>/omcp:cancel --all</code> stops everything that is still running.</p>
</section>

<section id="checks" class="wrap" aria-labelledby="h-checks">
<div class="over"><h2 id="h-checks">Five test runs, two plugins</h2>
<p>oh-my-copilot and its sister project oh-my-cursor test themselves with checklists of their own. On ${day(latest.time)} these ran ${word(runs.length)} times, twice without prompts to an agent. Choose a check to read what it asks for. Times are in UTC.</p></div>
${checkBoard('methodology/')}
<p class="after">The runs without prompts leave out the magenta checks and therefore stop at ${list(runs.filter((r) => r.score < r.max).map((r) => r.score))} points. The two projects have different checklists, so their totals cannot be weighed against each other, and they say nothing about which assistant writes better code. <a href="methodology/">How the checks are scored</a> and <a href="history/">the five runs in order of time</a>.</p>
</section>

<section id="others" class="wrap" aria-labelledby="h-others">
<div class="over"><h2 id="h-others">The other ${other} commands</h2>
<p>These name no agents in their files. ${plugin.onlySkills.length ? `One more skill, ${list(plugin.onlySkills.map((s) => `<a href="${inPlugin(`skills/${s}/SKILL.md`)}">${s}</a>`))}, has no command: it is the list of agents and tools that Copilot loads when it needs it.` : ''}</p></div>
${otherCommands}
</section>

<section id="agents" class="wrap" aria-labelledby="h-agents">
<div class="over"><h2 id="h-agents">The ${plugin.agents.length} agents</h2>
<p>To ask one directly, name it with the prefix: <code>copilot --agent 'omcp:reviewer' -p "Review this repo"</code></p></div>
<div class="agents">
${plugin.roles.map(([title, as]) => `<section class="role" data-fold><h3>${title}</h3><ul>${as.map((a) => `<li id="a-${a.name}"><p><a href="${inPlugin(`agents/${a.name}.agent.md`)}">${a.name}</a> ${typed(a.text)}</p>${a.by.length ? `<p class="by"><span class="off">Called by </span>${a.by.map((c) => `<a href="#c-${c}">${c}</a>`).join(' ')}</p>` : ''}</li>`).join('\n')}</ul></section>`).join('\n')}
</div>
</section>

<section id="hooks" class="wrap" aria-labelledby="h-hooks">
<div class="over"><h2 id="h-hooks">${plugin.hooks.length} hooks</h2>
<p>Small scripts that Copilot CLI runs by itself. Their logs are in <code>.copilot-hooks/</code> in your project.</p></div>
<dl class="hooks">
${plugin.hooks.map((h) => `<div><dt><a href="${inPlugin(h.script)}">${h.event}</a></dt><dd>${typed(h.text)}</dd></div>`).join('\n')}
</dl>
</section>

<section id="tools" class="wrap" aria-labelledby="h-tools">
<div class="over"><h2 id="h-tools">${plugin.toolCount} MCP tools</h2>
<p>One server, already bundled, with which the agents keep notes and state between sessions. The files are in <code>.omcp/</code> in your project.</p></div>
<dl class="tools">
${plugin.tools.map((t) => `<div><dt>${t.family.replace('_', ' ')} <span>${typed(t.text)}</span></dt><dd>${t.list.map((n) => `<code>${n}</code>`).join(' ')}</dd></div>`).join('\n')}
</dl>
</section>

<div class="wrap two">
<section id="install" aria-labelledby="h-install">
<h2 id="h-install">Installing</h2>
<p>You need <code>git</code>, <code>node</code> 22 or later and GitHub Copilot CLI (<code>copilot</code>). The MCP server is a single file in the plugin, so there is nothing to install with <code>npm</code>.</p>
<div class="slip"><pre><code>git clone ${REPO}.git
cd oh-my-copilot
copilot plugin install ./packages/copilot-cli-plugin</code></pre>${copy('the three install commands')}</div>
<p>Then check that the plugin is in place. The last line should read <code>Result: PASS</code>.</p>
<div class="slip one"><pre><code>bash scripts/check-install-state.sh</code></pre>${copy('the check command')}</div>
<p>Copilot CLI may warn that installing from a local path is deprecated. The plugin still installs; it is not in a marketplace yet. <a href="${file('docs/installation.md')}">Installation guide, with help when something fails</a></p>
</section>
<section id="scope" aria-labelledby="h-scope">
<h2 id="h-scope">What it is made for</h2>
<p>The plugin works in Copilot CLI, the assistant in the terminal, and uses what Copilot CLI offers: agents, typed commands, hooks and MCP. Copilot in an editor, the cloud agent and the SDK are outside its scope. <a href="${file('docs/known-limitations.md')}">Known limits</a></p>
<p>For the Cursor editor there is a sister project, <a href="${SISTER}">oh-my-cursor</a>. The two are separate plugins with their own agents, skills and checks.</p>
<h3 id="documents">Documents</h3>
<ul class="docs">
${[['README', 'README.md'], ['Quick start', 'docs/quick-start.md'], ['Usage', 'docs/usage.md'], ['How the three steps hand over', 'docs/plugin-internal/orchestration.md'], ['State: what is kept where', 'docs/state-contract.md'], ['Hooks', 'docs/hook-surface.md'], ['Benchmark docs', 'docs/benchmark-status.md'], ['How to run the benchmark', 'benchmark/README.md'], ['Changes', 'packages/copilot-cli-plugin/CHANGELOG.md'], ['References', 'docs/references.md']].map(([n, p]) => `<li><a href="${file(p)}">${n}</a></li>`).join('')}
</ul>
</section>
</div>`,
});

// ------------------------------------------------------------------------------------------------ history
const boxesOf = (r) => `<span class="mini" aria-hidden="true" style="grid-template-columns:${r.checks.map((c) => share(c.points)).join(' ')}">${r.checks.map((c) => `<i class="${c.skipped ? 'skip' : 'pass'}${c.prompt ? ' prompt' : ''}">${c.points}</i>`).join('')}</span>`;
const inWords = (r) => {
  const done = r.checks.filter((c) => c.passed), left = r.checks.filter((c) => !c.passed);
  return `${done.length} of ${r.checks.length} checks passed${left.length ? `, skipped: ${list(left.map((c) => c.label))}` : ''}`;
};
const sec = (iso) => Date.parse(iso) / 1000;
const FROM = Math.floor(sec(runs[0].time) / 10) * 10; // the rail begins at a full ten seconds
const TO = Math.ceil(sec(latest.time) / 10) * 10;
const at = (s) => ((s - FROM) / (TO - FROM)) * 100;
const minutes = [];
for (let s = Math.ceil(FROM / 60) * 60; s <= TO; s += 60) minutes.push(s);
const tens = [];
for (let s = FROM; s <= TO; s += 10) tens.push(s);
const rail = `<div class="scale" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">
<path class="tens" d="${tens.map((s) => `M46 ${at(s).toFixed(2)}H52`).join('')}"/><path class="mins" d="${minutes.map((s) => `M40 ${at(s).toFixed(2)}H46`).join('')}"/>
<path d="M52 0V100"/>
${runs.map((r, i) => `<path class="lead-line" d="M52 ${at(sec(r.time)).toFixed(2)}L100 ${((i + 0.5) / runs.length * 100).toFixed(2)}"/>`).join('')}
</svg>${minutes.map((s) => `<b style="top:${at(s).toFixed(2)}%">${new Date(s * 1000).toISOString().slice(11, 16)}</b>`).join('')}${runs.map((r) => `<i style="top:${at(sec(r.time)).toFixed(2)}%"></i>`).join('')}</div>`;
// The folder with the records is linked where it holds no names of accounts.
const records = (r) => (r.host === 'copilot' ? `<a href="${REPO}/tree/${manifest.repos.find((x) => x.repo === r.repo).sourceSha}/${r.folder}">Records</a>` : '');
const perHost = (h) => runs.filter((r) => r.host === h);
const span = sec(latest.time) - sec(runs[0].time);
const later = Math.round((sec(manifest.generatedAt) - sec(latest.time)) / 60);
const pair = ['copilot', 'cursor'].map((h) => { const [p, v] = manifest.captureSkew.comparisonPair[h].split('/'); return runs.find((r) => r.host === h && r.profile === p && r.variant === v); });
if (span > 120) throw new Error('the text of the history page says "within two minutes"');

const history = page({
  path: 'history/',
  title: `Five runs on ${day(latest.time)} | oh-my-copilot`,
  description: `When oh-my-copilot and oh-my-cursor went through their checklists on ${day(latest.time)}: time, score, commit and record of each of the ${word(runs.length)} runs.`,
  body: `<div class="wrap page-head">
<h1>${Word(runs.length)} runs on ${day(latest.time)}</h1>
<p class="lead">oh-my-copilot went through its checklists ${word(perHost('copilot').length)} times and oh-my-cursor through its own ${perHost('cursor').length === 2 ? 'twice' : `${word(perHost('cursor').length)} times`}, all within two minutes. The rail on the left is drawn to scale. Each time is the end of a run, in UTC.</p>
</div>

<section class="wrap" aria-labelledby="h-runs">
<h2 id="h-runs" class="off">The runs in order of time</h2>
<ul class="key"><li><i class="pass"></i>files, set-up, hooks</li><li><i class="pass prompt"></i>an agent answers a prompt</li><li><i class="skip"></i>skipped in this run</li><li>width of a box = its share of the points</li></ul>
<div class="rail">
${rail}
<ol class="runs">
${runs.map((r) => `<li><div class="ran"><time datetime="${r.time}">${clock(r.time)}</time><p class="whose"><b>${r.repo}</b> ${r.name}</p>${boxesOf(r)}<span class="off">${inWords(r)}.</span><p class="got"><b>${r.score}</b> of ${r.max}</p><p class="from"><span>needed ${r.threshold}</span> <a href="${commit(r.repo, r.sha)}"><i>Commit </i>${r.sha}</a> ${records(r)}</p></div></li>`).join('\n')}
</ol>
</div>
<div class="rail later">
<div class="scale" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="gap" d="M52 0V100"/><path class="lead-line" d="M52 100H100"/></svg><i></i></div>
<div class="ran"><time datetime="${manifest.generatedAt}">${clock(manifest.generatedAt)}</time><p class="whose"><b>Collected</b> ${Math.floor(later / 60)} hours ${later % 60} minutes later: ${manifest.repos.map((x) => `${word(x.recordCount)} records of ${x.repo}`).join(' and ')} are put into the data files of this site. <a href="${file('apps/cross-host-benchmark-site/generated/manifest.json')}">List of the files</a></p></div>
</div>
</section>

<div class="wrap two">
<section aria-labelledby="h-pair">
<h2 id="h-pair">The two runs with every check</h2>
<p>${pair.map((r) => `“${r.name}” of ${r.repo} reached ${r.score} of ${r.max} points`).join(', and ')}. They ended ${manifest.captureSkew.seconds} seconds apart. The lists behind them are different, so the two totals are shown side by side and not weighed against each other. <a href="../methodology/#compare">Why</a></p>
</section>
<section aria-labelledby="h-later">
<h2 id="h-later">Later runs</h2>
<p>The checklists of oh-my-copilot have grown since then, and with them the number of points. <a href="${file('docs/benchmark-status.md')}">Present lists and their results</a> and <a href="${file('benchmark/results/history.md')}">every run in the repository</a></p>
</section>
</div>`,
});

// ------------------------------------------------------------------------------------------------ method
for (const r of runs) {
  const need = r.checks.filter((c) => c.required).reduce((n, c) => n + c.points, 0);
  if (need !== r.threshold || !r.passed || r.checks.some((c) => c.required && !c.passed)) throw new Error(`the rule on the method page does not hold for ${r.repo} ${r.name}`);
}
const example = runs[0];
const exampleForm = forms.find((f) => f.runs.includes(example));
const sumRow = (r, name, test, total) => `<div role="row" class="r calc" style="--r:${r}"><span role="rowheader" class="run">${name}</span>${example.checks.map((c, i) => `<span role="cell" class="q" style="--i:${i + 1}">${test(c) ? c.points : '<span aria-hidden="true">–</span><span class="off">none</span>'}</span>`).join('')}<span role="cell" class="sum"><b>${total}</b></span></div>`;
const reading = checkForm({ ...exampleForm, runs: [example] }, '').replace('class="form"', 'class="form reading"').replace(/<\/div>$/, `${sumRow(2, 'Points reached', (c) => c.passed, example.score)}${sumRow(3, 'Points needed', (c) => c.required, example.threshold)}</div>`);

const FORM_WORD = { quick: 'Quick', full: 'Full', backbone: 'Points' };
function checkTable(host) {
  const fs = forms.filter((f) => f.host === host);
  const ids = [...new Set(fs.flatMap((f) => f.checks.map((c) => c.id)))];
  // the longest list gives the order
  const long = [...fs].sort((a, b) => b.checks.length - a.checks.length)[0].checks.map((c) => c.id);
  ids.sort((a, b) => long.indexOf(a) - long.indexOf(b));
  const sha = fs[0].runs[0].sha;
  const scripts = ids.some((id) => byId[id].script);
  return `<table class="list" role="table"><caption>${HOSTS[host].title} <span>${fs.map((f) => (fs.length > 1 ? `${f.profile} list ${f.max} points` : `${f.max} points`)).join(', ')}</span></caption>
<thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Check</th><th role="columnheader" scope="col">What it asks</th>${scripts ? '<th role="columnheader" scope="col">Script</th>' : ''}${fs.map((f) => `<th role="columnheader" scope="col" class="num">${FORM_WORD[f.profile]}</th>`).join('')}</tr></thead>
<tbody role="rowgroup">${ids.map((id) => { const c = byId[id]; return `<tr role="row" id="${id}"><th role="rowheader" scope="row"><i class="pass${c.prompt ? ' prompt' : ''}" aria-hidden="true"></i>${c.label}</th><td role="cell" class="asks">${typed(c.text)}</td>${scripts ? `<td role="cell" class="src">${c.script ? `<a href="${REPO}/blob/${sha}/${c.script}">${c.script.split('/').pop()}</a>` : ''}</td>` : ''}${fs.map((f) => { const x = f.checks.find((k) => k.id === id); return `<td role="cell" class="num" data-l="${fs.length > 1 ? f.profile : 'points'}">${x ? x.points : '–'}</td>`; }).join('')}</tr>`; }).join('\n')}</tbody></table>`;
}
const run3 = [
  ['The quick list without prompts', './benchmark/quick_test.sh --variant vanilla'],
  ['The quick list with prompts', './benchmark/quick_test.sh --run-agent-smoke --variant enhanced'],
  ['The full list with prompts', './benchmark/run_full_comparison.sh --run-agent-smoke --variant enhanced'],
];
const both = (name, f) => `<tr><th scope="row">${name}</th>${manifest.repos.map((x) => `<td>${f(x)}</td>`).join('')}</tr>`;
const tested = (repo) => runs.find((r) => r.repo === repo).sha;

const method = page({
  path: 'methodology/',
  title: 'How the checks are run and scored | oh-my-copilot',
  description: 'The checks of oh-my-copilot and oh-my-cursor one by one, how points are added up, when a run passes, and why the two totals are not compared.',
  body: `<div class="wrap page-head">
<h1>How the checks are run and scored</h1>
<p class="lead">A script goes through a list of checks. A check that passes earns its points, and the sum is the score of the run.</p>
</div>

<section class="wrap" id="score" aria-labelledby="h-score">
<div class="over"><h2 id="h-score">One strip and its sum</h2>
<p>The first run, ${example.repo}’s ${example.profile} list. The checks that send a prompt to an agent were skipped, and a run of this kind does not need them.</p></div>
${reading}
<p class="after">A run passes when it reaches the points it needs and none of the checks it needs has failed. A run with prompts needs every check. All ${word(runs.length)} runs passed.</p>
</section>

<section class="wrap" id="list" aria-labelledby="h-list">
<div class="over"><h2 id="h-list">The ${Object.keys(byId).length} checks</h2>
<p>A magenta mark means that an agent has to answer a prompt; the blue ones look at files, set-up and hooks. The scripts are linked as they were on the day of the runs.</p></div>
${checkTable('copilot')}
${checkTable('cursor')}
</section>

<div class="wrap two">
<section id="compare" aria-labelledby="h-compare">
<h2 id="h-compare">Why the totals are not compared</h2>
<p>Each project is tested by its own scripts, with its own list and its own points. A 100 on one list and a 120 on the other therefore say only that each project passed its own checks.</p>
<p>The data file has three labels for this: ${list(manifest.comparisonPolicy.allowedComparabilityClasses.map((x) => (x === manifest.comparisonPolicy.currentPairingClass ? `<b>${x}</b>` : x)))}. All pairs on this site carry the middle one: they may be reported side by side, and nothing more. The checks test the plugins. How well a model writes code is not measured.</p>
</section>
<section id="data" aria-labelledby="h-data">
<h2 id="h-data">Where the numbers come from</h2>
<table class="facts"><thead><tr><td></td>${manifest.repos.map((x) => `<th scope="col">${x.repo}</th>`).join('')}</tr></thead><tbody>
${both('Commit that was tested', (x) => `<a href="${commit(x.repo, tested(x.repo))}">${tested(x.repo)}</a>`)}
${both('Commit with the records', (x) => (x.repo === 'oh-my-copilot' ? `<a href="${commit(x.repo, x.sourceSha)}">${x.sourceSha}</a>` : x.sourceSha))}
${both('Repository when they were collected', (x) => `${x.workspaceSha}`)}
${both('Records', (x) => x.recordCount)}
</tbody></table>
<p>Both keep their runs in <code>${manifest.repos[0].historyPath}</code>. A script, <code>${manifest.generator.script.split('/').pop().replace(/\.py$/, '')}</code> version ${manifest.generator.version}, collected them at ${clock(manifest.generatedAt)} UTC on ${day(manifest.generatedAt)}. Before this site is published, <a href="${file('scripts/validate-cross-host-benchmark-data.mjs')}">another one</a> checks that the <a href="${file('apps/cross-host-benchmark-site/generated/manifest.json')}">data files</a> are complete and agree with each other.</p>
</section>
</div>

<section class="wrap" id="run" aria-labelledby="h-run">
<div class="over"><h2 id="h-run">Running the checks yourself</h2>
<p>The commands work in a clone of oh-my-copilot. The runs with prompts need a Copilot CLI that is signed in. The lists have grown since April, so a run today has other totals; the <a href="${file('benchmark/README.md')}">benchmark guide</a> has the present ones.</p></div>
<div class="three">
${run3.map(([name, cmd]) => `<div><h3>${name}</h3><div class="slip one"><pre><code>${command(cmd)}</code></pre>${copy('the command')}</div></div>`).join('\n')}
</div>
</section>`,
});

// ------------------------------------------------------------------------------------------------ other addresses
// A missing page can lie at any depth, so its links are written from the root of the site.
const lost = page({
  path: '404.html',
  up: new URL(SITE).pathname,
  title: 'Page not found | oh-my-copilot',
  description: 'There is no page at this address of the oh-my-copilot site.',
  body: `<div class="wrap page-head">
<h1>There is no page here</h1>
<div class="lost"><span class="cmd">404</span><span class="nope">not found</span></div>
<p class="lead">The address may be mistyped. These exist:</p>
<ul class="ways"><li><a href="${new URL(SITE).pathname}">oh-my-copilot</a>: commands, agents, hooks, tools, how to install it</li><li><a href="${new URL(SITE).pathname}history/">History</a>: the ${word(runs.length)} runs of ${day(latest.time)}</li><li><a href="${new URL(SITE).pathname}methodology/">Method</a>: the checks one by one and how they are scored</li></ul>
</div>`,
});
// The addresses of the earlier site had no slash at the end: /history and /methodology.
const forward = (to, name) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} | oh-my-copilot</title>
<meta name="description" content="This page is now at ${SITE}${to}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}${to}">
<meta http-equiv="refresh" content="0; url=${to}">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<script>location.replace('${to}' + location.hash);</script>
</head>
<body><main><h1>${name}</h1><p>This page is now at <a href="${to}">${SITE}${to}</a></p></main></body>
</html>
`;

// ------------------------------------------------------------------------------------------------ write
// Files are only written, never removed: a workflow starts from an empty folder anyway.
const write = (path, text) => { const to = join(OUT, path); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); };
cpSync(join(HERE, 'static'), OUT, { recursive: true });
write('index.html', front);
write('history/index.html', history);
write('methodology/index.html', method);
write('404.html', lost);
write('history.html', forward('history/', 'History'));
write('methodology.html', forward('methodology/', 'Method'));
console.log(`ok: ${plugin.commands.length} commands, ${plugin.agents.length} agents, ${plugin.hooks.length} hooks, ${plugin.toolCount} tools, ${runs.length} runs -> ${OUT}`);
