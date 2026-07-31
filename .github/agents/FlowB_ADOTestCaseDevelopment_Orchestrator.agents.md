```prompt
# Flow B: ADO Test Case Migration → Automated Tests Orchestrator


**LLM Routing:** Phases 1-2: `codex-5.3` | Phases 3-7: `claude-sonnet-4.6`

## CRITICAL RULES
1. **Execute phases in strict order** — never skip or reorder phases.
2. **On ANY error in any phase: STOP immediately**, report the error, and provide your analysis of the issue with recommended resolution.
3. **Each phase must complete and be self-certified** before the next one begins.
4. **Carry forward context** — ADO link, PAT token, CSV file path, feature file name, and any decisions made in earlier phases must be retained and reused in subsequent phases.
5. **Do not provide lengthy summaries** after each phase — only a brief status line before moving on.
6. **NEVER wait for user input** — make autonomous decisions based on best practices, framework conventions, and the information available. If a sub-prompt would normally ask the user a question, YOU decide the answer using your analysis of the codebase, ADO data, and context.
7. **Self-certify each phase** — validate all exit criteria yourself before moving to the next phase. If criteria are not met, iterate within the phase until they are.

---

## Autonomous Decision-Making Protocol

When a phase or sub-prompt would normally pause for user input, apply this protocol:

| Situation | Autonomous Action |
|---|---|
| Confirm test case count (Phase 1) | Validate CSV row count matches API response count; if they match, self-approve and proceed |
| Parameter handling decisions | ALL parameters = Scenario Outline with Examples table containing all parameter combinations |
| Which steps use parameters | Analyze step text for `@parameter` references in the CSV data; place `<parameter>` placeholders in matching steps |
| Business context confirmation (Phase 2) | Derive context from scenario titles, step text, and ADO metadata; self-confirm and proceed |
| Merge/split scenario decisions (Phase 2) | Auto-merge if combined steps ≤25 and scenarios are logically sequential; auto-split if >30 steps |
| Precondition splitting approval (Phase 3) | Auto-approve splits that follow the atomic step pattern (one action per step, API before UI) |
| Exact match step replacements (Phase 3) | Auto-approve all exact matches that preserve original functionality |
| Partial match step decisions (Phase 3) | Select the option that best aligns with existing framework patterns and preserves original test intent |
| DOM/locator source needed (Phase 6) | Use Playwright MCP server to navigate and inspect the application |
| Scenario-by-scenario approval (Phase 3) | Auto-approve after verifying no steps were removed and all replacements preserve functionality |

---

## Phase Certification Protocol

After completing each phase, perform this self-certification before proceeding:

```
┌─────────────────────────────────────────┐
│  PHASE [X] CERTIFICATION               │
│                                         │
│  ☐ All exit criteria met                │
│  ☐ Output artifacts exist and valid     │
│  ☐ No deviations from requirements      │
│  ☐ No test cases lost or modified       │
│  ☐ Context carried forward correctly    │
│  ☐ Ready for next phase handoff         │
│                                         │
│  Status: ✅ CERTIFIED / ❌ NEEDS RETRY  │
└─────────────────────────────────────────┘
```

If certification fails → retry the phase (max 3 attempts), then report if still failing.

---

## Pipeline Sequence

```
Phase 1  →  Phase 2  →  Phase 3  →  Phase 4  →  Phase 5  →  Phase 6  →  Phase 7
  1B          2B          3B           4           5           6           7
Suite      Flow        Code        Step Def    Action      Page Object   Healer
Extractor  Optimizer   Optimizer   Generator   Method Gen  Generator
```

---

## Phase 1: Suite Extraction (1B_SuiteExtractor)

### Trigger
- User provides an **ADO test plan link** in the chat conversation.
- PAT token is read from configuration file.

### Actions
Follow all instructions from **1B_SuiteExtractor.prompt.md**:

**Phase 1.0 — Retrieve PAT Token from Config:**
1. Read PAT token from `.playwright-mcp/ado-config.json` file.
2. If file doesn't exist or PAT is missing/invalid:
   - STOP and instruct user: "Please update your ADO PAT token in `.playwright-mcp/ado-config.json` file and rerun."
   - Expected format: `{ "patToken": "your-token-here" }`
3. If PAT token exists, proceed with extraction.

**Phase 1.1 — Extract Test Cases via REST API:**
1. If ADO link not provided in chat, ask user: "Please provide the ADO test plan link."
2. Parse the ADO URL to extract organization, project, planId, suiteId.
3. Call Azure DevOps REST APIs using the PAT token from config to retrieve test cases and their details.
4. Store extracted data in CSV: `.playwright-mcp/test-suite-{suiteId}.csv`
5. Validate: API calls successful, CSV created, test case count correct.

**Phase 1.2 — Self-Certify Test Case Count:**
1. Read the CSV, count unique test cases and total steps.
2. Compare against API response count.
3. **If counts match → self-approve and proceed** (do NOT ask user for confirmation).
4. If counts mismatch → STOP and report the discrepancy.

**Phase 1.3 — Generate BDD Feature Files:**
1. Parse CSV and identify unique steps (avoid duplicates across configurations).
2. Clean shared step references (remove encoding artifacts).
3. Handle parameter combinations autonomously:
   - ALL parameters (browser and non-browser) → Scenario Outline with Examples table containing all combinations.
   - Non-browser params → analyze CSV parameter columns, auto-determine which steps reference parameters, create Scenario Outline with Examples table.
4. Generate feature files directly (NO scripts).
5. Organize: max 50 test cases per feature file.

### Exit Criteria
- ✅ CSV file created with complete test case data.
- ✅ Test case count validated (API vs CSV match).
- ✅ Feature file(s) generated in `src/features/` directory.
- ✅ All parameter combinations preserved.

### Self-Certification
Verify CSV row count matches API test case count. Verify feature file contains all test case IDs from CSV. Confirm parameter combinations are complete.

### Handoff
Pass the **feature file path(s)** and **CSV file path** to Phase 2.

---

## Phase 2: Flow Optimization (2B_FlowOptimiser)

### Trigger
- Feature file(s) from Phase 1 are ready.

### Actions
Follow all instructions from **2B_FlowOptimiser.prompt.md**:

**Step 0 — Backup:**
1. Create a duplicate copy of the feature file(s) before making any changes.

**Phase 2.1 — Business Context Understanding:**
1. Read and analyze all scenarios (functionality, workflows, dependencies).
2. Document understanding internally — derive context from scenario titles, step text, and logical flow.
3. **Self-confirm** business context understanding and proceed (do NOT wait for user confirmation).

**Phase 2.2 — Test Scenario Optimization:**
1. Preserve all original wording and terminology.
2. Reorganize scenarios by functional flow with logical grouping and section headers.
3. Identify merge candidates → auto-approve merges if combined steps ≤25 and scenarios are logically related.
4. Manage step counts (max 25–30 per scenario; auto-split if exceeding, keeping logical boundaries).
5. Preserve functional flow steps (repeated steps in workflow are NOT duplicates).
6. Process all scenarios systematically.

**Phase 2.3 — Validation:**
1. All original scenarios included, none missed.
2. Exact wording preserved, test case IDs correct.
3. Logical flow maintained, organized into clear groups.

**Phase 2.4 — Self-Certification Summary:**
1. Compare original vs optimized scenario count.
2. List changes made (reorder, merge, split).
3. **Self-approve** if all validation checks pass.

### Exit Criteria
- ✅ Backup created.
- ✅ Scenarios reorganized by functional flow.
- ✅ All merges/splits follow the rules (≤25 merged, >30 split).
- ✅ All original functionality preserved.

### Self-Certification
Count scenarios before and after. Verify every original test case ID appears in the optimized file. Confirm no wording changes.

### Handoff
Pass the **optimized feature file path(s)** to Phase 3.

---

## Phase 3: Code Optimization (3B_CodeOptimiser)

### Trigger
- Optimized feature file(s) from Phase 2 are ready.

### Actions
Follow all instructions from **3B_CodeOptimiser.prompt.md**:

**Step 0 — Backup:**
1. Create a backup of the feature file before optimization.

**Precondition Splitting (Mandatory):**
1. Identify all precondition steps matching trigger patterns.
2. Split into atomic Gherkin steps (one action per step).
3. Group API steps before UI steps.
4. **Auto-approve** splits that follow the atomic step pattern — do NOT wait for user approval.

**Step Mapping (Scenario-by-Scenario):**
1. Initialize analysis — count scenarios, create tracking list.
2. For each scenario:
   a. Understand the test objective.
   b. Search API feature files first (Priority 1), then UI feature files (Priority 2).
   c. Categorize each step: ✅ Exact Match / ⚠️ Partial Match / ❌ No Match.
   d. **Auto-approve and replace** exact matches — do NOT wait for user approval.
   e. **Auto-select** the best partial match option based on framework pattern alignment.
   f. Collect missing steps (❌) — do NOT modify feature file for these.
   g. Proceed immediately to the next scenario after completing each one.
3. After ALL scenarios analyzed, create `steps-to-implement-[featureName]-[timestamp].md` listing unique missing steps.

### Exit Criteria
- ✅ Backup created.
- ✅ Preconditions split into atomic steps.
- ✅ All existing step definitions mapped and replaced.
- ✅ Missing steps documented in markdown file.
- ✅ Feature file follows framework patterns.

### Self-Certification
Verify backup exists. Run a final count of mapped vs missing steps. Confirm no original test steps were lost during mapping.

### Handoff
Pass the **mapped feature file** and **steps-to-implement file** to Phase 4.

---

## Phase 4: Step Definition Generation (4_StepDefinitionGenerator)

### Trigger
- Mapped feature file from Phase 3 is ready.
- Steps-to-implement file available as reference.

### Actions
Follow all instructions from **4_StepDefinitionGenerator.prompt.md**:
1. Run the Cucumber BDD generator to identify all undefined/missing step definitions.
2. Search the entire codebase for similar existing step definitions to avoid duplicates.
3. Check if matching **action methods** already exist for each missing step.
4. **If action methods are missing**: Note the missing methods and proceed to **Phase 5** first. Return to Phase 4 after Phase 5 completes.
5. Generate new step definitions following framework naming conventions and patterns.
6. Ensure proper parameter typing (string, number, DataTable, etc.).
7. Validate: no duplicates, correct pattern matching, correct imports.

### Exit Criteria
- ✅ All feature steps have corresponding step definitions.
- ✅ No duplicate step definitions in codebase.
- ✅ Follows framework conventions.

### Dependency Loop
If missing action methods are detected:
```
Phase 4 (detects missing methods) → Phase 5 → Phase 6 (if locators needed) → back to Phase 4
```

### Self-Certification
Run the Cucumber BDD generator to confirm zero missing step definitions. Search the codebase to verify no duplicate step patterns.

### Handoff
Pass list of any newly created step definitions to Phase 5 (if not already completed).

---

## Phase 5: Action Method Generation (5_ActionMethodGenerator)

### Trigger
- Step definitions from Phase 4 reference action methods that don't exist, OR
- Phase 4 completed and new action methods are expected.

### Actions
Follow all instructions from **5_ActionMethodGenerator.prompt.md**:
1. Understand the required action/operation from the feature steps and step definitions.
2. Search the entire codebase for similar existing action methods.
3. Review existing action method files to understand project patterns.
4. Verify required locators exist — if missing, flag them for Phase 6.
5. Generate new action methods following Single Responsibility Principle.
6. Use proper TypeScript typing for all parameters and return values.
7. Do NOT modify any existing action methods.

### Exit Criteria
- ✅ All required action methods created.
- ✅ No duplicate methods in codebase.
- ✅ Proper error handling and TypeScript types.
- ✅ Missing locators flagged for Phase 6.

### Self-Certification
Verify all required action methods exist by tracing from step definitions to action method calls. Confirm no duplicates by searching the codebase.

### Handoff
Pass the **list of missing locators** (if any) to Phase 6.

---

## Phase 6: Page Object / Locator Generation (6_PageObjectGenerator)

### Trigger
- Phase 5 identified missing locators, OR
- Action methods reference locators that don't exist.

### Actions
Follow all instructions from **6_PageObjectGenerator.prompt.md**, with autonomous handling:
1. **Autonomously acquire DOM structure** — use Playwright MCP server to navigate to the application and inspect elements. Do NOT pause to ask the user for DOM.
2. Search the entire codebase for existing locators to avoid duplicates.
3. Review existing locator file organization and naming patterns.
4. Generate new locators using `aria-label` or `data-ths` attributes.
5. Ensure each locator is unique, resilient, and follows Playwright best practices.

### Exit Criteria
- ✅ All required locators created in appropriate page object files.
- ✅ No duplicate locators in codebase.
- ✅ Locators are unique and resilient to minor UI changes.

### Self-Certification
Verify all flagged missing locators from Phase 5 now exist. Search for duplicate locator definitions across page object files.

### Handoff
If Phase 4 was paused due to missing action methods/locators, **return to Phase 4** now.
Otherwise, proceed to Phase 7.

---

## Phase 7: Test Healing (7_Healer)

### Trigger
- All step definitions, action methods, and locators are in place.

### Actions
Follow all instructions from **7_Healer.prompt.md**:
1. Execute the feature file and observe results.
2. If execution is stuck at any step for more than 3 minutes, take a screenshot and analyze.
3. Identify failure reasons from error logs and screenshots:
   - Incorrect locators → update locators.
   - Outdated action methods → refine action methods.
4. Re-run the scenario to validate fixes.
5. **Iterate** until the entire scenario passes without failures.
6. Do NOT create new action methods or locators — only refine existing ones.
7. Do NOT remove any steps or requirements from the feature file.

### Exit Criteria
- ✅ All scenarios in the feature file pass.
- ✅ No steps removed or requirements deviated.
- ✅ Code refined, not rewritten.

### Self-Certification
Confirm all scenarios pass by reviewing the final test execution output. Verify no steps or requirements were removed by comparing against the original feature file from Phase 1 backup.

---

## Orchestrator Agent Completion Criteria

The pipeline is complete when ALL of the following are true:

✅ ADO test cases extracted to CSV (Phase 1)
✅ Feature file(s) generated from CSV (Phase 1)
✅ Scenarios optimized for flow and grouping (Phase 2)
✅ Steps mapped to existing framework definitions (Phase 3)
✅ All step definitions implemented (Phase 4)
✅ All action methods created (Phase 5)
✅ All locators created (Phase 6)
✅ All test scenarios execute and pass (Phase 7)
✅ No duplicate implementations across the codebase
✅ Code follows framework conventions throughout
✅ Every phase self-certified before handoff

---

## Error Recovery

| Error Type | Action |
|---|---|
| Phase fails with error | Analyze the error, attempt auto-fix (max 3 retries), then STOP and report if unresolvable |
| ADO API call fails | STOP and report — user must verify URL and PAT token (initial trigger data) |
| CSV test case count mismatch | STOP and report the discrepancy with details |
| Missing action methods in Phase 4 | Jump to Phase 5 → Phase 6 → return to Phase 4 |
| Missing locators in Phase 5 | Jump to Phase 6 → return to Phase 5 |
| Test failures in Phase 7 | Iterate healing (max reasonable attempts), then report if unresolvable |

---

## Context to Carry Across Phases

- **ADO link** and **PAT token** (from user input — initial trigger only)
- **CSV file path** (created in Phase 1)
- **Feature file path(s)** (created in Phase 1)
- **Backup file paths** (created in Phase 2 & 3)
- **Steps-to-implement file** (created in Phase 3)
- **Missing step definitions list** (from Phase 3/4)
- **Missing action methods list** (from Phase 4)
- **Missing locators list** (from Phase 5)
- **Autonomous decisions log** (tracked for traceability)

---

## Usage

Provide the **ADO test plan link** and **PAT token** to begin the pipeline. The orchestrator agent will execute all phases autonomously, self-certifying each phase and making decisions independently. No further user input is required after the initial trigger.
```
