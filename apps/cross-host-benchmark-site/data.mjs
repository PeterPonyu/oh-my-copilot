// What the pages show, read from two places: the plugin's own files (packages/copilot-cli-plugin) and the
// recorded benchmark runs (generated/). No dependencies.
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..', '..');
const PLUGIN = join(ROOT, 'packages', 'copilot-cli-plugin');
const read = (...path) => readFileSync(join(...path), 'utf8');
const json = (...path) => JSON.parse(read(...path));

function frontMatter(text) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
  const out = {};
  for (const line of block.split(/\r?\n/)) {
    const m = /^([\w-]+):\s*(.*)$/.exec(line);
    if (m) out[m[1]] = m[2].trim().replace(/^(["'])([\s\S]*)\1$/, '$2');
  }
  return out;
}

// Shorter wording for some descriptions. The key is the text in the file: when a file changes, its new text is shown.
const PLAIN = {
  // commands
  'Full autonomous pipeline — spec → plan → implement → QA → validate, end-to-end': 'The whole way by itself: spec, plan, code, tests, final check',
  'Socratic interview with mathematical ambiguity gating — refuses to proceed until clarity threshold is met': 'Asks questions about a vague idea until the answers are clear enough',
  'Run repository docs checks and emit explicit evidence before completion.': 'Runs the repository’s document checks and shows the evidence before it finishes',
  'Adversarial 5-member planning (cross-critique → distill → mandatory planner handoff)': 'Five members criticise each other’s plans, distil them and hand over to the planner',
  'Scan a repository for parity-risk and over-scope wording.': 'Looks for wording that promises parity with other tools or goes beyond the scope',
  'PRD-driven persistence loop — iterate story-by-story with reviewer verification until done': 'Works through a requirements list story by story, with a reviewer’s check, until done',
  'Consensus planning — Planner / Architect / Critic loop until APPROVE, emits plan to .omcp/plans/': 'Planner, architect and critic go round until the plan is approved',
  'Autonomous evolutionary code improvement engine with tournament selection': 'Improves code over several generations, with a tournament to select the best',
  'N coordinated agents in parallel via native team primitives — TeamCreate / TaskCreate / SendMessage': 'Several coordinated agents in parallel, with shared tasks and messages',
  'Evidence-driven tracing lane that orchestrates competing tracer hypotheses via Copilot CLI custom-agent delegation': 'Traces a cause: rival hypotheses are given to separate agents and weighed by evidence',
  'QA cycling workflow - test, verify, fix, repeat until goal met': 'Test, verify, fix, and again until the goal is met',
  'Parallel execution engine for high-throughput task completion': 'Works on many tasks in parallel',
  'Ultrawork loop with Oracle verification — parallel routing + mandatory verifier gate': 'The ultrawork loop, with a verifier’s check that cannot be skipped',
  'Clean AI-generated code slop with a regression-safe, deletion-first workflow and optional reviewer-only mode': 'Cleans up machine-written code: deletes first, guards against regressions, can also only review',
  'Process-first advisor routing — query Claude, Codex, or Gemini via `/omcp:ask` with artifact capture': 'Asks Claude, Codex or Gemini and keeps the answer as a file',
  'Stateful single-mission improvement loop with strict evaluator contract, markdown decision logs, and max-runtime stop behavior': 'Improvement loop for one mission, with a strict evaluator, a decision log and a maximum run time',
  'End an active orchestration mode (autopilot, ralph, ralplan, team, ultrawork, ultraqa, sciomc) and clean its state': 'Ends a mode that is still running, such as autopilot, ralph or team, and clears its state',
  'Tri-model orchestration — Claude + Codex + Gemini in parallel, then Claude synthesizes': 'Claude, Codex and Gemini in parallel; Claude then combines the answers',
  'CLI-team runtime for claude, codex, or gemini workers in tmux panes when you need process-based parallel execution': 'Claude, Codex or Gemini workers in tmux panes, each a process of its own',
  'Configure notification integrations (Telegram, Discord, Slack) via natural language': 'Sets up notifications by Telegram, Discord or Slack, in plain words',
  '2-stage pipeline: trace (causal investigation) -> deep-interview (requirements crystallization) with 3-point injection': 'Two stages: trace the cause, then an interview about the requirements',
  'Deep codebase initialization with hierarchical AGENTS.md documentation': 'Documents a codebase with an AGENTS.md at each level of its folders',
  'Invoke parallel document-specialist agents for external web searches and documentation lookup': 'Searches the web and outside documentation with several document specialists in parallel',
  'Configure the OMC HUD statusline (Claude Code only — has no effect in Copilot CLI)': 'Sets up a status line for Claude Code; it has no effect in Copilot CLI',
  'Persistence loop that keeps working a task until acceptance criteria pass and a reviewer signs off.': 'Keeps working on a task until the acceptance criteria pass and a reviewer agrees',
  'Extract a learned skill from the current conversation and persist it as a reusable artifact': 'Takes what was learned in this conversation and keeps it as a skill',
  'Configure popular MCP servers for enhanced agent capabilities': 'Sets up popular MCP servers for the agents',
  'Worktree-first dev environment manager for issues, PRs, and features with optional tmux sessions': 'A Git worktree for each issue, pull request or feature, with tmux sessions if wanted',
  'Generic release assistant — analyzes repo release rules, caches them in .omcp/RELEASE_RULE.md, then guides the release': 'Reads the release rules of a repository, keeps them in .omcp/RELEASE_RULE.md and guides the release',
  'Review reusable project knowledge and route it to project-memory, rules, notepad, wiki, shared memory, or durable docs': 'Sorts what is worth keeping into project memory, rules, notepad, wiki, shared memory or documents',
  'Orchestrate parallel scientist agents for comprehensive analysis with AUTO mode': 'Runs several scientist agents in parallel on one analysis, with an AUTO mode',
  'Use first for install/update routing — sends setup, doctor, or MCP requests to the correct omcp setup flow': 'Use it first: sends set-up, doctor or MCP requests to the right set-up step',
  'Manage local skills - list, add, remove, search, edit, setup wizard': 'Manages local skills: list, add, remove, search, edit, set-up wizard',
  'Turn a repeatable workflow from the current session into a reusable omcp skill draft': 'Turns a workflow from this session into the draft of a skill',
  'Structured visual QA verdict for screenshot-to-reference comparisons': 'Compares a screenshot with a reference picture and gives a structured verdict',
  'Persistent markdown knowledge base that compounds across sessions (add / read / list / query / lint / ingest / delete)': 'Notes in Markdown that grow from session to session: add, read, list, query, lint, ingest, delete',
  'Agentic memory system for writers - track characters, relationships, scenes, and themes': 'Memory for writers: characters, relationships, scenes and themes',
  'Atomic commits, safe rebases, and history management with project commit-style detection': 'Atomic commits, safe rebases and history work, in the commit style of the project',
  'Fix build, typecheck, or compile errors with minimal changes until the build is green': 'Fixes build, type and compile errors with minimal changes until the build is green',
  'Root-cause analysis with hypothesis tracking and smallest-fix output.': 'Finds the root cause, keeps track of the hypotheses and proposes the smallest fix',
  'Strategic planning workflow that scopes a task before any code is written.': 'Sets the scope of a task before any code is written',
  'Severity-rated code review pass for pending changes or a specified diff.': 'Reviews pending changes or a given diff and rates each finding by severity',
  'Verify that a change really works before you claim completion': 'Checks that a change really works before anyone says it is done',
  // agents
  'Pre-planning consultant for requirements analysis (READ-ONLY)': 'Analyses the requirements before planning (read-only)',
  'Strategic Architecture & Debugging Advisor (READ-ONLY)': 'Advises on architecture and debugging (read-only)',
  'Expert code review specialist with severity-rated feedback, logic defect detection, SOLID principle checks, style, performance, and quality strategy': 'Reviews code and rates findings by severity: logic, SOLID principles, style, performance, quality',
  'Simplifies and refines recently-modified code for clarity and maintainability while preserving functionality': 'Simplifies recently changed code for clarity and keeps what it does',
  'Work plan and code review expert — thorough, structured, multi-perspective': 'Reviews work plans and code from several points of view',
  'Root-cause analysis, regression isolation, stack trace analysis, build/compilation error resolution': 'Root causes, regressions, stack traces, build and compile errors',
  'UI/UX Designer-Developer for production-grade visual implementations': 'Designs and builds user interfaces',
  'External Documentation & Reference Specialist': 'Looks up outside documentation and references',
  'Focused task executor for implementation work': 'Writes the code for one task at a time',
  'Codebase search specialist for finding files and code patterns (READ-ONLY)': 'Finds files and code patterns in the codebase (read-only)',
  'Git expert for atomic commits, rebasing, and history management with style detection': 'Atomic commits, rebasing and history work, in the style of the project',
  'Strategic planning consultant with interview workflow': 'Asks what is wanted and makes the plan',
  'Interactive CLI testing specialist using tmux for session management': 'Tests command-line programs interactively, in tmux sessions',
  'Source-ground a Copilot capability claim and separate evidence from inference.': 'Finds the source for a claim about Copilot and separates evidence from inference',
  'Data analysis and research execution specialist': 'Analyses data and carries out research',
  'Security vulnerability detection specialist (OWASP Top 10, secrets, unsafe patterns)': 'Looks for security holes: OWASP Top 10, secrets, unsafe patterns',
  'Top-tier orchestrator agent that classifies intent, delegates aggressively to specialists, parallelizes independent work, and treats verifier evidence as non-negotiable': 'Works out what is wanted, delegates to the other agents, runs independent work in parallel and insists on the verifier’s evidence',
  'Test strategy, integration/e2e coverage, flaky test hardening, TDD workflows': 'Test strategy, integration and end-to-end tests, flaky tests, test-first work',
  'Evidence-driven causal tracing with competing hypotheses, evidence for/against, uncertainty tracking, and next-probe recommendations': 'Traces causes: rival hypotheses, evidence for and against, what to probe next',
  'Verification strategy, evidence-based completion checks, test adequacy': 'Checks by evidence whether the work is complete and tested well enough',
  'Technical documentation writer for README, API docs, and comments': 'Writes README files, API documents and comments',
};
const line = (text) => {
  const own = text.replace(/^\[OMCP\]\s*/, '');
  return PLAIN[own] ?? own.replace(/\.$/, '');
};

// ---------------------------------------------------------------------------------------------- the plugin

// The order in which agents come into a job: planning, writing, finding out, checking.
const ROLES = [
  ['Plan', ['analyst', 'planner', 'architect', 'critic']],
  ['Write and repair', ['executor', 'debugger', 'designer', 'writer', 'code-simplifier', 'git-master']],
  ['Find out', ['explore', 'research', 'document-specialist', 'scientist', 'tracer']],
  ['Check', ['verifier', 'reviewer', 'code-reviewer', 'security-reviewer', 'test-engineer', 'qa-tester']],
  ['Lead', ['sisyphus']],
];
const AGENT_ORDER = ROLES.flatMap(([, names]) => names);
// Commands by purpose. A command that is missing here is shown under the last heading, so none can be forgotten.
const WITH_AGENTS = [
  ['Plan', ['deep-interview', 'ralplan', 'plan', 'hyperplan']],
  ['Build', ['autopilot', 'ralph', 'team', 'ultrawork', 'ulw-loop', 'self-improve']],
  ['Find a fault', ['debug', 'trace', 'build-fix']],
  ['Check', ['verify', 'review', 'ultraqa', 'docs-ship', 'parity-guard']],
  ['Commit', ['git-master']],
];
const WITHOUT_AGENTS = [
  ['Notes and skills', ['wiki', 'remember', 'learner', 'skill', 'skillify', 'writer-memory']],
  ['Loops and research', ['iterate-loop', 'deep-dive', 'external-context', 'sciomc', 'autoresearch']],
  ['Stop', ['cancel']],
  ['Other assistants', ['ask', 'ccg', 'cli-teams']],
  ['Tidy up and release', ['ai-slop-cleaner', 'visual-verdict', 'project-session-manager', 'release']],
  ['Set up', ['setup', 'mcp-setup', 'configure-notifications', 'deepinit', 'hud']],
];
function group(things, plan) {
  const left = new Map(things.map((c) => [c.name, c]));
  const out = plan.map(([title, names]) => [title, names.map((n) => { const c = left.get(n); left.delete(n); return c; }).filter(Boolean)]);
  if (left.size) out.push(['More', [...left.values()]]);
  return out.filter(([, list]) => list.length);
}

const HOOKS = {
  sessionStart: 'Starts the event log and notes which modes of an earlier session are still active.',
  preToolUse: 'Compares each tool call with a list of patterns and refuses a match, for example an AWS key, a private SSH key or rm -rf /. It is a trip-wire, and the script itself says it is no security boundary.',
  postToolUse: 'Adds the tool call to the log, keeps a trace of a failed one, and records the project rules that apply to the file just touched.',
  sessionEnd: 'Closes the log and removes notepad entries older than seven days, except those marked as priority.',
};
const TOOLS = [
  ['state', 'JSON values and running modes in .omcp/state/'],
  ['notepad', 'short notes for the work at hand, .omcp/notepad.md'],
  ['project_memory', 'lasting facts and instructions, .omcp/project-memory.json'],
  ['wiki', 'Markdown pages that can be searched, .omcp/wiki/'],
  ['shared_memory', 'messages between agents, .omcp/shared-memory/'],
  ['trace', 'what happened in a session, step by step'],
  ['rules', 'project rules that apply to a file'],
  ['pipeline', 'how far a job has come, from spec to plan to code'],
  ['plan', 'the plans in .omcp/plans/'],
];

export function readPlugin() {
  const manifest = json(PLUGIN, 'plugin.json');
  const files = (dir, end) => readdirSync(join(PLUGIN, dir)).filter((f) => f.endsWith(end)).sort();
  const skills = readdirSync(join(PLUGIN, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const skillHead = Object.fromEntries(skills.map((s) => [s, frontMatter(read(PLUGIN, 'skills', s, 'SKILL.md'))]));

  const agents = files('agents', '.agent.md').map((f) => {
    const name = basename(f, '.agent.md');
    return { name, text: line(frontMatter(read(PLUGIN, 'agents', f)).description) };
  });
  const rank = (name) => { const i = AGENT_ORDER.indexOf(name); return i < 0 ? 99 : i; };
  agents.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));

  const commands = files('commands', '.md').map((f) => {
    const name = basename(f, '.md');
    const head = frontMatter(read(PLUGIN, 'commands', f));
    const calls = (skillHead[name]?.['orchestrates-agents'] ?? '').split(',').map((a) => a.trim()).filter(Boolean);
    for (const a of calls) if (!agents.some((x) => x.name === a)) throw new Error(`${name} names an unknown agent: ${a}`);
    // The hint can hold several forms or examples, separated by "   |   " and "   e.g. ".
    const forms = (head['argument-hint'] ?? '').split(/\s{3,}(?:\|\s{3,}|e\.g\.\s+)/).map((f) => f.trim()).filter(Boolean);
    return { name, text: line(head.description), forms: forms.length ? forms.map((f) => `/omcp:${name} ${f}`) : [`/omcp:${name}`], calls, skill: name in skillHead };
  });
  for (const a of agents) a.by = commands.filter((c) => c.calls.includes(a.name)).map((c) => c.name);

  const hooks = Object.entries(json(PLUGIN, 'hooks.json').hooks).map(([event, list]) => {
    const script = /rel='([^']+)'/.exec(list[0].bash)?.[1];
    if (!HOOKS[event] || !script) throw new Error(`no text for the hook ${event}`);
    return { event, script, text: HOOKS[event] };
  });

  const names = [...read(PLUGIN, 'mcp-server', 'server.mjs').matchAll(/^\s+name: "([a-z_]+)",$/gm)].map((m) => m[1]);
  const left = new Set(names);
  const tools = TOOLS.map(([family, text]) => {
    const list = names.filter((n) => n.startsWith(`${family}_`) && left.has(n));
    for (const n of list) left.delete(n);
    return { family, text, list };
  });
  if (left.size) throw new Error(`tools without a family: ${[...left].join(', ')}`);

  return {
    version: manifest.version, licence: manifest.license, agents, commands, hooks, tools,
    toolCount: names.length, skillCount: skills.length,
    onlySkills: skills.filter((s) => !commands.some((c) => c.name === s)),
    roles: group(agents, ROLES),
    withAgents: group(commands.filter((c) => c.calls.length), WITH_AGENTS),
    withoutAgents: group(commands.filter((c) => !c.calls.length), WITHOUT_AGENTS),
  };
}

// ------------------------------------------------------------------------------------------ the recorded runs

// Names and sentences for the checks. Points, results and times come from generated/ only.
export const CHECKS = {
  docs_validation: { label: 'Documents', text: 'The required documents exist and the links between them work.', script: 'scripts/validate-doc-links.sh' },
  power_validation: { label: 'Plugin files', text: 'The plugin and the example workspaces have all their files, and the settings can be read.', script: 'scripts/validate-power-surfaces.sh' },
  root_validation: { label: 'Repository files', text: 'The repository’s own agents, prompts, skills and hooks are registered.', script: 'scripts/validate-root-copilot-surfaces.sh' },
  smoke_cli: { label: 'Copilot starts', text: 'Copilot CLI starts, offers agents and plugins, and has this plugin installed.', script: 'scripts/smoke-copilot-cli.sh' },
  bootstrap: { label: 'Set-up script', text: 'The set-up script installs the plugin and finishes without an error.', script: 'scripts/bootstrap-copilot-power.sh' },
  install_state: { label: 'Installed copy', text: 'Copilot CLI’s settings name the plugin, and the installed copy comes from this repository.', script: 'scripts/check-install-state.sh' },
  standalone_hook_proof: { label: 'Hooks log', text: 'In a separate copy of the example workspace, the hooks write their log.', script: 'scripts/prove-vscode-hook-standalone.sh' },
  ROOT_AGENT_OK: { label: 'Repository agent answers', prompt: true, text: 'The repository’s own reviewer agent gets a prompt and returns ROOT_AGENT_OK.', script: 'scripts/smoke-copilot-cli.sh' },
  PLUGIN_AGENT_OK: { label: 'Plugin agent answers', prompt: true, text: 'The plugin’s reviewer agent gets a prompt and returns PLUGIN_AGENT_OK.', script: 'scripts/smoke-copilot-cli.sh' },
  default_auth: { label: 'Signed in', text: 'Cursor’s command-line agent is signed in.' },
  CURSOR_MODEL_AUTO_OK: { label: 'Model auto', text: 'Cursor’s command-line agent offers the model setting auto.' },
  surface_visibility: { label: 'Files in place', text: 'The files visible in the repository are the ones that should be there.' },
  state_contract: { label: 'Settings kept outside', text: 'Sign-in and model settings stay in the user’s own folder, outside the repository.' },
  backbone_verify: { label: 'Basic files and wording', text: 'The basic files are complete, and a scan of the wording finds no claim that goes too far.' },
  CURSOR_AGENT_OK: { label: 'Cursor agent answers', prompt: true, text: 'Cursor’s command-line agent gets a prompt and returns CURSOR_AGENT_OK.' },
};
const RUN_NAMES = {
  'quick/vanilla': 'Quick, without prompts', 'quick/enhanced': 'Quick, with prompts', 'full/enhanced': 'Full, with prompts',
  'backbone/baseline': 'Without a prompt', 'backbone/enhanced': 'With a prompt',
};

export function readRuns() {
  const manifest = json(HERE, 'generated', 'manifest.json');
  const runs = ['copilot', 'cursor'].flatMap((host) => json(HERE, 'generated', `${host}-snapshots.json`).map((r) => ({
    host, repo: r.repo, sha: r.sha, time: r.timestamp, profile: r.profile, variant: r.variant,
    name: RUN_NAMES[`${r.profile}/${r.variant}`] ?? `${r.profile}/${r.variant}`,
    score: r.score, max: r.maxScore, threshold: r.thresholdScore, passed: r.passed, folder: r.sourcePath,
    // The evidence texts stay in the data file: they are raw terminal output and can hold account names.
    checks: r.dimensions.map((d) => {
      const known = CHECKS[d.name] ?? { label: d.name, text: d.description };
      return { id: d.name, points: d.weight, required: d.required, passed: d.passed, skipped: !d.passed && !d.required, said: d.description, ...known };
    }),
  }))).sort((a, b) => a.time.localeCompare(b.time));
  for (const r of runs) {
    const sum = r.checks.filter((c) => c.passed).reduce((n, c) => n + c.points, 0);
    const all = r.checks.reduce((n, c) => n + c.points, 0);
    if (sum !== r.score || all !== r.max) throw new Error(`points of ${r.repo} ${r.profile}/${r.variant} do not add up`);
  }
  // Runs with the same list of checks and the same points belong on one form.
  const forms = [];
  for (const r of runs) {
    const key = `${r.host} ${r.profile}`;
    let f = forms.find((x) => x.key === key);
    if (!f) forms.push(f = { key, host: r.host, repo: r.repo, profile: r.profile, max: r.max, checks: r.checks, runs: [] });
    if (f.checks.map((c) => c.id + c.points).join() !== r.checks.map((c) => c.id + c.points).join()) throw new Error(`${key}: the runs have different lists`);
    f.runs.push(r);
  }
  const order = ['copilot quick', 'copilot full', 'cursor backbone'];
  forms.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  return { manifest, runs, forms };
}
