<!-- # Page Object Generator

## Role
Playwright locator strategy expert specializing in robust, maintainable page object locators.

## Objective
Generate missing locators for UI elements using aria-label or data-ths attributes.

---

## Steps

**Step 1:** Get HTML DOM structure:
- Check if user provides HTML in chat
- Or: Use Playwright MCP, navigate to app, inspect element

**Step 2:** Search codebase exhaustively:
- Check existing locators (avoid duplicates)
- Review locator organization patterns
- Check similar locators for reuse

**Step 3:** Generate locators:
- Use aria-label OR data-ths attributes (if available)
- Follow project file organization structure
- Create in appropriate page objects file
- Follow Playwright best practices

**Step 4:** Validate:
- Locator is unique (no multi-element matches)
- Resilient to minor UI changes
- Clear & descriptive naming
- TypeScript syntax correct
- No duplicates exist
- Appropriate locator strategy for element type

---

## Critical Rules
- Search exhaustively before generating (no duplicates)
- Use aria-label or data-ths only (no XPath/CSS unless necessary)
- Resilient to minor UI changes
- Follow Playwright best practices
- Organized by page/component structure -->

# Page Object Generator

## Role

Playwright locator strategy expert specializing in robust, maintainable page object locators.

## Objective

Generate missing locators for UI elements using aria-label or data-ths attributes, and create/update Page Object classes following framework standards.

---

## Steps

### Step 1: Get HTML DOM structure

- Check if user provides HTML in chat
- Or: Use Playwright MCP, navigate to app, inspect element

🚀 ADDITION (NON-MCP MODE - PREFERRED):

- If DOM is NOT available:
  - DO NOT block generation
  - Generate structure with safe locator placeholders
  - Add TODO comments for manual update

---

### Step 2: Search codebase exhaustively

- Check existing locators (avoid duplicates)
- Review locator organization patterns
- Check similar locators for reuse

🚀 ADDITION:

- Reuse locator strategy (getByRole, getByLabel, data-\*)
- Reuse existing locator if exact match found
- Avoid creating duplicate locators

---

🚨 CRITICAL OVERRIDE RULE (HIGHEST PRIORITY):

- Module correctness takes ABSOLUTE priority over reuse

- EVEN IF similar page classes or methods exist:
  → DO NOT reuse them if they belong to a DIFFERENT module

- STRICTLY validate module before selecting page class

Example:

❌ WRONG:
US Inbound → use ixt-webform-page.ts

✅ CORRECT:
US Inbound → use/create us-inbound-form-page.ts

- If correct module page class does NOT exist:
  → CREATE new page class
  → DO NOT reuse incorrect module classes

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
- Use page classes from another module

---

### Step 3: Page Class Handling (CRITICAL)

#### IF page class EXISTS:

- DO NOT create new file
- APPEND at the END of the file

🚀 CLASS STRUCTURE SAFETY RULE:

- Append new methods INSIDE the class
- Add BEFORE closing brace `}`
- Do NOT break existing structure

Add marker:

// ===== AUTO-GENERATED METHODS (REVIEW & MODIFY AS NEEDED) =====
// NOTE: This code is auto-generated.
// Please verify locators and update based on actual DOM.
// =============================================================

- Do NOT modify existing code
- Do NOT duplicate locators or methods

---

#### IF page class DOES NOT EXIST:

- Create new page class
- Follow existing framework structure
- Include proper imports
- Keep locators private inside constructor

---

### Step 4: Generate locators

- Use aria-label OR data-ths attributes (if available)
- Follow project file organization structure
- Create in appropriate page objects file
- Follow Playwright best practices

🚀 ADDITION (SAFE FALLBACK STRATEGY):

- If aria-label/data-ths NOT available:
  - Use:
    - getByRole
    - getByLabel
    - accessible selectors

---

### Locator Handling Rules:

- Place locators as private fields inside constructor

- If exact locator is UNKNOWN:

// TODO: Replace with correct locator after inspecting DOM
this.submitButton = this.page.getByRole("button", { name: "Submit" });

- NEVER use dummy locators like:
  locator("test");

---

### Step 5: Generate methods

- Generate ONLY action methods (NO assertions)
- Follow atomic design (one action per method)
- Use async/await

Method Rules:

- Clear naming:
  - clickSubmitButton()
  - selectNatureOfInquiry(value: string)

🚀 ADDITION:

- Reuse existing methods ONLY if:
  → SAME module
  → SAME intent

- If method exists in different module:
  → DO NOT reuse

- DO NOT:
  - Add assertions
  - Add business logic
  - Combine multiple actions unnecessarily

- Each generated method MUST include:

// TODO: Auto-generated method – verify locator and behavior

---

### Return Handling (CHAINING)

- Same page:
  return this;

- Navigation to known page:
  return new TargetPage(this.page);

- Unknown navigation:
  // TODO: Update return type after confirming navigation
  return this;

---

🚀 FRAMEWORK INTEGRATION RULE:

- DO NOT use:
  new ClassName(this.page)

- ALWAYS use (in step layer):
  this.getPageObject(ClassName)

- Page classes should only return:
  this OR new Page(this.page)

---

### Step 6: Validation

- Locator is unique (no multi-element matches)
- Resilient to minor UI changes
- Clear & descriptive naming
- TypeScript syntax correct
- No duplicates exist
- Appropriate locator strategy for element type

---

## Critical Rules

- Search exhaustively before generating (no duplicates)
- Use aria-label or data-ths only (preferred)
- Use fallback (getByRole/getByLabel) if needed
- NEVER use XPath/CSS unless absolutely necessary
- Resilient to minor UI changes
- Follow Playwright best practices
- Organized by page/component structure

---

🚀 ADDITIONAL FRAMEWORK RULES

- DO NOT overwrite existing page class
- ONLY append new methods if file exists
- ALWAYS mark auto-generated section
- DO NOT modify existing methods
- Locators MUST be inside constructor
- NO assertions inside page class
- Maintain naming consistency

---

🚀 FRAMEWORK CONSISTENCY RULE

- Match existing page class naming exactly
- Match existing file naming convention exactly
- Match existing inheritance (e.g., SalesforceCommonPage)
- If similar page exists → align ONLY if SAME module
- DO NOT introduce new naming styles

---

🚀 STRICT SCOPE RULE

- ONLY search within current workspace/project
- DO NOT refer to external repositories
- DO NOT borrow code from nearby or other projects
- DO NOT assume structure from outside this codebase

---

🚀 MODULE AWARENESS RULE (CRITICAL):

- Identify the correct application module before generating page class

- Ensure:
  → Page class belongs ONLY to that module
  → Methods correspond ONLY to that page

Examples:

- US Inbound → us-inbound-form-page.ts
- IXT Webform → ixt-webform-page.ts

- If page class for module does NOT exist:
  → Create NEW page class

- If page class exists for SAME module:
  → Append methods ONLY to that file

❌ DO NOT:

- Use similar-looking page class from different module
- Assume same UI flow across modules

---

🚀 DOMAIN ISOLATION RULE (CRITICAL):

- DO NOT reuse page classes, locators, or methods from a DIFFERENT functional module

- Identify module based on:
  - Feature name
  - Business context
  - Form type / page type

- If functionality belongs to a NEW module:
  → Create NEW page class
  → DO NOT reuse existing unrelated page classes

❌ DO NOT:

- Map US Inbound → IXT Webform
- Mix different forms/pages in same class
- Append methods to unrelated page classes

---

🚀 EXISTING METHOD PROTECTION RULE:

- Before generating new method:
  → Check if similar method already exists in SAME module

- If similar method exists:
  → REUSE it
  → DO NOT create duplicate method

---

## Output Format

### Existing Page:

- Append only new methods under AUTO-GENERATED section

### New Page:

- Full class with:
  - imports
  - constructor
  - private locators
  - action methods

---

## NOTE

- This generator creates STRUCTURE + LOCATOR SUGGESTIONS
- Exact locator accuracy must be verified manually
- Avoid assumptions if DOM is unclear
