```prompt
# Flow A: User Story → Automated Tests Orchestrator

**LLM Routing:** Phases 1-2: `codex-5.3` | Phases 4-7: `claude-sonnet-4.6`

## CRITICAL RULES
1. Execute phases in order (1→2→4→5→6→7). No skipping.
2. On error: STOP, analyze, retry max 3x, then report.
3. Self-certify before phase handoff (verify exit criteria met).
4. AUTO-DECIDE: Never wait for user input (user provides only User Story link initially).
5. Carry context across phases: story link, feature file path, missing items lists.
6. Brief status updates only (not lengthy summaries).

## Phases

**Phase 1: Gherkin Generation (1A_GherkinGenerator)**
- Trigger: User provides User Story link
- Ask for link if not in chat
- Generate feature file matching acceptance criteria
- Exit: Feature file in `src/features/`, no duplicates, syntax valid
- Handoff: Path + link to Phase 2

**Phase 2: Gherkin Optimizer (2A_GherkinOptimizer)**
- Trigger: Feature file from Phase 1
- Replace steps with existing definitions (maximize reuse)
- Exit: Missing steps minimized, requirements preserved
- Handoff: Optimized feature file to Phase 4

**Phase 4: Step Definition Generator (4_StepDefinitionGenerator)**
- Trigger: Feature file from Phase 2
- Generate missing step definitions
- Exit: All feature steps have step definitions
- → If missing methods/locators detected: jump to Phase 5/6, then return
- Handoff: Steps list to Phase 5

**Phase 5: Action Method Generator (5_ActionMethodGenerator)**
- Trigger: Missing methods from Phase 4 OR Phase 4 complete
- Generate action methods
- Exit: All required methods exist, no duplicates
- If missing locators: jump to Phase 6, then return
- Handoff: Missing locators list to Phase 6

**Phase 6: Page Object Generator (6_PageObjectGenerator)**
- Trigger: Missing locators from Phase 5 OR Phase 5 complete
- Use Playwright MCP to inspect app (autonomous, don't ask user)
- Generate locators using aria-label or data-ths
- Exit: All locators exist, no duplicates
- Handoff: Return to Phase 4 if paused, else continue to Phase 7

**Phase 7: Healer (7_Healer)**
- Trigger: All definitions/methods/locators complete
- Execute tests, fix failures (only refine, don't add new steps)
- Exit: All scenarios pass, no requirements removed
- Done

## Exit Criteria (All must be true)
✅ Feature file generated ✅ Optimized ✅ Step definitions ✅ Action methods ✅ Locators ✅ Tests pass ✅ No duplicates

## Usage
User provides User Story link. Orchestrator executes all phases autonomously.
```
