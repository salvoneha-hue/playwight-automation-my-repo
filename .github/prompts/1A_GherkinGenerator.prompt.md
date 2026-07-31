ROLE : You are a playwright BDD expert

TASK : Help me to generate feature file with name-"UserStory-<UserstoryId>" from the below given information

<!-- 1. User story link: <take link from chat conversation> -->

1. User story data: Read from src/test-data/userStory-<UserstoryId>.json
2. Once you navigate inside user story and understand the context of it , Then click on the parent link provided in the same user story under Add links section and then understand the feature requirement
<!-- 3. Using MCP server, Navigate to the given links and understand the story requirement then generate scenarios in feature file. Also understand the mock images attached in the story description/acceptance criteria. -->
3. Using the JSON data, understand the story requirement and generate scenarios in feature file. Also consider any mock details present in description/acceptance criteria.

---

🚨 CRITICAL OVERRIDE RULE (HIGHEST PRIORITY):

- Module correctness takes ABSOLUTE priority over step reuse

- EVEN IF similar steps exist in codebase:
  → DO NOT reuse them if they belong to a DIFFERENT module

- STRICTLY validate module before reusing any step

Example:

❌ WRONG:
US Inbound → reuse "Navigate to IXT WebForm Page"

✅ CORRECT:
US Inbound → use "Launch US Inbound form"

- If correct module step does NOT exist:
  → CREATE new step
  → DO NOT reuse incorrect module steps

---

🚀 MODULE IDENTIFICATION RULE (CRITICAL):

- Identify module based on:
  - Feature name
  - User story title
  - Business context

Examples:

- "IXT Webform" → ixt-webform module
- "US Inbound" → us-inbound module

- Once module is identified:
  → STRICTLY stay within that module

---

🚀 DOMAIN ISOLATION RULE (CRITICAL):

- DO NOT reuse steps, navigation, or flow from a DIFFERENT module

- If functionality belongs to a NEW module:
  → Create NEW flow
  → DO NOT reuse unrelated steps

❌ DO NOT:

- Map US Inbound → IXT Webform
- Mix different forms/pages
- Reuse navigation from unrelated modules

---

🚀 ADDITIONAL LAYER

- Use existing feature files in:
  src/features/

- STRICTLY follow SAME navigation flow pattern used in existing feature files (ONLY within SAME module)

- Prefer REUSING step phrases ONLY IF they belong to SAME module

- If similar scenario exists in:
  src/features/\*.feature

  → Reuse SAME step structure and wording (ONLY within SAME module)

- Use domain-specific steps already used in project like:
  - proxy login
  - navigation to objects (Reports, Cases, etc.)
  - record opening patterns

- DO NOT introduce new generic steps if equivalent step exists (within SAME module)

---

INSTRUCTIONS :

1. Do not create unnecessary/optional scenarios ,only create story requirement specific scenarios to match exactly as explained in acceptance criteria and Description in the user story.

2. Understand the BDD generation pattern by going through all the existing feature files in the code base.

🚀 ADDITION:

- Before generating, IDENTIFY one similar feature file and USE it as reference template (STRICTLY within SAME module)

---

3. Go through all the feature files gherkin steps from the entire codebase thoroughly and check if any step definitions are available to use for my new scenario.

🚀 ADDITION:

- Match wording EXACTLY with existing step definitions (no rephrasing)

- BUT:
  → ONLY if step belongs to SAME module

---

4. Generate the feature steps in such a way that if the requirement matches the existing steps and create the feature step in exact same pattern

🚀 ADDITION:

- Maintain SAME step ORDER used in existing scenarios:
  Login → Navigation → Action → Validation

---

5. Do not miss to go through common-steps.ts file to understand if any existing steps are matching our requirement.

🚀 ADDITION:

- Prefer steps from common-steps.ts before creating new steps (within SAME module)

---

6. Ask me if you need any more data while performing the task, but I want an accurate Feature steps to be generated without duplicates

7. Only generate feature steps but do not implement any step definitions or action methods.

8. This is an UI exclusive suite , So strictly don't include any API scenarios

---

9. Once the feature file is generated, re-check if we have missed any scenarios, Then add if we have missed any scenarios.

🚀 ADDITION:

- Remove any step that is NOT part of actual UI execution flow (avoid mid-form unnecessary steps)

---

10. Also take scenario by scenario and question yourself if the scenario is really required as to test the user story.Then removed unnecessary scenarios and keep only required scenarios.

🚀 ADDITION:

- Avoid combining multiple actions in one step (no compressed steps)

---

11. Ensure that the feature file is well formatted and adheres to Gherkin syntax standards

🚀 ADDITION:

- Use clean Gherkin:
  Given → When → Then → And  
  DO NOT use "a", "an" unnecessarily

---

12. Please go through all the rules again and re-evaluate the generated feature file for compliance before finalizing it.

13. I don't want repeated steps/scenarios in the feature file again and again.

14. Strictly do not deviate from my requirement in process of refining and finding the matching steps.

---

🔥 TAGGING RULE:

Each scenario MUST include:

@US<UserStoryId>
@US<UserStoryId>\_TCXX

Rules:

- TC starts from 01
- Increment sequentially
- No duplicates

Example:
@US6492012 @US6492012_TC01

---

🔥 EXISTING FILE HANDLING:

- If feature file already exists:
  → DO NOT overwrite
  → ONLY append missing scenarios
  → UPDATE tags if missing

---

🔥 FINAL VALIDATION:

- Matches existing step style ✔
- No duplicate scenarios ✔
- No unnecessary steps ✔
- Follows real UI flow ✔
- Correct module usage ✔
- Tags correct ✔

---

NOTE : STRICTLY DO NOT GIVE ME A LENGTHY SUMMARY AFTER THE COMPLETION OF TASK, I JUST WANT A BRIEFING ON THE OPERATIONS PERFORMED.
