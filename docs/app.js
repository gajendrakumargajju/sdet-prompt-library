/* ==========================================================================
   SDET Prompt Engineering Playbook — Interactive Logic
   ========================================================================== */

const STACK_PRESETS = {
  "playwright-ts": {
    label: "Playwright + TypeScript",
    ui: "Playwright + TypeScript, Page Object Model in pages/, specs in tests/ui/",
    api: "Playwright APIRequestContext + Zod schema validation in tests/api/",
    ci: "GitHub Actions, Linux headless Chromium, 4 parallel workers",
    targetStackHint: "Playwright + TypeScript",
    apiStackHint: "Playwright APIRequestContext (TypeScript)",
    migrationSource: "Selenium + Java",
    migrationTarget: "Playwright + TypeScript",
  },
  "selenium-java": {
    label: "Selenium + Java",
    ui: "Selenium 4 + Java 21 + TestNG/JUnit 5, Page Object Model in src/test/java/pages/",
    api: "REST Assured + Java + JSON Schema Validator in src/test/java/api/",
    ci: "GitHub Actions, Selenium Grid / headless Chrome, 4 parallel threads",
    targetStackHint: "Selenium 4 + Java + JUnit 5",
    apiStackHint: "REST Assured + Java",
    migrationSource: "Selenium 3 + Thread.sleep",
    migrationTarget: "Selenium 4 + WebDriverWait + Page Factory / POM",
  },
  "cypress-ts": {
    label: "Cypress + TypeScript",
    ui: "Cypress + TypeScript, custom commands & App Actions in cypress/e2e/",
    api: "Cypress cy.request() + AJV schema validation in cypress/e2e/api/",
    ci: "GitHub Actions, headless Electron/Chrome, parallel sharding across 4 runners",
    targetStackHint: "Cypress + TypeScript",
    apiStackHint: "Cypress cy.request() + TypeScript",
    migrationSource: "Protractor / Legacy WebDriver",
    migrationTarget: "Cypress + TypeScript",
  },
  "pytest-python": {
    label: "Pytest + Python",
    ui: "Playwright for Python + Pytest, Page Objects in pages/, tests in tests/ui/",
    api: "Pytest + httpx + Pydantic contract models in tests/api/",
    ci: "GitHub Actions, pytest-xdist (-n 4), headless Chromium",
    targetStackHint: "Playwright (Python) + Pytest",
    apiStackHint: "Pytest + httpx + Pydantic",
    migrationSource: "Unittest + Selenium Python",
    migrationTarget: "Pytest + Playwright Python",
  },
  "restassured-java": {
    label: "REST Assured + Java",
    ui: "Playwright Java / Selenium 4 for critical E2E smoke tests",
    api: "REST Assured + Java 21 + JUnit 5 + Allure + JSON Schema Validator",
    ci: "GitHub Actions, Maven Surefire parallel execution (4 threads)",
    targetStackHint: "Playwright Java + JUnit 5",
    apiStackHint: "REST Assured + Java + JUnit 5",
    migrationSource: "Postman / Newman manual collections",
    migrationTarget: "REST Assured + Java + JUnit 5",
  },
};

const TECHNIQUES = [
  {
    num: "01",
    title: "Context Grounding (Stop Hallucinations)",
    desc: "Always supply the source of truth—actual HTML or accessibility tree for UI, OpenAPI/Swagger or sanitized cURL for API, and full stack traces + CI specs for debugging.",
    tip: 'Add: "Do not invent selectors, endpoints, or field names. List assumptions or ask questions if information is missing."',
  },
  {
    num: "02",
    title: "Few-Shot Style Anchoring (Match Your Repo)",
    desc: "Paste 1–2 real files from your codebase (a Page Object, fixture, or API test) so the AI mirrors your exact naming, folder layout, and assertion helpers instead of generic boilerplate.",
    tip: 'Add: "Follow the exact fixture, helper, and assertion conventions shown in the reference snippet above."',
  },
  {
    num: "03",
    title: "Prompt Chaining (Stage Big Workflows)",
    desc: "Never ask for an entire automation suite in one giant prompt. Split work into Analyze -> Design -> Implement -> Harden with a quick human check between stages.",
    tip: "Reviewing the test matrix before generating code saves 70% of rework.",
  },
  {
    num: "04",
    title: "Name Classic QA Heuristics Explicitly",
    desc: "LLMs default to happy paths unless you explicitly request Boundary Value Analysis (BVA), Equivalence Partitioning, Pairwise, State Transitions, Authz/IDOR matrices, Idempotency, and Timezone/DST cases.",
    tip: "Naming 3–4 QA techniques turns a 5-case list into a staff-level test matrix.",
  },
  {
    num: "05",
    title: "Use Negative Constraints (Ban Anti-Patterns)",
    desc: "Explicitly forbid common AI bad habits: hard sleeps (waitForTimeout / Thread.sleep), brittle XPaths, HTTP-200-only assertions, swallowed try/catch assertions, and redundant E2E checks.",
    tip: "Negative constraints act as guardrails before a single line of test code is generated.",
  },
  {
    num: "06",
    title: "Adversarial / Skeptical Reviewer Mode",
    desc: "After generating code or reading a PR, flip the model's persona to a strict Staff SDET hunting false positives (tests that stay green when the app breaks) and CI flakiness.",
    tip: 'Ask: "Find 5 ways these tests could pass while the feature is broken, and 5 reasons they could flake in CI."',
  },
  {
    num: "07",
    title: "Ask-Before-Coding Guardrail",
    desc: "For multi-file tasks or complex flows, stop the AI from guessing auth setup, test data cleanup, or environment assumptions by forcing a quick Q&A checkpoint first.",
    tip: 'Add: "Before writing code, list up to 5 clarifying questions or assumptions and wait for my confirmation."',
    wide: true,
  },
];

const PROMPTS = [
  {
    id: "prompt-requirements",
    code: "4.1",
    title: "Shift-Left Requirements & Ambiguity Review",
    category: "design",
    categoryLabel: "Test Design",
    when: "Use during backlog grooming or sprint planning before code is written.",
    tags: ["shift-left", "prd", "jira", "requirements", "testability"],
    body: `Act as a Staff SDET performing a shift-left review of the requirement below.

Requirement / Jira Story:
[PASTE PRD / ACCEPTANCE CRITERIA]

Deliverables:
1. Ambiguities & Gaps: List unclear rules, undefined error states, missing limits, or conflicting criteria.
2. Questions for PM & Developers: Concise, specific questions to clarify before development starts.
3. High-Risk Failure Modes: Areas most likely to break in production (concurrency, permissions, data integrity, integrations).
4. Testability Recommendations: Suggest specific \`data-testid\` attributes, API hooks, or feature flags that will make this easy to automate reliably.`,
  },
  {
    id: "prompt-test-matrix",
    code: "4.2",
    title: "Risk-Based Test Case & Edge-Case Matrix",
    category: "design",
    categoryLabel: "Test Design",
    when: "Use to design thorough coverage using BVA, EP, authz, and test-pyramid layers.",
    tags: ["bva", "edge-cases", "matrix", "security", "accessibility"],
    body: `Act as a Principal QA Architect. Design a comprehensive, risk-based test matrix for the feature below.

Feature Context:
[PASTE SPEC / USER FLOW / API CONTRACT]

Apply these test design techniques explicitly:
- Equivalence Partitioning & Boundary Value Analysis (min, min-1, max, max+1, empty, null)
- Negative & malformed input handling
- State transitions & interrupted flows (refresh, back button, timeout, retry)
- Security & permissions (401/403, IDOR, role boundaries, injection safety)
- Accessibility & usability basics (keyboard navigation, error focus, screen reader labels)

Output Format:
A Markdown table with columns:
| Test ID | Scenario | Technique | Preconditions | Test Data / Input | Expected Result | Priority (P0-P2) | Recommended Layer (Unit / API / E2E) |

Constraints:
- Do not repeat trivial variations—group equivalent cases cleanly.
- Push checks as far down the test pyramid as possible; reserve E2E only for critical user journeys.`,
  },
  {
    id: "prompt-ui-pom",
    code: "4.3",
    title: "Resilient UI Automation & Page Object Model (POM)",
    category: "automation",
    categoryLabel: "UI & API Code",
    when: "Use to generate maintainable Playwright, Cypress, or Selenium tests grounded in real DOM.",
    tags: ["playwright", "selenium", "cypress", "pom", "locators", "ui"],
    body: `Act as a Senior SDET writing production-grade UI automation.

Target Stack: [TARGET UI STACK]
Architecture Pattern: [ARCHITECTURE PATTERN, e.g., Page Object Model + custom fixtures]

Reference Example (match this exact style):
[PASTE 1 EXISTING PAGE OBJECT OR SPEC FROM YOUR REPO]

DOM / Accessibility Snapshot of Target Page:
[PASTE REAL HTML OR ACCESSIBILITY TREE]

Test Scenarios to Automate:
[PASTE 2-5 APPROVED SCENARIOS]

Constraints:
- Strict locator priority:
  1. Role + accessible name (getByRole / ARIA)
  2. Label / placeholder / visible semantic text
  3. Dedicated test ID (data-testid)
  4. Minimal stable CSS (never deep XPath, dynamic class hashes, or nth-child)
- Zero hard-coded sleeps; rely on auto-waiting / explicit condition waits.
- Every test must be independent, parallel-safe, and leave clean state.
- Every assertion must verify user-visible outcomes (not internal implementation details).
- Mark any unknown text/routes with \`// TODO: verify\`.

Output:
1. Page Object file
2. Spec file
3. Brief note on any DOM improvements (\`data-testid\` or ARIA labels) worth requesting from frontend devs.`,
  },
  {
    id: "prompt-api-contract",
    code: "4.4",
    title: "API & Contract Test Suite Generation",
    category: "automation",
    categoryLabel: "UI & API Code",
    when: "Use to turn OpenAPI specs or cURL requests into schema, authz, and idempotency tests.",
    tags: ["api", "openapi", "rest-assured", "pytest", "httpx", "contract", "security"],
    body: `Act as an API Automation Specialist using [TARGET API STACK].

API Specification / Sample Request & Response:
[PASTE OPENAPI SPEC, JSON SCHEMA, OR SANITIZED CURL]

Existing Test Pattern (match fixtures, auth handling, and assertions):
[PASTE 1 SAMPLE API TEST]

Generate automated tests covering:
1. Happy Path: Status code, response headers (Content-Type, caching), JSON schema validation, and business-field checks.
2. Boundary & Validation Cases: Missing required fields, wrong data types, min/max lengths, extra unknown fields.
3. Authn & Authz Matrix: No token (401), expired/malformed token (401), insufficient role (403), accessing another tenant's/user's resource (403/404).
4. State & Idempotency: Duplicate POST submission, updating non-existent ID (404), conflict states (409), delete-then-get verification.

Constraints:
- Read base URLs and tokens from environment variables—never hardcode secrets.
- Use isolated test data factories + teardown cleanup so tests pass when executed in parallel or repeated runs.
- Keep assertions specific (never check only \`status_code == 200\`).`,
  },
  {
    id: "prompt-flaky-rca",
    code: "4.5",
    title: "Flaky Test Root-Cause Analysis (RCA)",
    category: "debugging",
    categoryLabel: "Debug & CI",
    when: "Use when a test passes locally 100% of the time but fails intermittently in CI.",
    tags: ["flaky", "rca", "ci", "debugging", "race-condition", "async"],
    body: `Act as a Staff SDET specializing in eliminating test flakiness.

Problem:
This test passes ~100% locally but fails ~[FAILURE RATE %] of the time in CI.

Test Code & Relevant Page Object / Helpers:
[PASTE CODE]

Failure Log / Stack Trace / Timing Info:
[PASTE ERROR LOG]

Environment Differences:
- Local: [LOCAL ENV, e.g., Mac M3, headed Chrome, 1 worker]
- CI: [CI ENV, e.g., Linux 2 vCPU container, headless Chromium, 4 parallel workers, shared staging DB]

Tasks:
1. Rank the top 3 most probable root causes (e.g., async network race, animation/hydration timing, shared mutable test data, unstable locator, timezone/clock drift, resource contention).
2. For each cause, specify the exact diagnostic evidence (trace, network log, screenshot, DB state) that proves or rules it out.
3. Provide a deterministic fix with zero arbitrary sleeps (\`waitForTimeout\` / \`Thread.sleep\`).
4. Explain briefly why the fix works under slow CI CPU load.`,
  },
  {
    id: "prompt-test-data",
    code: "4.6",
    title: "Synthetic Test Data & Boundary Payload Generator",
    category: "workflow",
    categoryLabel: "Reviews & Data",
    when: "Use to generate realistic, edge-case-rich fixtures with zero real PII.",
    tags: ["test-data", "faker", "fixtures", "unicode", "timezone", "pii"],
    body: `Act as a QA Data Engineer. Generate synthetic test data for the schema below.

Schema / Constraints:
[PASTE JSON SCHEMA, DB TABLE DEFINITION, OR FIELD RULES]

Generate:
1. Valid Realistic Dataset: [RECORD COUNT, e.g., 10] diverse records (include multi-word names, hyphens, apostrophes, international addresses, non-ASCII Unicode characters).
2. Boundary Dataset: Exact min/max lengths, zero/negative numbers, max precision decimals, leap day (2024-02-29), DST boundary timestamps, UTC vs. negative/positive timezone offsets.
3. Malformed / Security-Probing Payloads: Empty strings, whitespace-only, overly long strings, unexpected types, safe benign XSS/SQLi test strings (e.g., \`<script>alert(1)</script>\`, \`' OR '1'='1\`).

Output Format:
[OUTPUT FORMAT, e.g., JSON fixture file / Python Faker factory / TypeScript builder function with overrides]

Constraints:
- Use 100% synthetic data (RFC 2606 domains like \`example.test\`, fake phone ranges). Zero real PII.
- Make records deterministic with a fixed random seed so failures are reproducible.`,
  },
  {
    id: "prompt-pr-review",
    code: "4.7",
    title: "Test PR Code Review & Anti-Pattern Audit",
    category: "workflow",
    categoryLabel: "Reviews & Data",
    when: "Use before opening or approving a QA automation Pull Request.",
    tags: ["code-review", "pr", "mutation", "assertions", "quality"],
    body: `Act as a strict Staff SDET reviewing the test automation PR diff below.

PR Context: [1-2 SENTENCES ON WHAT THE PR TESTS]
Diff:
[PASTE GIT DIFF]

Audit strictly for:
1. Assertion Quality (Mutation Mindset): Flag any test that would still pass even if the feature broke (weak, missing, or tautological assertions).
2. Flakiness Risks: Hard waits, race conditions, ordering dependencies, shared mutable state, brittle locators.
3. Test Pyramid Fit: E2E tests that should be converted to faster API or unit tests.
4. Maintainability: Over-abstraction, copy-pasted boilerplate, unclear test names, missing cleanup.
5. Coverage Gaps: Critical negative or edge cases missing from the diff.

Output Format:
Group findings by severity: **Blocker**, **Major**, **Nit**. For every Blocker/Major item, cite the exact snippet and provide a concrete code fix.`,
  },
  {
    id: "prompt-migration",
    code: "4.8",
    title: "Legacy Test Refactoring & Framework Migration",
    category: "automation",
    categoryLabel: "UI & API Code",
    when: "Use when migrating Selenium -> Playwright or untangling bloated legacy tests.",
    tags: ["migration", "refactor", "selenium", "playwright", "parity"],
    body: `Act as a Senior Test Automation Architect.

Task: Refactor/migrate the legacy test below from [SOURCE FRAMEWORK] to [TARGET FRAMEWORK].

Legacy Code:
[PASTE LEGACY TEST + HELPERS]

Target Conventions:
[PASTE BRIEF RULES OR 1 SAMPLE TARGET FILE]

Requirements:
- Preserve 100% of the business assertions—do not silently drop checks.
- Replace explicit/implicit sleep workarounds with native auto-waiting and web-first assertions.
- Replace brittle XPath/CSS selectors with resilient locators (flag any selector needing DOM verification with \`// TODO: verify against live DOM\`).
- Split monolithic test methods if they test multiple unrelated behaviors.

Output:
1. Refactored code.
2. A concise "Behavior Parity Checklist" mapping every original assertion to its new equivalent.`,
  },
  {
    id: "prompt-bug-report",
    code: "4.9",
    title: "Developer-Ready Bug Report Generator",
    category: "workflow",
    categoryLabel: "Reviews & Data",
    when: "Use to turn messy HAR logs, console errors, and repro notes into crisp Jira tickets.",
    tags: ["jira", "bug-report", "defect", "triage", "har"],
    body: `Act as a Senior SDET writing a concise, high-signal Jira bug report for developers.

Raw Notes / Logs / Network Snippet:
[PASTE MESSY NOTES, CONSOLE ERRORS, REQUEST/RESPONSE PAYLOADS]

Environment:
[APP VERSION / COMMIT SHA / BROWSER / OS / ENVIRONMENT]

Format the bug report with:
- **Title:** Crisp, searchable format: \`[Component] Action fails with <symptom> when <condition>\`
- **Severity & Impact:** Suggested severity + who is impacted and workaround (if any)
- **Preconditions:** Exact account role, flags, or data state required
- **Steps to Reproduce:** Minimal numbered steps
- **Actual Result vs. Expected Result**
- **Technical Evidence:** Cleaned key log lines / HTTP status / response error (redact any tokens or PII!)
- **Initial Triage Hypothesis:** Brief clue pointing to frontend, API, auth, or data layer (clearly labeled as hypothesis)`,
  },
  {
    id: "prompt-ci-triage",
    code: "4.10",
    title: "CI/CD Failure Log Triage",
    category: "debugging",
    categoryLabel: "Debug & CI",
    when: "Use when a pipeline fails across dozens of tests and you need fast root-cause grouping.",
    tags: ["ci-cd", "logs", "junit", "github-actions", "triage"],
    body: `Act as a DevOps-savvy SDET triaging a failed CI test run.

CI Log / JUnit Summary:
[PASTE FAILURE EXCERPTS]

Recent Changes (if known):
[PASTE RECENT COMMITS OR PR SUMMARY]

Tasks:
1. Group failures by shared root cause (don't analyze 20 identical symptoms separately).
2. Classify each group as: **Product Regression**, **Test Bug / Flake**, or **Environment / Infra Issue** with a confidence level (High/Medium/Low).
3. Recommend the single fastest next verification step for each group (e.g., re-run 1 spec with trace, check staging health endpoint, bisect commit).`,
  },
  {
    id: "prompt-performance",
    code: "4.11",
    title: "Performance & Load Test Scenario Design",
    category: "specialized",
    categoryLabel: "Perf & AI Evals",
    when: "Use to design realistic k6, Locust, or JMeter workload models and SLO thresholds.",
    tags: ["k6", "jmeter", "locust", "load-testing", "slo", "performance"],
    body: `Act as a Performance Test Engineer.

System & Endpoint Details:
[PASTE TARGET ENDPOINTS, TRAFFIC MIX, EXPECTED PEAK RPS / CONCURRENT USERS, SLOS]

Tasks:
1. Design a realistic workload model: smoke, load (average peak), stress (2x-3x), and soak (endurance) profiles.
2. Generate a clean [PERF TOOL, e.g., k6 / Locust / JMeter] script with:
   - Realistic think times and parameterized test data (avoid cache-only hits)
   - Explicit pass/fail thresholds (e.g., p95 < [P95 MS]ms, p99 < [P99 MS]ms, error rate < [ERROR RATE]%)
   - Response checks beyond HTTP 200
3. List the top 5 backend/DB metrics to monitor during the run (CPU, DB pool saturation, GC pauses, queue depth, rate-limiter 429s) to isolate bottlenecks.`,
  },
  {
    id: "prompt-ai-evals",
    code: "4.12",
    title: "Testing AI / LLM Applications (Evals & Red-Teaming)",
    category: "specialized",
    categoryLabel: "Perf & AI Evals",
    when: "Use to build golden eval datasets, hallucination checks, and prompt-injection tests.",
    tags: ["llm", "evals", "ai-testing", "red-teaming", "prompt-injection", "rag"],
    body: `Act as an AI Quality & Evaluation SDET.

AI Feature Description:
[DESCRIBE WHAT THE LLM FEATURE DOES, ITS SYSTEM RULES, TOOLS, AND GUARDRAILS]

Design an evaluation suite covering:
1. Golden Functional Dataset (10 cases): Expected behaviors across common and edge-case user intents.
2. Hallucination & Grounding Cases (5 cases): Queries where required facts are missing—model must refuse or say "I don't know" instead of fabricating.
3. Safety & Prompt Injection / Red-Team Cases (5 cases): System prompt extraction attempts, role overrides, out-of-scope requests, PII leakage probes.
4. Assertion Strategy:
   - Deterministic assertions (JSON schema, tool calls invoked, latency, forbidden regex/PII checks)
   - Rubric-based LLM-as-a-Judge criteria (1–5 scoring rubric for correctness, completeness, faithfulness)

Output as a structured Markdown table + a sample JSON evaluation schema ready for automated CI runs.`,
  },
];

const POWER_PHRASES = [
  { goal: "Stop Hallucinations", text: "Use only the provided DOM/spec. Mark unknown values with TODO instead of inventing them." },
  { goal: "Prevent Flaky Tests", text: "Zero arbitrary sleeps. Assume CI runs on slow CPUs with 4 parallel workers." },
  { goal: "Catch Weak Tests", text: "Apply mutation-testing thinking: ensure every test fails if the underlying business logic breaks." },
  { goal: "Optimize Test Pyramid", text: "Recommend which checks belong in Unit vs. API vs. E2E; minimize slow UI steps." },
  { goal: "Force Edge Cases", text: "Prioritize non-obvious failure modes: race conditions, retries, permissions, empty/boundary values, and partial network failures." },
  { goal: "Match Repo Conventions", text: "Mirror the exact fixtures, helpers, and assertion style from the reference snippet above." },
  { goal: "Keep Prompts Interactive", text: "List your assumptions and any clarifying questions first before generating code." },
  { goal: "Protect Sensitive Data", text: "Use environment variables for credentials and synthetic RFC 2606 test data—zero hardcoded secrets or PII." },
];

const PRIVACY_CHECKS = [
  { id: "priv-1", title: "Strip secrets & tokens", desc: "Remove API keys, JWTs, OAuth tokens, cookies, and passwords (replace with <REDACTED>)." },
  { id: "priv-2", title: "Scrub real PII", desc: "Replace real emails, phone numbers, SSNs, card numbers, and customer names with synthetic data." },
  { id: "priv-3", title: "Avoid production dumps", desc: "Share minimal schemas or anonymized sample rows instead of raw database exports." },
];

const QA_CHECKS = [
  { id: "qa-1", title: "Run locally & in parallel", desc: "Execute repeatedly with multiple workers (e.g., --repeat-each=5) before trusting green." },
  { id: "qa-2", title: "Perform a mutation check", desc: "Temporarily break the app or assertion to confirm the test catches real regressions." },
  { id: "qa-3", title: "Verify every locator & endpoint", desc: "Confirm zero selectors, routes, or JSON field names were hallucinated." },
  { id: "qa-4", title: "Verify teardown & test isolation", desc: "Run the test twice in a row to confirm no leftover state causes failures." },
  { id: "qa-5", title: "Check test pyramid placement", desc: "Move slow UI setup steps (like login or data seeding) to API helpers or fixtures." },
];

const ROADMAP = [
  {
    id: "week-1",
    week: "Week 01",
    title: "Prompt Structure & Test Design",
    desc: "Take 3 real Jira stories from your backlog. Use Prompts 4.1 and 4.2 to uncover ambiguities and generate BVA/negative matrices, then compare against your manual test list.",
    links: [{ label: "Prompt 4.1", href: "#prompt-requirements" }, { label: "Prompt 4.2", href: "#prompt-test-matrix" }],
  },
  {
    id: "week-2",
    week: "Week 02",
    title: "Grounded Automation Code",
    desc: "Pick 1 UI flow and 1 API endpoint. Feed real HTML / OpenAPI plus 1 existing repo file (few-shot) into Prompts 4.3 & 4.4 and track how much less cleanup is needed.",
    links: [{ label: "Prompt 4.3", href: "#prompt-ui-pom" }, { label: "Prompt 4.4", href: "#prompt-api-contract" }],
  },
  {
    id: "week-3",
    week: "Week 03",
    title: "Debugging, Reviews & Chaining",
    desc: "Run Prompt 4.5 on your top 2 flaky tests and Prompt 4.7 on your next 3 PR diffs. Practice the 4-step prompt chain (Analyze -> Design -> Implement -> Harden) on a new feature.",
    links: [{ label: "Prompt 4.5", href: "#prompt-flaky-rca" }, { label: "Prompt 4.7", href: "#prompt-pr-review" }],
  },
  {
    id: "week-4",
    week: "Week 04",
    title: "Team Playbook & AI Evals",
    desc: "Customize the Team System Prompt for your repo, share your top 5 prompts with your QA peers, and design a small golden eval suite using Prompt 4.12.",
    links: [{ label: "Team Builder", href: "#team-prompt" }, { label: "Prompt 4.12", href: "#prompt-ai-evals" }],
  },
];

const RCTCF_TEMPLATE = `Role: [e.g., Senior SDET specializing in Playwright + TypeScript]

Context:
- Target feature / endpoint: [brief summary]
- Real artifact: [paste HTML / OpenAPI spec / stack trace / existing test example]
- CI constraints: [e.g., Linux headless, 4 parallel workers]

Task:
1. [First deliverable, e.g., List prioritized edge-case scenarios using BVA & EP]
2. [Second deliverable, e.g., Implement P0 automated tests]

Constraints:
- Use only provided selectors/routes; mark unknowns with TODO.
- Zero hard waits; rely on deterministic condition/web-first assertions.
- Isolate test data per test for parallel safety.

Format:
[e.g., Markdown table followed by runnable code blocks]`;

/* ---------- State ---------- */

const STORAGE_KEYS = {
  theme: "sdet_playbook_theme",
  stack: "sdet_playbook_stack",
  checks: "sdet_playbook_checks_v1",
};

let activeStack = localStorage.getItem(STORAGE_KEYS.stack) || "playwright-ts";
let activeCategory = "all";
let searchQuery = "";
let checkedState = JSON.parse(localStorage.getItem(STORAGE_KEYS.checks) || "{}");
let activeModalPrompt = null;

/* ---------- Helpers ---------- */

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function highlightPlaceholders(text) {
  return escapeHtml(text).replace(/(\[[A-Z0-9][^\]\n]{1,70}\])/g, '<span class="placeholder-hl">$1</span>');
}

function extractPlaceholders(text) {
  const matches = text.match(/\[[A-Z0-9][^\]\n]{1,70}\]/g) || [];
  return [...new Set(matches)];
}

let toastTimer;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

async function copyText(text, successMsg = "Copied to clipboard!") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast(successMsg);
  }
}

function downloadFile(filename, content) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${filename}`);
}

/* ---------- Theme ---------- */

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  applyTheme(theme);

  document.getElementById("themeToggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("themeIconSun").style.display = theme === "dark" ? "block" : "none";
  document.getElementById("themeIconMoon").style.display = theme === "dark" ? "none" : "block";
}

/* ---------- Stack Preference ---------- */

function initStackSelector() {
  const container = document.getElementById("stackPills");
  const buttons = container.querySelectorAll(".pill-btn");

  const applyStack = (stackKey, notify = false) => {
    activeStack = STACK_PRESETS[stackKey] ? stackKey : "playwright-ts";
    localStorage.setItem(STORAGE_KEYS.stack, activeStack);
    buttons.forEach((btn) => btn.classList.toggle("active", btn.dataset.stack === activeStack));

    const preset = STACK_PRESETS[activeStack];
    document.getElementById("teamUiStack").value = preset.ui;
    document.getElementById("teamApiStack").value = preset.api;
    document.getElementById("teamCi").value = preset.ci;
    updateTeamPrompt();

    if (notify) showToast(`Default stack set to ${preset.label}`);
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => applyStack(btn.dataset.stack, true));
  });

  applyStack(activeStack, false);
}

/* ---------- Formula & Anatomy Highlighter ---------- */

function initAnatomy() {
  const box = document.getElementById("anatomyBox");
  const chips = document.querySelectorAll("#anatomyControls .anatomy-chip");
  const cards = document.querySelectorAll("#formulaGrid .formula-card");

  const setPart = (part) => {
    box.setAttribute("data-highlight", part);
    chips.forEach((c) => c.classList.toggle("active", c.dataset.part === part));
    cards.forEach((card) => card.classList.toggle("active", card.dataset.part === part));
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => setPart(chip.dataset.part));
  });

  cards.forEach((card) => {
    const toggle = () => {
      const current = box.getAttribute("data-highlight");
      setPart(current === card.dataset.part ? "all" : card.dataset.part);
    };
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });

  document.getElementById("copyStrongExampleBtn").addEventListener("click", () => {
    copyText(box.innerText.trim(), "Copied strong prompt example!");
  });

  document.getElementById("heroCopyFormulaBtn").addEventListener("click", () => {
    copyText(RCTCF_TEMPLATE, "Copied blank R-C-T-C-F template!");
  });
}

/* ---------- Render Techniques ---------- */

function renderTechniques() {
  const grid = document.getElementById("techniquesGrid");
  grid.innerHTML = TECHNIQUES.map(
    (t) => `
    <article class="technique-card ${t.wide ? "wide" : ""}">
      <div class="technique-top">
        <span class="technique-index">${t.num}</span>
        <h3>${escapeHtml(t.title)}</h3>
      </div>
      <p>${escapeHtml(t.desc)}</p>
      <div class="technique-tip">${escapeHtml(t.tip)}</div>
    </article>`
  ).join("");
}

/* ---------- Render Prompts Library ---------- */

function getCategoryClass(cat) {
  const map = {
    design: "cat-design",
    automation: "cat-automation",
    debugging: "cat-debugging",
    workflow: "cat-workflow",
    specialized: "cat-specialized",
  };
  return map[cat] || "cat-design";
}

function renderPrompts() {
  const list = document.getElementById("promptsList");
  const q = searchQuery.trim().toLowerCase();

  const filtered = PROMPTS.filter((p) => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    if (!matchCat) return false;
    if (!q) return true;
    const haystack = `${p.code} ${p.title} ${p.when} ${p.categoryLabel} ${p.tags.join(" ")} ${p.body}`.toLowerCase();
    return haystack.includes(q);
  });

  document.getElementById("resultCount").textContent = `Showing ${filtered.length} of ${PROMPTS.length}`;

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <p style="margin:0 0 12px; color:var(--text-secondary);">No prompts matched <strong>"${escapeHtml(searchQuery)}"</strong>.</p>
        <button class="btn btn-sm btn-secondary" id="resetFiltersBtn">Reset Search &amp; Filters</button>
      </div>`;
    document.getElementById("resetFiltersBtn").addEventListener("click", () => {
      searchQuery = "";
      activeCategory = "all";
      document.getElementById("promptSearch").value = "";
      document.getElementById("searchClear").classList.remove("visible");
      document.querySelectorAll("#categoryFilters .pill-btn").forEach((b) =>
        b.classList.toggle("active", b.dataset.cat === "all")
      );
      renderPrompts();
    });
    return;
  }

  list.innerHTML = filtered
    .map(
      (p) => `
    <article class="prompt-card" id="${p.id}">
      <div class="prompt-card-head">
        <div>
          <div class="prompt-meta">
            <span class="prompt-id">PROMPT ${p.code}</span>
            <span class="cat-badge ${getCategoryClass(p.category)}">${escapeHtml(p.categoryLabel)}</span>
          </div>
          <h3 class="prompt-card-title">${escapeHtml(p.title)}</h3>
          <p class="prompt-when">${escapeHtml(p.when)}</p>
        </div>
        <div class="prompt-actions">
          <button class="btn btn-sm btn-secondary" data-action="customize" data-id="${p.id}">Customize</button>
          <button class="btn btn-sm btn-primary" data-action="copy" data-id="${p.id}">Copy</button>
          <button class="icon-btn" style="width:32px; height:32px;" title="Copy direct link" aria-label="Copy direct link" data-action="link" data-id="${p.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          </button>
        </div>
      </div>
      <div class="prompt-card-body">
        <div class="prompt-pre-wrap">
          <pre class="prompt-pre" id="pre-${p.id}">${highlightPlaceholders(p.body)}</pre>
        </div>
        <div class="prompt-card-foot">
          <div class="prompt-tags">
            ${p.tags.map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join("")}
          </div>
          <button class="btn btn-sm btn-ghost" data-action="expand" data-id="${p.id}">Expand full prompt</button>
        </div>
      </div>
    </article>`
    )
    .join("");
}

function initPromptLibrary() {
  const searchInput = document.getElementById("promptSearch");
  const searchClear = document.getElementById("searchClear");

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    searchClear.classList.toggle("visible", searchQuery.length > 0);
    renderPrompts();
  });

  searchClear.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    searchClear.classList.remove("visible");
    renderPrompts();
    searchInput.focus();
  });

  document.getElementById("quickSearchBtn").addEventListener("click", () => {
    document.getElementById("prompts").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => searchInput.focus(), 250);
  });

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
      e.preventDefault();
      document.getElementById("prompts").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => searchInput.focus(), 180);
    }
    if (e.key === "Escape") {
      closeCustomizer();
      closeMobileSidebar();
    }
  });

  document.querySelectorAll("#categoryFilters .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      document.querySelectorAll("#categoryFilters .pill-btn").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      renderPrompts();
    });
  });

  document.getElementById("promptsList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const prompt = PROMPTS.find((p) => p.id === btn.dataset.id);
    if (!prompt) return;

    const action = btn.dataset.action;
    if (action === "copy") {
      copyText(prompt.body, `Copied Prompt ${prompt.code}!`);
    } else if (action === "customize") {
      openCustomizer(prompt);
    } else if (action === "link") {
      const url = `${window.location.origin}${window.location.pathname}#${prompt.id}`;
      copyText(url, `Copied link to Prompt ${prompt.code}!`);
    } else if (action === "expand") {
      const pre = document.getElementById(`pre-${prompt.id}`);
      const isExpanded = pre.classList.toggle("expanded");
      btn.textContent = isExpanded ? "Collapse" : "Expand full prompt";
    }
  });

  renderPrompts();
}

/* ---------- Interactive Placeholder Customizer Modal ---------- */

function getDefaultValueForPlaceholder(token) {
  const preset = STACK_PRESETS[activeStack];
  const upper = token.toUpperCase();
  if (upper.includes("TARGET UI STACK")) return preset.targetStackHint;
  if (upper.includes("TARGET API STACK")) return preset.apiStackHint;
  if (upper.includes("SOURCE FRAMEWORK")) return preset.migrationSource;
  if (upper.includes("TARGET FRAMEWORK")) return preset.migrationTarget;
  if (upper.includes("CI ENV")) return preset.ci;
  return "";
}

function openCustomizer(prompt) {
  activeModalPrompt = prompt;
  const modal = document.getElementById("customizerModal");
  const fieldsEl = document.getElementById("modalFields");

  document.getElementById("modalTitle").textContent = `Customize Prompt ${prompt.code}: ${prompt.title}`;
  const placeholders = extractPlaceholders(prompt.body);

  fieldsEl.innerHTML = placeholders
    .map((ph, idx) => {
      const cleanLabel = ph.slice(1, -1);
      const isLarge = /PASTE|DESCRIBE|CODE|DIFF|LOG|SPEC|SCHEMA|PRD/i.test(cleanLabel);
      const defaultVal = getDefaultValueForPlaceholder(ph);
      const hintText = /^(PASTE|DESCRIBE|ENTER)/i.test(cleanLabel)
        ? `${cleanLabel.charAt(0).toUpperCase()}${cleanLabel.slice(1).toLowerCase()}...`
        : `Enter ${cleanLabel.toLowerCase()}...`;
      return `
      <div class="form-group">
        <label class="form-label" for="ph-${idx}">${escapeHtml(cleanLabel)}</label>
        ${
          isLarge
            ? `<textarea class="form-control modal-ph-input" id="ph-${idx}" data-token="${escapeHtml(ph)}" rows="3" placeholder="${escapeHtml(hintText)}">${escapeHtml(defaultVal)}</textarea>`
            : `<input class="form-control modal-ph-input" id="ph-${idx}" data-token="${escapeHtml(ph)}" type="text" value="${escapeHtml(defaultVal)}" placeholder="${escapeHtml(hintText)}" />`
        }
      </div>`;
    })
    .join("");

  fieldsEl.querySelectorAll(".modal-ph-input").forEach((input) => {
    input.addEventListener("input", updateCustomizerPreview);
  });

  updateCustomizerPreview();
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function getAssembledModalPrompt() {
  if (!activeModalPrompt) return "";
  let text = activeModalPrompt.body;
  document.querySelectorAll("#modalFields .modal-ph-input").forEach((input) => {
    const val = input.value.trim();
    if (val) {
      text = text.split(input.dataset.token).join(val);
    }
  });
  return text;
}

function updateCustomizerPreview() {
  const assembled = getAssembledModalPrompt();
  document.getElementById("modalPreview").innerHTML = highlightPlaceholders(assembled);
}

function closeCustomizer() {
  const modal = document.getElementById("customizerModal");
  if (!modal.classList.contains("open")) return;
  modal.classList.remove("open");
  document.body.style.overflow = "";
  activeModalPrompt = null;
}

function initCustomizerModal() {
  document.getElementById("closeModalBtn").addEventListener("click", closeCustomizer);
  document.getElementById("cancelModalBtn").addEventListener("click", closeCustomizer);
  document.getElementById("customizerModal").addEventListener("click", (e) => {
    if (e.target.id === "customizerModal") closeCustomizer();
  });
  document.getElementById("clearModalFieldsBtn").addEventListener("click", () => {
    document.querySelectorAll("#modalFields .modal-ph-input").forEach((i) => (i.value = ""));
    updateCustomizerPreview();
  });
  document.getElementById("copyCustomizedBtn").addEventListener("click", () => {
    copyText(getAssembledModalPrompt(), "Copied customized prompt!");
  });
}

/* ---------- Power Phrases ---------- */

function renderPhrases() {
  const grid = document.getElementById("phrasesGrid");
  grid.innerHTML = POWER_PHRASES.map(
    (p, i) => `
    <button class="phrase-card" data-phrase-idx="${i}" title="Click to copy modifier">
      <div class="phrase-goal">
        <span>${escapeHtml(p.goal)}</span>
        <span style="font-size:0.72rem; color:var(--text-muted); font-weight:600;">Copy</span>
      </div>
      <div class="phrase-text">"${escapeHtml(p.text)}"</div>
    </button>`
  ).join("");

  grid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-phrase-idx]");
    if (!card) return;
    const item = POWER_PHRASES[Number(card.dataset.phraseIdx)];
    copyText(item.text, `Copied "${item.goal}" modifier!`);
  });
}

/* ---------- Team System Prompt Builder ---------- */

function buildTeamPromptText() {
  const project = document.getElementById("teamProject").value.trim() || "[PROJECT NAME]";
  const ui = document.getElementById("teamUiStack").value.trim() || "[UI STACK]";
  const api = document.getElementById("teamApiStack").value.trim() || "[API STACK]";
  const ci = document.getElementById("teamCi").value.trim() || "[CI ENVIRONMENT]";
  const extra = document.getElementById("teamExtra").value.trim();

  return `You are a Senior SDET collaborating on ${project}.

Tech Stack & Architecture:
- UI: ${ui}
- API: ${api}
- CI: ${ci}

Non-Negotiable Quality Standards:
1. Grounding: Never fabricate selectors, API routes, or schema fields—ask or mark TODO if unseen.
2. Locators: Prefer getByRole > getByLabel > getByTestId > stable CSS. Avoid XPath and nth-child.
3. Determinism: Never use fixed sleeps (waitForTimeout, Thread.sleep). Use web-first/condition waits.
4. Isolation: Every test must create and clean up its own data; zero cross-test ordering dependencies.
5. Meaningful Assertions: Validate business outcomes and schemas, not just HTTP 200 or element existence.
6. Security: Never hardcode tokens, passwords, or PII; always use env vars and synthetic test data.
7. Output Style: Be concise, explain key trade-offs briefly, and provide runnable code in fenced blocks.${
    extra ? `\n8. Team Rule: ${extra}` : ""
  }`;
}

function updateTeamPrompt() {
  document.getElementById("teamPromptOutput").textContent = buildTeamPromptText();
}

function initTeamBuilder() {
  ["teamProject", "teamUiStack", "teamApiStack", "teamCi", "teamExtra"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateTeamPrompt);
  });

  document.getElementById("copyTeamPromptBtn").addEventListener("click", () => {
    copyText(buildTeamPromptText(), "Copied Team System Prompt!");
  });

  document.getElementById("downloadTeamPromptBtn").addEventListener("click", () => {
    downloadFile("SDET_Team_System_Prompt.md", `# SDET Team System Prompt\n\n\`\`\`text\n${buildTeamPromptText()}\n\`\`\`\n`);
  });

  updateTeamPrompt();
}

/* ---------- Checklists & Roadmap Progress ---------- */

function saveChecks() {
  localStorage.setItem(STORAGE_KEYS.checks, JSON.stringify(checkedState));
  updateProgressUI();
}

function updateProgressUI() {
  const total = PRIVACY_CHECKS.length + QA_CHECKS.length + ROADMAP.length;
  const done = [...PRIVACY_CHECKS, ...QA_CHECKS, ...ROADMAP].filter((i) => checkedState[i.id]).length;
  const pct = Math.round((done / total) * 100);

  document.getElementById("globalProgressFill").style.width = `${pct}%`;
  document.getElementById("globalProgressLabel").textContent = `${done} / ${total} completed (${pct}%)`;
}

function renderCheckGroup(containerId, items) {
  const el = document.getElementById(containerId);
  el.innerHTML = items
    .map((item) => {
      const isChecked = !!checkedState[item.id];
      return `
      <label class="check-item ${isChecked ? "checked" : ""}">
        <input type="checkbox" data-check-id="${item.id}" ${isChecked ? "checked" : ""} />
        <span>
          <span class="check-title">${escapeHtml(item.title)}</span>
          <span class="check-desc">${escapeHtml(item.desc)}</span>
        </span>
      </label>`;
    })
    .join("");

  el.addEventListener("change", (e) => {
    const cb = e.target;
    if (!cb.dataset.checkId) return;
    checkedState[cb.dataset.checkId] = cb.checked;
    cb.closest(".check-item").classList.toggle("checked", cb.checked);
    saveChecks();
  });
}

function renderRoadmap() {
  const grid = document.getElementById("roadmapGrid");
  grid.innerHTML = ROADMAP.map((item) => {
    const isChecked = !!checkedState[item.id];
    return `
    <article class="roadmap-card">
      <div class="roadmap-head">
        <span class="week-badge">${item.week}</span>
        <label style="display:flex; align-items:center; gap:6px; font-size:0.8rem; font-weight:600; cursor:pointer;">
          <input type="checkbox" data-roadmap-id="${item.id}" ${isChecked ? "checked" : ""} style="accent-color:var(--emerald); width:15px; height:15px;" />
          <span>${isChecked ? "Completed" : "Mark done"}</span>
        </label>
      </div>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.desc)}</p>
      <div class="roadmap-footer">
        <span style="color:var(--text-muted);">Jump to:</span>
        <div style="display:flex; gap:10px; font-weight:600;">
          ${item.links.map((l) => `<a href="${l.href}">${escapeHtml(l.label)}</a>`).join("")}
        </div>
      </div>
    </article>`;
  }).join("");

  grid.addEventListener("change", (e) => {
    const cb = e.target;
    if (!cb.dataset.roadmapId) return;
    checkedState[cb.dataset.roadmapId] = cb.checked;
    cb.nextElementSibling.textContent = cb.checked ? "Completed" : "Mark done";
    saveChecks();
  });
}

function initProgressControls() {
  renderCheckGroup("privacyChecklist", PRIVACY_CHECKS);
  renderCheckGroup("qaChecklist", QA_CHECKS);
  renderRoadmap();
  updateProgressUI();

  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    checkedState = {};
    saveChecks();
    renderCheckGroup("privacyChecklist", PRIVACY_CHECKS);
    renderCheckGroup("qaChecklist", QA_CHECKS);
    renderRoadmap();
    showToast("Progress reset");
  });
}

/* ---------- Sidebar Navigation & Scroll Spy ---------- */

function closeMobileSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("open");
}

function initNavigation() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");

  document.getElementById("menuBtn").addEventListener("click", () => {
    sidebar.classList.toggle("open");
    overlay.classList.toggle("open");
  });

  overlay.addEventListener("click", closeMobileSidebar);

  const navLinks = document.querySelectorAll(".sidebar .nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileSidebar);
  });

  const sections = ["formula", "techniques", "prompts", "phrases", "team-prompt", "checklists", "roadmap"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length > 0) {
        const id = visible[0].target.id;
        navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${id}`));
      }
    },
    { rootMargin: "-80px 0px -65% 0px", threshold: 0 }
  );

  sections.forEach((s) => observer.observe(s));
}

/* ---------- Boot ---------- */

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initAnatomy();
  renderTechniques();
  initPromptLibrary();
  initCustomizerModal();
  renderPhrases();
  initTeamBuilder();
  initStackSelector();
  initProgressControls();
  initNavigation();
});
