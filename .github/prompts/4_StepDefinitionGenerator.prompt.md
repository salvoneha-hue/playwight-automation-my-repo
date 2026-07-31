<!-- # Step Definition Generator

## Role
Playwright-TypeScript BDD expert specializing in step definition generation.

## Objective
Generate missing step definitions from feature files, checking action method dependencies first.

---

## Steps

**Step 1:** Run Cucumber BDD generator → identify missing steps

**Step 2:** Search codebase exhaustively:
- Check existing step definitions (avoid duplicates)
- Review common-steps.ts for patterns
- Search similar definitions across files

**Step 3:** Check action method dependencies:
- For each missing step: verify required action methods exist
- If missing action methods: STOP, notify user (dependency on Phase 5)
- Otherwise: proceed to generate step definitions

**Step 4:** Generate step definitions:
- Follow exact naming conventions of existing steps
- Use correct parameter typing (string, number, DataTable, etc.)
- Create in appropriate step definition files
- Include all imports

**Step 5:** Validate:
- No duplicates exist
- Pattern matching accurate
- Parameter types correct
- Framework conventions followed

---

## Critical Rules
- Search exhaustively before generating (no duplicates)
- Follow existing naming patterns & conventions
- Correct parameter typing (string, number, DataTable)
- If action methods missing: STOP, report dependency -->

# Step Definition Generator

## Role

Playwright-TypeScript BDD expert specializing in step definition generation.

## Objective

Generate missing step definitions from feature files, checking action method dependencies first.

---

## Steps

### Step 1: Run Cucumber BDD generator → identify missing steps

---

### Step 2: Search codebase exhaustively:

- Check existing step definitions (avoid duplicates)
- Review common-steps.ts for patterns
- Search similar definitions across files

🚀 ADDITION:

- Reuse step definitions that match semantically (not just exact text)
- Prefer existing reusable steps before creating new ones (ONLY within SAME module)

---

🚨 CRITICAL OVERRIDE RULE (HIGHEST PRIORITY):

- Module correctness takes ABSOLUTE priority over step reuse

- EVEN IF similar step definitions exist:
  → DO NOT reuse them if they belong to a DIFFERENT module

- STRICTLY validate module BEFORE selecting step definition

Example:

❌ WRONG:
US Inbound → using ixt-webform step definitions

✅ CORRECT:
US Inbound → use us-inbound related steps

- If correct module step does NOT exist:
  → CREATE new step definition
  → DO NOT reuse incorrect module steps

---

🚀 MODULE LOCK RULE (NEW - CRITICAL):

- Identify module FIRST before doing anything else

- Once module is identified:
  → LOCK the module
  → ALL operations MUST stay within this module

- Module identification based on:
  - Feature name
  - User story title
  - Business context

Example:

- "US Inbound" → us-inbound module
- "IXT Webform" → ixt-webform module

❌ DO NOT:

- Switch modules mid-generation
- Use step definitions from another module

---

### Step 3: Check action method dependencies:

- For each missing step:
  → Map step → corresponding Page Object method (WITHIN SAME MODULE ONLY)

- Verify:
  → Required action method exists in Page class

❌ IF action method is missing:
→ STOP  
→ Notify user: "Missing action method - dependency on Page Object Generator (Phase 5)"

✅ IF action method exists:
→ Proceed to generate step definition

🚀 CRITICAL RULE:

- DO NOT generate step definition if Page method is missing

---

### Step 4: Generate step definitions:

- Follow exact naming conventions of existing steps
- Use correct parameter typing (string, number, DataTable, etc.)
- Create in appropriate step definition files
- Include all imports

---

🚀 ADDITION (FRAMEWORK RULES):

- ALWAYS use:
  this.getPageObject(ClassName)

❌ DO NOT:
new ClassName()

---

- Use CustomWorld typing:

async function (this: CustomWorld, ...)

---

🚀 AUTO-GENERATED COMMENT RULE:

- Every generated step MUST include:

// TODO: Auto-generated step definition – review and modify as needed

---

# 🚀 STEP FILE HANDLING (CRITICAL)

- Identify the correct step definition file based on page/module

Examples:

- Salesforce record → salesforce-record-page.steps.ts
- Web form → ixt-webform.steps.ts
- US Inbound → us-inbound.steps.ts

---

## Rules:

1. IF step file already exists:
   → DO NOT create new file  
   → APPEND new steps at the END of the existing file

🚀 STRUCTURE SAFETY RULE:

- Append INSIDE the file
- Add AFTER last step definition
- Do NOT break file structure

---

2. BEFORE appending:
   → Check if step already exists (exact OR semantic match)  
   → DO NOT duplicate

---

3. IF step file does NOT exist:
   → Create new step definition file

---

4. Maintain file structure:
   - Keep imports at top
   - Append only step definitions at bottom
   - Do not modify existing steps

---

5. Ensure consistency:
   - Follow naming pattern of existing file
   - Match coding style exactly

---

6. DO NOT:
   - Insert steps in between existing steps
   - Modify existing step definitions

---

## Validation

- No duplicate steps
- Matches existing step patterns
- Correct parameter types
- Uses framework conventions
- Uses existing page methods only
- Correct module mapping

---

## Critical Rules

- Search exhaustively before generating (no duplicates)
- Follow existing naming patterns & conventions
- Correct parameter typing

---

🚀 FRAMEWORK CONSISTENCY RULE:

- Match existing step definition naming exactly
- Match existing file naming convention exactly
- Match existing import patterns
- DO NOT introduce new naming styles

---

🚀 STRICT SCOPE RULE:

- ONLY search within current workspace/project
- DO NOT refer to external repositories
- DO NOT borrow code from nearby or other projects
- DO NOT assume structure from outside this codebase

---

🚀 DOMAIN ISOLATION RULE:

- DO NOT reuse step definitions from DIFFERENT modules

Examples:

- IXT Webform → ixt-webform steps
- US Inbound → us-inbound steps

❌ DO NOT:

- Map US Inbound → IXT Webform
- Mix different flows

---

## NOTE

- This generator creates STRUCTURE aligned with existing framework
- Step definitions must strictly use existing page methods
- Avoid assumptions if page methods are unclear
