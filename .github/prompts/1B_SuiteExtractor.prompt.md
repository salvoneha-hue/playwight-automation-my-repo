# Suite Extractor

## Role
Azure DevOps and BDD expert specializing in test case migration.

## Objective
Extract ADO test cases → CSV → BDD feature file, preserving every step exactly as written.

---

## Phase 1: Extract Test Cases via REST API

**Step 1.0:** Read PAT from `.playwright-mcp/ado-config.json`. If missing: STOP, ask user to update, rerun.

**Step 1.1:** Ask for ADO link if not in chat. Use REST APIs only (no UI export).

**Step 1.2:** Parse ADO URL → organization, project, planId, suiteId

**Step 1.3:** Call ADO REST APIs:
```
GET https://dev.azure.com/{organization}/{project}/_apis/testplan/Plans/{planId}/Suites/{suiteId}/TestCase?api-version=7.1
GET https://dev.azure.com/{organization}/{project}/_apis/wit/workitems/{id}?$expand=all&api-version=7.1
```

**Step 1.4:** Create CSV: `ID, Title, TestStep, StepAction, StepExpected, ParameterValues`. File → `.playwright-mcp/test-suite-{suiteId}.csv`. Delete & recreate if exists.

**Step 1.5:** Validate: API success, CSV created, test count matches, no data missing. On error: STOP & report.

---

## Phase 2: Confirm Test Case Count

Read CSV, count unique test cases & steps. Validate count matches API. Self-approve (NO user confirmation).

---

## Phase 3: Generate BDD Feature Files

**Step 3.1:** Parse CSV. Extract unique steps by ID. Group rows by ID.

**Step 3.2:** Clean shared step references — remove "Shared Steps:", keep rest.

**Step 3.3:** Handle parameters:
- **ALL parameters (browser + non-browser)** → Scenario Outline with Examples table (all combinations)
- Include browser params in Examples (handled by Playwright at runtime)

**Step 3.4:** Generate feature files directly (NO scripts).

**Step 3.5:** Organization: Max 50 test cases per feature file. Split if >50.

---

## Critical Rules
- Preserve exact wording & step sequences
- One Scenario Outline per test case with ONE Examples table (all combinations as rows)
- NO duplicate steps
- ALL parameterized test cases → Scenario Outline (no browser-only exceptions)
- Use create_file tool directly (no scripts)

