# Playwright Cucumber TypeScript Framework (Base Salesforce Repo)

This repository is a **minimal, reusable base framework** for Salesforce UI automation using Playwright, Cucumber, and TypeScript.  
It contains only core helpers, folder structures, and Salesforce login functionality.  
No project-specific code is included.

---

## 📁 Directory Structure

```
├── dist/                     # Auto-generated compiled JS (excluded from git)
├── logs/                     # Execution logs
├── node_modules/             # Dependencies (auto-generated)
├── playwright-report/        # Playwright HTML reports
├── reports/                  # Screenshots, videos, JSON/HTML reports
├── src/
│   ├── config/               # Environment/config files
│   ├── features/             # Cucumber .feature files (empty in base repo)
│   ├── flows/                # Business flows (empty in base repo)
│   ├── pages/                # BasePage + SalesforceLoginPage only
│   ├── step_definitions/     # Basic step-definition templates
│   ├── support/              # Hooks, custom world, logger, helpers
│   ├── test-data/            # JSON/Excel test data (optional, empty)
│   ├── tests/                # Sample tests (optional/empty)
│   └── utils/                # Utility helpers
│
├── test-results/             # Cucumber JSON + attachments
├── .env                      # Environment variables (DO NOT COMMIT)
├── .gitignore                # Git ignore rules
├── cucumber.js               # Cucumber configuration
├── playwrigh.config.ts       # Playwright configuration
├── package.json              # Dependencies + scripts
└── package-lock.json
```

---

## ✨ Features

- Clean base structure for Salesforce UI test automation
- Playwright + TypeScript + Cucumber
- Reusable **BasePage**
- Included **Salesforce Login Page**
- Parallel execution support
- Screenshots & videos on failure
- Ready-to-extend folder design
- HTML & JSON reporting included
- Hooks + Custom World pre-configured

---

## 🚀 Getting Started

### **Prerequisites**

- Node.js (v16+)
- npm (v7+)

### **Installation**

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

---

## ▶️ Running Tests

Run all tests:

```bash
npm test
```

Run a specific feature file:

```bash
npm run test:feature -- demo-login
```

_(Runs: `src/features/demo-login.feature`)_

Run tests with tags:

```bash
npm run test:tags -- --tags="@smoke"
npm run test:tags -- --tags="@regression"
npm run test:tags -- --tags="@TC06_US1"
```

Run tests on specific browsers:

```bash
npm run test:chrome
npm run test:firefox
npm run test:webkit
```

Run tests in non-headless (UI) mode:

```bash
npm run test:ui
```

## 📊 Reports

After test execution:

- Playwright HTML → `playwright-report/`
- Cucumber JSON → `test-results/`
- Screenshots → `reports/screenshots/`
- Videos → `reports/videos/`
- Logs → `logs/`

---

## ➕ Adding New Tests

1. Add your feature files:

```
src/features/
```

2. Add matching step definitions:

```
src/step_definitions/
```

3. Add/create Page Objects:

```
src/pages/
```

4. Add optional business flows:

```
src/flows/
```

---

## ⚙️ Config Files

- `cucumber.js` — Cucumber test runner config
- `playwright.config.ts` — Playwright setup
- `tsconfig.json` — TypeScript config
- `.env` — Environment variables (**never commit**)

---

## 🔒 Notes for Team Members

- Do **not** commit:
  - `node_modules/`
  - `dist/`
  - `playwright-report/`
  - `test-results/`
  - `.env`
- This repo is the **Golden Base Repo** — no project-specific automation should be added here.
- Clone this repo when starting any new parent project.

---

## 📄 License

ISC
