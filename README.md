# SDET Prompt Library — Interactive Learning Note & Playbook

An open, interactive **Prompt Engineering Playbook** crafted specifically for **SDETs and QA Automation Engineers**.

🌐 **Live Site (GitHub Pages):** https://gajendrakumargajju.github.io/sdet-prompt-library/  
📄 **Markdown Version:** [SDET_Prompt_Engineering_Notes.md](./SDET_Prompt_Engineering_Notes.md)

---

## What's Included

- **The SDET Prompt Formula (R-C-T-C-F):** Interactive Role, Context, Task, Constraints, and Format breakdown with a color-coded Weak vs. Strong prompt analyzer.
- **7 Core QA Prompting Techniques:** Context grounding, few-shot repo anchoring, 4-step prompt chaining, classic QA heuristics (BVA, EP, authz, idempotency), negative constraints, adversarial review mode, and ask-before-coding guardrails.
- **12 Lifecycle Prompts with Placeholder Customizer:** Searchable, filterable, one-click copyable prompts covering:
  1. Shift-Left Requirements & Ambiguity Review
  2. Risk-Based Test Case & Edge-Case Matrix
  3. Resilient UI Automation & Page Object Model (POM)
  4. API & Contract Test Suite Generation
  5. Flaky Test Root-Cause Analysis (RCA)
  6. Synthetic Test Data & Boundary Payload Generator
  7. Test PR Code Review & Anti-Pattern Audit
  8. Legacy Test Refactoring & Framework Migration
  9. Developer-Ready Bug Report Generator
  10. CI/CD Failure Log Triage
  11. Performance & Load Test Scenario Design (k6 / Locust / JMeter)
  12. Testing AI / LLM Applications (Golden Evals & Red-Teaming)
- **Default Stack Switcher:** Pre-fills placeholders and the Team System Prompt Builder for `Playwright + TS`, `Selenium + Java`, `Cypress + TS`, `Pytest + Python`, or `REST Assured + Java`.
- **Interactive Team System Prompt Builder, Power Phrases, Checklists & 4-Week Practice Roadmap** (with browser-saved progress and Light/Dark themes).

---

## Local Preview

No build step or dependencies required—just serve the `docs/` folder:

```bash
python3 -m http.server 8000 --directory docs
```

Then open http://localhost:8000 in your browser.

---

## GitHub Pages Deployment

This repository includes a ready-to-run GitHub Actions workflow in `.github/workflows/deploy-pages.yml` that automatically publishes `docs/` on every push to `main`.

In your repository settings (**Settings → Pages**), choose either:
- **Source: GitHub Actions** (recommended — uses `.github/workflows/deploy-pages.yml`), or
- **Source: Deploy from a branch** → Branch `main` → Folder `/docs`.
