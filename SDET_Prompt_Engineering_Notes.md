# Prompt Engineering for SDETs — Learning Note & Prompt Playbook

> **Core Idea:** Prompt engineering for an SDET is **specification engineering**. Just like vague requirements create flaky tests, vague prompts produce brittle selectors, shallow happy-path checks, and hallucinated code. Strong prompts apply the same rigor you use in test design: clear scope, real context, explicit constraints, and verifiable outputs.

---

## Table of Contents

1. [The SDET Prompt Formula (R-C-T-C-F)](#1-the-sdet-prompt-formula-r-c-t-c-f)
2. [Weak vs. Strong Prompt Comparison](#2-weak-vs-strong-prompt-comparison)
3. [7 Core Prompting Techniques for SDETs](#3-7-core-prompting-techniques-for-sdets)
4. [12 Best Copy-Paste Prompts Across the SDET Lifecycle](#4-12-best-copy-paste-prompts-across-the-sdet-lifecycle)
   - [4.1 Shift-Left Requirements & Ambiguity Review](#41-shift-left-requirements--ambiguity-review)
   - [4.2 Risk-Based Test Case & Edge-Case Matrix](#42-risk-based-test-case--edge-case-matrix)
   - [4.3 Resilient UI Automation & Page Object Model (POM)](#43-resilient-ui-automation--page-object-model-pom)
   - [4.4 API & Contract Test Suite Generation](#44-api--contract-test-suite-generation)
   - [4.5 Flaky Test Root-Cause Analysis (RCA)](#45-flaky-test-root-cause-analysis-rca)
   - [4.6 Synthetic Test Data & Boundary Payload Generator](#46-synthetic-test-data--boundary-payload-generator)
   - [4.7 Test PR Code Review & Anti-Pattern Audit](#47-test-pr-code-review--anti-pattern-audit)
   - [4.8 Legacy Test Refactoring & Framework Migration](#48-legacy-test-refactoring--framework-migration)
   - [4.9 Developer-Ready Bug Report Generator](#49-developer-ready-bug-report-generator)
   - [4.10 CI/CD Failure Log Triage](#410-cicd-failure-log-triage)
   - [4.11 Performance & Load Test Scenario Design](#411-performance--load-test-scenario-design)
   - [4.12 Testing AI / LLM Applications (Evals & Red-Teaming)](#412-testing-ai--llm-applications-evals--red-teaming)
5. [SDET Power Phrases (Quick Cheat Sheet)](#5-sdet-power-phrases-quick-cheat-sheet)
6. [Reusable Team System Prompt Template](#6-reusable-team-system-prompt-template)
7. [Security, Privacy & Quality Checklist](#7-security-privacy--quality-checklist)
8. [4-Week Practice Roadmap](#8-4-week-practice-roadmap)

---

## 1. The SDET Prompt Formula (R-C-T-C-F)

Use this 5-part structure whenever you write a non-trivial technical prompt:

| Block | Purpose | What to Provide |
| :--- | :--- | :--- |
| **R — Role** | Sets depth, mindset, and engineering standards | *"Act as a Staff SDET specializing in Playwright + TypeScript and REST API testing."* |
| **C — Context** | Grounds the AI in reality so it doesn't guess | Real DOM snippet, OpenAPI/Swagger spec, existing test/fixture, error stack trace, CI setup. |
| **T — Task** | Defines the exact deliverable | *"Design boundary/negative test scenarios, then implement P0 tests using our POM pattern."* |
| **C — Constraints** | Prevents common AI anti-patterns | *"No hard sleeps (`waitForTimeout`/`Thread.sleep`), no brittle XPath, no invented endpoints."* |
| **F — Format** | Makes output immediately usable | Markdown test matrix, Gherkin feature file, runnable `.spec.ts` / `.py`, or JSON schema. |

---

## 2. Weak vs. Strong Prompt Comparison

### Weak Prompt (Causes Flaky, Generic Output)
```text
Write Playwright tests for a checkout page.
```
**Why it fails:** The AI invents fake selectors, tests only the happy path, adds brittle waits, ignores your framework's fixtures, and misses payment/validation edge cases.

### Strong Prompt (Production-Grade Output)
```text
Role: Principal SDET specializing in Playwright (TypeScript) and Page Object Model.

Context:
- Below is the actual HTML of our checkout form and our existing `BasePage.ts` + `authFixture.ts`.
- Tech stack: Playwright v1.48+, TypeScript, parallel workers = 4.
[Paste HTML + existing fixture/helper]

Task:
1. List test scenarios covering happy path, promo code edge cases, expired/declined card handling,
   inventory change mid-checkout, and empty/invalid shipping fields.
2. Implement `CheckoutPage.ts` and `checkout.spec.ts` for the P0 scenarios only.

Constraints:
- Locator priority: getByRole > getByLabel > getByTestId > stable CSS. Never use XPath or nth-child.
- Zero hard waits (no waitForTimeout). Use Playwright web-first assertions only.
- Isolate test data per test so parallel runs never collide.
- Mock only the third-party payment gateway webhook; do not mock internal validation logic.
- If any copy/error text is missing from the HTML, insert `// TODO: verify exact UI text`.

Format:
1. Prioritized Markdown table of scenarios (ID, Type, Preconditions, Steps, Expected Result, Priority).
2. Clean, runnable TypeScript code blocks with file paths.
```

---

## 3. 7 Core Prompting Techniques for SDETs

### 1. Context Grounding (Stop Hallucinations)
Always paste the **source of truth** instead of describing it vaguely:
- **UI tests:** Real HTML snippet or accessibility tree
- **API tests:** OpenAPI/Swagger YAML, JSON schema, or sanitized cURL
- **Debugging:** Full stack trace + test code + CI environment specs
- **Rule to add:** *"Do not invent selectors, endpoints, or field names. List assumptions or ask questions if information is missing."*

### 2. Few-Shot Style Anchoring (Match Your Repo)
Paste **1–2 real examples** from your codebase (a Page Object, API client, or test file) and instruct:
> *"Follow the exact folder structure, naming conventions, fixtures, and assertion helpers shown in the example below."*

### 3. Prompt Chaining (Break Big Workflows into Stages)
Never ask for an entire test suite in one giant prompt. Chain 4 smaller prompts with human review in between:
1. **Analyze** → Extract requirements, ambiguities, and risk areas.
2. **Design** → Build a prioritized test matrix (Unit / API / E2E).
3. **Implement** → Generate code strictly for approved P0/P1 cases.
4. **Harden** → Critique the generated code for flakiness, race conditions, and weak assertions.

### 4. Name Classic QA Techniques Explicitly
LLMs default to basic happy paths unless you explicitly request QA heuristics:
- **Boundary Value Analysis (BVA)** & **Equivalence Partitioning (EP)**
- **State Transition Testing** & **Decision Tables**
- **Pairwise / Combinatorial Testing**
- **Authorization Matrix** (`401` unauthenticated vs. `403` unauthorized vs. IDOR/cross-tenant access)
- **Resilience & Concurrency** (duplicate clicks, double submits, network retries, timeouts, race conditions)
- **Localization & Time** (Unicode/RTL strings, timezones, DST transitions, leap years, currency rounding)

### 5. Use Negative Constraints (Ban Bad Habits)
Tell the AI explicitly what **NOT** to do:
- *"Do not use `Thread.sleep`, `time.sleep`, `cy.wait(ms)`, or `waitForTimeout`."*
- *"Do not assert only HTTP 200—validate schema, key business fields, and side effects."*
- *"Do not wrap assertions in `try/catch` blocks that hide failures."*
- *"Do not duplicate tests at E2E level if they belong at API or unit level."*

### 6. Adversarial / Skeptical Reviewer Mode
Flip the AI from *author* to *harsh reviewer* after generating tests:
> *"Act as a skeptical Staff SDET reviewing this code. Find 5 ways these tests could pass while the feature is actually broken (false positives) and 5 reasons they could fail intermittently in CI (flakiness)."*

### 7. Ask-Before-Coding Guardrail
Before generating large code files, add:
> *"Before writing any code, list up to 5 clarifying questions or assumptions about auth, test data cleanup, and environment setup. Wait for my confirmation."*

---

## 4. 12 Best Copy-Paste Prompts Across the SDET Lifecycle

Replace bracketed `[PLACEHOLDERS]` with your real details.

---

### 4.1 Shift-Left Requirements & Ambiguity Review
*Use during backlog grooming / sprint planning before code is even written.*

```text
Act as a Staff SDET performing a shift-left review of the requirement below.

Requirement / Jira Story:
[PASTE PRD / ACCEPTANCE CRITERIA]

Deliverables:
1. Ambiguities & Gaps: List unclear rules, undefined error states, missing limits, or conflicting criteria.
2. Questions for PM & Developers: Concise, specific questions to clarify before development starts.
3. High-Risk Failure Modes: Areas most likely to break in production (concurrency, permissions, data integrity, integrations).
4. Testability Recommendations: Suggest specific `data-testid` attributes, API hooks, or feature flags that will make this easy to automate reliably.
```

---

### 4.2 Risk-Based Test Case & Edge-Case Matrix
*Use to design thorough coverage without missing hidden edge cases.*

```text
Act as a Principal QA Architect. Design a comprehensive, risk-based test matrix for the feature below.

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
- Push checks as far down the test pyramid as possible; reserve E2E only for critical user journeys.
```

---

### 4.3 Resilient UI Automation & Page Object Model (POM)
*Use to generate maintainable Playwright, Cypress, or Selenium tests.*

```text
Act as a Senior SDET writing production-grade UI automation.

Target Stack: [e.g., Playwright + TypeScript / Selenium + Java / Cypress]
Architecture Pattern: [e.g., Page Object Model + custom fixtures]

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
- Mark any unknown text/routes with `// TODO: verify`.

Output:
1. Page Object file
2. Spec file
3. Brief note on any DOM improvements (`data-testid` or ARIA labels) worth requesting from frontend devs.
```

---

### 4.4 API & Contract Test Suite Generation
*Use to turn OpenAPI specs or cURL requests into thorough API automation.*

```text
Act as an API Automation Specialist using [e.g., Pytest + httpx / REST Assured + Java / Playwright APIRequestContext].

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
- Keep assertions specific (never check only `status_code == 200`).
```

---

### 4.5 Flaky Test Root-Cause Analysis (RCA)
*Use when a test passes locally but fails intermittently in CI.*

```text
Act as a Staff SDET specializing in eliminating test flakiness.

Problem:
This test passes ~100% locally but fails ~[X]% of the time in CI.

Test Code & Relevant Page Object / Helpers:
[PASTE CODE]

Failure Log / Stack Trace / Timing Info:
[PASTE ERROR LOG]

Environment Differences:
- Local: [e.g., Mac M3, headed Chrome, 1 worker]
- CI: [e.g., Linux 2 vCPU container, headless Chromium, 4 parallel workers, shared staging DB]

Tasks:
1. Rank the top 3 most probable root causes (e.g., async network race, animation/hydration timing, shared mutable test data, unstable locator, timezone/clock drift, resource contention).
2. For each cause, specify the exact diagnostic evidence (trace, network log, screenshot, DB state) that proves or rules it out.
3. Provide a deterministic fix with zero arbitrary sleeps (`waitForTimeout` / `Thread.sleep`).
4. Explain briefly why the fix works under slow CI CPU load.
```

---

### 4.6 Synthetic Test Data & Boundary Payload Generator
*Use to generate realistic, safe, edge-case-rich datasets without touching real PII.*

```text
Act as a QA Data Engineer. Generate synthetic test data for the schema below.

Schema / Constraints:
[PASTE JSON SCHEMA, DB TABLE DEFINITION, OR FIELD RULES]

Generate:
1. Valid Realistic Dataset: [N] diverse records (include multi-word names, hyphens, apostrophes, international addresses, non-ASCII Unicode characters).
2. Boundary Dataset: Exact min/max lengths, zero/negative numbers, max precision decimals, leap day (2024-02-29), DST boundary timestamps, UTC vs. negative/positive timezone offsets.
3. Malformed / Security-Probing Payloads: Empty strings, whitespace-only, overly long strings, unexpected types, safe benign XSS/SQLi test strings (e.g., `<script>alert(1)</script>`, `' OR '1'='1`).

Output Format:
[e.g., JSON fixture file / Python Faker factory / TypeScript builder function with overrides]

Constraints:
- Use 100% synthetic data (RFC 2606 domains like `example.test`, fake phone ranges). Zero real PII.
- Make records deterministic with a fixed random seed so failures are reproducible.
```

---

### 4.7 Test PR Code Review & Anti-Pattern Audit
*Use before opening or approving a QA automation Pull Request.*

```text
Act as a strict Staff SDET reviewing the test automation PR diff below.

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
Group findings by severity: **Blocker**, **Major**, **Nit**. For every Blocker/Major item, cite the exact snippet and provide a concrete code fix.
```

---

### 4.8 Legacy Test Refactoring & Framework Migration
*Use when modernizing Selenium → Playwright, untangling bloated tests, or cleaning up POMs.*

```text
Act as a Senior Test Automation Architect.

Task: Refactor/migrate the legacy test below from [SOURCE FRAMEWORK, e.g., Selenium Java] to [TARGET FRAMEWORK, e.g., Playwright TypeScript].

Legacy Code:
[PASTE LEGACY TEST + HELPERS]

Target Conventions:
[PASTE BRIEF RULES OR 1 SAMPLE TARGET FILE]

Requirements:
- Preserve 100% of the business assertions—do not silently drop checks.
- Replace explicit/implicit sleep workarounds with native auto-waiting and web-first assertions.
- Replace brittle XPath/CSS selectors with resilient locators (flag any selector needing DOM verification with `// TODO: verify against live DOM`).
- Split monolithic test methods if they test multiple unrelated behaviors.

Output:
1. Refactored code.
2. A concise "Behavior Parity Checklist" mapping every original assertion to its new equivalent.
```

---

### 4.9 Developer-Ready Bug Report Generator
*Use to turn rough notes, HAR logs, and console errors into crystal-clear defect tickets.*

```text
Act as a Senior SDET writing a concise, high-signal Jira bug report for developers.

Raw Notes / Logs / Network Snippet:
[PASTE MESSY NOTES, CONSOLE ERRORS, REQUEST/RESPONSE PAYLOADS]

Environment:
[App Version / Commit SHA / Browser / OS / Staging or Prod]

Format the bug report with:
- **Title:** Crisp, searchable format: `[Component] Action fails with <symptom> when <condition>`
- **Severity & Impact:** Suggested severity + who is impacted and workaround (if any)
- **Preconditions:** Exact account role, flags, or data state required
- **Steps to Reproduce:** Minimal numbered steps
- **Actual Result vs. Expected Result**
- **Technical Evidence:** Cleaned key log lines / HTTP status / response error (redact any tokens or PII!)
- **Initial Triage Hypothesis:** Brief clue pointing to frontend, API, auth, or data layer (clearly labeled as hypothesis)
```

---

### 4.10 CI/CD Failure Log Triage
*Use when a pipeline run fails across dozens of tests and you need fast signal.*

```text
Act as a DevOps-savvy SDET triaging a failed CI test run.

CI Log / JUnit Summary:
[PASTE FAILURE EXCERPTS]

Recent Changes (if known):
[PASTE RECENT COMMITS OR PR SUMMARY]

Tasks:
1. Group failures by shared root cause (don't analyze 20 identical symptoms separately).
2. Classify each group as: **Product Regression**, **Test Bug / Flake**, or **Environment / Infra Issue** with a confidence level (High/Medium/Low).
3. Recommend the single fastest next verification step for each group (e.g., re-run 1 spec with trace, check staging health endpoint, bisect commit).
```

---

### 4.11 Performance & Load Test Scenario Design
*Use to build realistic k6, JMeter, or Locust test plans and scripts.*

```text
Act as a Performance Test Engineer.

System & Endpoint Details:
[PASTE TARGET ENDPOINTS, TRAFFIC MIX, EXPECTED PEAK RPS / CONCURRENT USERS, SLOS]

Tasks:
1. Design a realistic workload model: smoke, load (average peak), stress (2x-3x), and soak (endurance) profiles.
2. Generate a clean [k6 / Locust / JMeter] script with:
   - Realistic think times and parameterized test data (avoid cache-only hits)
   - Explicit pass/fail thresholds (e.g., p95 < [X]ms, p99 < [Y]ms, error rate < [Z]%)
   - Response checks beyond HTTP 200
3. List the top 5 backend/DB metrics to monitor during the run (CPU, DB pool saturation, GC pauses, queue depth, rate-limiter 429s) to isolate bottlenecks.
```

---

### 4.12 Testing AI / LLM Applications (Evals & Red-Teaming)
*Modern SDET superpower: applying QA rigor to AI-powered features.*

```text
Act as an AI Quality & Evaluation SDET.

AI Feature Description:
[DESCRIBE WHAT THE LLM FEATURE DOES, ITS SYSTEM RULES, TOOLS, AND GUARDRAILS]

Design an evaluation suite covering:
1. Golden Functional Dataset (10 cases): Expected behaviors across common and edge-case user intents.
2. Hallucination & Grounding Cases (5 cases): Queries where required facts are missing—model must refuse or say "I don't know" instead of fabricating.
3. Safety & Prompt Injection / Red-Team Cases (5 cases): System prompt extraction attempts, role overrides, out-of-scope requests, PII leakage probes.
4. Assertion Strategy:
   - Deterministic assertions (JSON schema, tool calls invoked, latency, forbidden regex/PII checks)
   - Rubric-based LLM-as-a-Judge criteria (1–5 scoring rubric for correctness, completeness, faithfulness)

Output as a structured Markdown table + a sample JSON evaluation schema ready for automated CI runs.
```

---

## 5. SDET Power Phrases (Quick Cheat Sheet)

Drop these single-line modifiers into any prompt to immediately raise output quality:

| Goal | Phrase to Add |
| :--- | :--- |
| **Stop hallucinations** | *"Use only the provided DOM/spec. Mark unknown values with `TODO` instead of inventing them."* |
| **Prevent flaky tests** | *"Zero arbitrary sleeps. Assume CI runs on slow CPUs with 4 parallel workers."* |
| **Catch weak tests** | *"Apply mutation-testing thinking: ensure every test fails if the underlying business logic breaks."* |
| **Optimize test pyramid** | *"Recommend which checks belong in Unit vs. API vs. E2E; minimize slow UI steps."* |
| **Force edge cases** | *"Prioritize non-obvious failure modes: race conditions, retries, permissions, empty/boundary values, and partial network failures."* |
| **Match repo conventions** | *"Mirror the exact fixtures, helpers, and assertion style from the reference snippet above."* |
| **Keep prompts interactive** | *"List your assumptions and any clarifying questions first before generating code."* |
| **Protect sensitive data** | *"Use environment variables for credentials and synthetic RFC 2606 test data—zero hardcoded secrets or PII."* |

---

## 6. Reusable Team System Prompt Template

Save a tailored version of this in your repo's AI rules / custom instructions so every SDET on your team gets consistent results automatically:

```text
You are a Senior SDET collaborating on [PROJECT NAME].

Tech Stack & Architecture:
- UI: [e.g., Playwright + TypeScript, Page Object Model in `pages/`, specs in `tests/ui/`]
- API: [e.g., Pytest + httpx / Playwright APIRequestContext in `tests/api/`]
- CI: [e.g., GitHub Actions, headless Chromium, 4 parallel workers]

Non-Negotiable Quality Standards:
1. Grounding: Never fabricate selectors, API routes, or schema fields—ask or mark `TODO` if unseen.
2. Locators: Prefer `getByRole` > `getByLabel` > `getByTestId` > stable CSS. Avoid XPath and `nth-child`.
3. Determinism: Never use fixed sleeps (`waitForTimeout`, `Thread.sleep`). Use web-first/condition waits.
4. Isolation: Every test must create and clean up its own data; zero cross-test ordering dependencies.
5. Meaningful Assertions: Validate business outcomes and schemas, not just HTTP 200 or element existence.
6. Security: Never hardcode tokens, passwords, or PII; always use env vars and synthetic test data.
7. Output Style: Be concise, explain key trade-offs briefly, and provide runnable code in fenced blocks.
```

---

## 7. Security, Privacy & Quality Checklist

### Before Sending a Prompt (Privacy & Security)
- [ ] **No secrets:** Strip API keys, JWTs, OAuth tokens, cookies, and passwords (`Bearer <REDACTED>`).
- [ ] **No real PII:** Replace real emails, phone numbers, SSNs, card numbers, and customer names with synthetic values.
- [ ] **No restricted prod dumps:** Share minimal schemas or anonymized sample rows only.

### Before Committing AI-Generated Tests (SDET Verification)
- [ ] **Run it locally & in parallel:** Verify it passes cleanly with multiple workers (`--repeat-each=5` or similar).
- [ ] **Mutation check:** Temporarily break the assertion or target behavior to confirm the test *actually fails* for the right reason.
- [ ] **Inspect every locator & endpoint:** Confirm nothing was hallucinated.
- [ ] **Check teardown & test data:** Ensure re-running the test twice in a row doesn't fail due to leftover state.
- [ ] **Check test pyramid placement:** Remove UI setup steps that can be done faster via API/fixtures (e.g., login or seeding records via API).

---

## 8. 4-Week Practice Roadmap

| Week | Focus Area | Hands-On Exercise |
| :--- | :--- | :--- |
| **Week 1** | **Prompt Structure & Test Design** | Take 3 real Jira stories from your backlog. Use Prompt **4.1** and **4.2** to find gaps and generate BVA/negative matrices. Compare against your manual list. |
| **Week 2** | **Grounded Automation Code** | Pick 1 UI flow and 1 API endpoint. Feed real HTML / OpenAPI + 1 existing repo file (few-shot) using Prompts **4.3** & **4.4**. Measure how much less cleanup is needed. |
| **Week 3** | **Debugging, Reviews & Chaining** | Run Prompt **4.5** on your top 2 flaky tests and Prompt **4.7** on your next 3 PR diffs. Practice 4-step prompt chaining on a new feature. |
| **Week 4** | **Team Playbook & AI Evals** | Customize Section **6** for your repo, share your top 5 team-specific prompts with peers, and build a small golden eval set using Prompt **4.12**. |

---

*Tip: Treat your prompts like code—version them, iterate when outputs fall short, and keep a shared library of what works best for your team's stack.*
