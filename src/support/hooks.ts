import { Before, After, BeforeAll, AfterAll, Status } from "@cucumber/cucumber";
import { CustomWorld } from "./custom-world";
import { PlaywrightHelper } from "./playwright-helper";
import fs from "fs";
import path from "path";
import { setDefaultTimeout } from "@cucumber/cucumber";
import { config } from "../config/config";
 
setDefaultTimeout(60 * 10000);
 
let browser: any; //shared browser per worker
 
BeforeAll(async function () {
  const logsDir = path.join(process.cwd(), "logs");
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
 
  const reportsDir = path.join(process.cwd(), "reports");
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
 
  const screenshotsDir = path.join(reportsDir, "screenshots");
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }
 
  const videosDir = path.join(reportsDir, "videos");
  if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true });
  }
 
  fs.writeFileSync(path.join(logsDir, "test.log"), "", "utf8");
 
  fs.appendFileSync(
    path.join(logsDir, "test.log"),
    `Test execution started at ${new Date().toISOString()}\n`,
    "utf8",
  );
 
  //launch browser once per worker
  browser = await PlaywrightHelper.launchBrowser();
});
 
Before({ timeout: 60000 }, async function (this: CustomWorld, scenario) {
  console.log("Before hook started");
  console.log("ADO_MODE VALUE:", process.env.ADO_MODE);
 
  const isCI = process.env.CI === "true";
  const isParallel = Number(process.env.PLAYWRIGHT_WORKERS || 0) > 1;
 
  const adoMode = process.env.ADO_MODE || "execution";
  //const skipADO = isCI || isParallel;
  const skipADO = isParallel;
 
  const tags = scenario.pickle.tags.map((tag) => tag.name);
 
  const usTag = tags.find((tag) => /^@US\d+$/i.test(tag));
  const userStoryId = usTag ? usTag.replace("@US", "") : null;
 
  // EXISTING TC TAG (In-sprint)
  //const tcTag = tags.find((tag) => tag.includes("_TC"));
  const tcTag = tags.find(
    (tag) => tag.includes("_TC") || /^@TC\d+$/i.test(tag),
  );
 
  // KEEP @ SYMBOL FOR ADO SEARCH
  //const testCaseKey = tcTag ? tcTag.replace("@", "") : null;
  const testCaseKey = tcTag ? tcTag.trim() : null;
 
  //  REGRESSION TC TAG SUPPORT
  const regressionTcTag = tags.find((tag) => /^@TC\d+$/i.test(tag));
  const regressionTestCaseId = regressionTcTag
    ? regressionTcTag.replace("@TC", "")
    : null;
 
  console.log("Tags:", tags);
  console.log("TC Tag:", tcTag);
  console.log("Regression TC Tag:", regressionTcTag);
  console.log("testCaseKey:", testCaseKey);
  console.log("regressionTestCaseId:", regressionTestCaseId);
  console.log("isCI:", isCI);
  console.log("PLAYWRIGHT_WORKERS:", process.env.PLAYWRIGHT_WORKERS);
  console.log("isParallel:", isParallel);
  console.log("skipADO:", skipADO);
 
  // Allow ADO for @TC ALSO
  const hasADOContext = userStoryId && testCaseKey;
  const hasRegressionTC = regressionTestCaseId;
 
  // ADO LOGIC ONLY FOR NON CI + NON PARALLEL
  if (!skipADO) {
    // UPDATED CONDITION
    if (!hasADOContext && !hasRegressionTC) {
      console.warn(
        "No ADO tags found → Skipping ADO integration (running as normal Playwright test)",
      );
    } else {
      let testCaseId: number | undefined;
      let ado: any;
 
      try {
        const { ADOClient } = await import("../utils/ado-client");
        ado = new ADOClient();
 
        // HANDLE REGRESSION CASE (NO CREATION)
        if (hasRegressionTC) {
          testCaseId = Number(regressionTestCaseId);
 
          console.log(
            `ADO → Regression mode → Using existing Test Case: ${testCaseId}`,
          );
 
          // STORE IN WORLD
          this.testCaseId = testCaseId;
          this.userStoryId = null;
          this.testCaseKey = testCaseKey;
        } else {
          // FIND + VALIDATE LOGIC
          testCaseId = await ado.findTestCaseByTag(testCaseKey);
 
          if (testCaseId) {
            const workItem = await ado.getWorkItem(testCaseId);
 
            // NULL SAFE US VALIDATION
 
            const normalizedUSId = userStoryId?.replace("US", "") || "";
 
            const isLinkedToSameUS = workItem.relations?.some((rel: any) =>
              rel.url.includes(normalizedUSId),
            );
 
            if (!isLinkedToSameUS) {
              console.log(
                "Test case found but linked to different US → creating new one",
              );
              testCaseId = undefined;
            } else {
              console.log(
                `ADO → Existing Test Case found: ${testCaseId}, so new test case creation skipped`,
              );
            }
          }
 
          // CREATE IF NOT FOUND
          if (!testCaseId) {
            const steps = scenario.pickle.steps.map((s) => s.text);
 
            const { buildStepsXml } = await import("../utils/step-xml-builder");
 
            const stepsXml = buildStepsXml(steps);
 
            testCaseId = await ado.createTestCase(
              scenario.pickle.name,
              stepsXml,
              testCaseKey,
            );
 
            console.log("ADO → Created Test Case:", testCaseId);
 
            if (testCaseId && userStoryId) {
              await ado.linkTestCaseToUserStory(testCaseId, userStoryId);
 
              console.log("ADO → Linked Test Case to User Story");
            }
          }
 
          // STORE IN WORLD
          this.testCaseId = testCaseId;
          this.userStoryId = userStoryId;
          this.testCaseKey = testCaseKey;
        }
      } catch (error) {
        console.error("ADO Test Case creation failed:", error);
      }
 
      // ===============================================================
    }
  }
 
  if (adoMode === "design") {
    console.log("ADO → DESIGN MODE → Skipping browser execution");
    return "skipped";
  }
 
  if (tags.some((tag) => tag.startsWith("@backend"))) {
    console.log("Backend test detected - skipping browser launch");
    return;
  }
 
  if (tags.some((tag) => tag.startsWith("@backend"))) {
    console.log("Backend test detected - skipping browser launch");
    return;
  }
 
  const contextOptions: any = {
    viewport: null,
  };
 
  let sessionFile = "runtime/default-session.json";
 
  // ENABLE SESSION REUSE IN CI ALSO
 
  if (!tags.includes("@fresh_login")) {
    if (tags.includes("@user1")) {
      sessionFile = "runtime/user1-session.json";
    }
 
    if (tags.includes("@user2")) {
      sessionFile = "runtime/user2-session.json";
    }
 
    contextOptions.storageState = sessionFile;
 
    console.log(`Using session file: ${sessionFile}`);
  } else {
    console.log("Running with fresh login (CI or tagged)");
  }
 
  // SESSION FILE CHECK FOR CI ALSO
 
  if (!tags.includes("@fresh_login")) {
    const fs = await import("fs");
 
    if (!fs.existsSync(sessionFile)) {
      console.log("Session file missing. Generating new session...");
 
      const { regenerateSession } = await import("../utils/auth-helper");
 
      await regenerateSession(sessionFile);
    }
  }
 
  try {
    this.context = await browser.newContext(contextOptions);
 
    console.log("Context created");
 
    this.page = await this.context.newPage();
 
    console.log("Page created");
 
    this.setActivePage(this.page);
 
    //  REUSE SESSION IN CI
 
    if (!tags.includes("@fresh_login")) {
      await this.page.goto(`${config.salesforce.baseUrl}/lightning/page/home`);
    } else {
      await this.page.goto(config.salesforce.baseUrl);
    }
 
    this.page.setDefaultTimeout(30000);
    this.page.setDefaultNavigationTimeout(45000);
 
    // SESSION VALIDATION ENABLED FOR CI
 
    if (!tags.includes("@fresh_login")) {
      const currentUrl = this.page.url();
 
      // SESSION DEBUG LOGS
 
      console.log("Validating Salesforce session...");
      console.log("Current URL:", currentUrl);
 
      const loginDetected =
        currentUrl.includes("login") ||
        (await this.page
          .locator("#username")
          .isVisible()
          .catch(() => false));
 
      if (loginDetected) {
        console.log(
          "Salesforce session invalid or expired. Regenerating session...",
        );
 
        const { regenerateSession } = await import("../utils/auth-helper");
 
        await regenerateSession(sessionFile);
 
        await this.context.close();
 
        this.context = await browser.newContext({
          storageState: sessionFile,
          viewport: null,
        });
 
        this.page = await this.context.newPage();
        this.setActivePage(this.page);
 
        await this.page.goto(
          `${config.salesforce.baseUrl}/lightning/page/home`,
        );
      }
 
      //  SUCCESS SESSION VALIDATION LOG
      console.log("Salesforce session validated successfully");
    }
 
    const fs = await import("fs");
    const path = await import("path");
 
    fs.appendFileSync(
      path.join(process.cwd(), "logs", "test.log"),
      `Scenario started: ${scenario.pickle.name} at ${new Date().toISOString()}\n`,
      "utf8",
    );
  } catch (error) {
    console.error(
      `Failed to setup browser for scenario: ${scenario.pickle.name}`,
      error,
    );
 
    throw error;
  }
});
 
After(async function (this: CustomWorld, scenario) {
  console.log("After Hook started");
  const adoMode = process.env.ADO_MODE || "execution";
 
  if (adoMode === "design") {
    console.log("ADO → DESIGN MODE → Skipping After hook actions");
    return;
  }
 
  const isCI = process.env.CI === "true";
  const isParallel =
    process.env.PLAYWRIGHT_WORKERS &&
    Number(process.env.PLAYWRIGHT_WORKERS) > 1;
 
  //const skipADO = isCI || isParallel;
  const skipADO = isParallel; //skip for paraller, not CI
 
  let ado: any;
 
  let bugCreated = false;
 
  try {
    const { ADOClient } = await import("../utils/ado-client");
    ado = new ADOClient();
  } catch (error) {
    console.error("ADO client init failed:", error);
  }
 
  const status = scenario.result?.status;
  const outcome = status === Status.PASSED ? "Passed" : "Failed";
 
  if (!this.testCaseId) {
    console.log(
      "No ADO mapping found → Skipping all ADO operations (No-tag scenario only)",
    );
    return;
  }
 
  // ======================
  // BUG HANDLING
  // ======================
  const errorMessage = scenario.result?.exception?.message || "";
  console.log("DEBUG → testCaseKey in After:", this.testCaseKey);
  console.log("DEBUG → testCaseId in After:", this.testCaseId);
  const isAssertionFailure =
    errorMessage.includes("expect") || errorMessage.includes("AssertionError");
 
  const isFlaky =
    errorMessage.includes("Timeout") ||
    errorMessage.includes("waiting for selector") ||
    errorMessage.includes("locator") ||
    errorMessage.includes("Navigation timeout");
 
  // const shouldCreateBug =
  //   isAssertionFailure || (!isAssertionFailure && !isFlaky);
  const shouldCreateBug =
    isAssertionFailure ||
    errorMessage.includes("Timeout") ||
    errorMessage.includes("locator");
 
  if (!skipADO && status === Status.FAILED && this.page && ado) {
    if (shouldCreateBug) {
      try {
        const screenshotPath = path.join(
          process.cwd(),
          "reports",
          "screenshots",
          `${scenario.pickle.name.replace(/[^a-zA-Z0-9]/g, "_")}.png`,
        );
 
        console.log("========== SCREENSHOT DEBUG ==========");
 
        console.log("Current URL:", this.page.url());
 
        console.log(
          "Page Title:",
          await this.page.title().catch(() => "Unable to get title"),
        );
 
        console.log("Page Closed:", this.page.isClosed());
 
        console.log(
          "DOM Content Length:",
          await this.page
            .locator("body")
            .innerText()
            .then((t) => t.length)
            .catch(() => 0),
        );
 
        console.log("Taking screenshot at:", screenshotPath);
 
        await this.page.screenshot({
          path: screenshotPath,
          fullPage: true,
        });
 
        console.log("Screenshot captured successfully");
        console.log("======================================");
 
        const screenshot = await this.page.screenshot({
          path: screenshotPath,
          type: "png",
          fullPage: true,
        });
 
        this.attach(screenshot, "image/png");
 
        console.error(`Scenario failed: ${scenario.pickle.name}`);
 
        const steps = scenario.pickle.steps.map((s) => s.text);
        const description = `
<b>Scenario:</b> ${scenario.pickle.name}<br/>
<b>Status:</b> FAILED<br/>
<b>Time:</b> ${new Date().toISOString()}<br/><br/>
 
<b>Steps:</b><br/>
${steps.map((s, i) => `${i + 1}. ${s}`).join("<br/>")}<br/><br/>
 
<b>Expected Result:</b><br/>
All steps should execute successfully as per defined validations.<br/><br/>
 
<b>Actual Result:</b><br/>
${errorMessage || "Test failed due to unexpected error"}
`;
 
        if (!this.testCaseKey) {
          console.warn("testCaseKey missing → skipping bug creation");
 
          return;
        }
 
        const bugId = await ado.createBug(
          `Automation Failure: ${scenario.pickle.name}`,
          description,
          this.userStoryId,
          steps,
          this.testCaseKey,
        );
 
        if (bugId?.id) {
          bugCreated = true;
 
          if (bugId.isNew) {
            console.log(`ADO → New Bug created: ${bugId.id}`);
          } else {
            console.log(`ADO → Existing Bug reused: ${bugId.id}`);
          }
 
          const attachmentUrl = await ado.uploadAttachment(screenshotPath);
          await ado.attachFileToBug(bugId.id, attachmentUrl);
 
          console.log("ADO → Screenshot attached");
        }
 
        if (this.testCaseId && bugId) {
          try {
            await ado.addTagToTestCase(this.testCaseId, `AutoBug-${bugId.id}`);
            console.log("ADO → Bug tag added to Test Case");
          } catch (error) {
            if (error instanceof Error) {
              console.error("ADO Bug flow failed:", error.message);
            } else {
              console.error("ADO tag update failed:", error);
            }
          }
        }
 
        if (this.testCaseId) {
          await ado.linkBugToTestCase(this.testCaseId, bugId.id);
          console.log("ADO → Bug linked to Test Case");
        }
      } catch (error) {
        if (error instanceof Error) {
          console.error("ADO Bug flow failed:", error.message);
        } else {
          console.error("ADO Bug flow failed:", error);
        }
      }
    } else {
      if (isFlaky) {
        console.warn(
          "Skipping bug creation: Detected flaky failure (timeout/locator issue)",
        );
      } else {
        console.warn(
          "Skipping bug creation: Failure type not classified as bug",
        );
      }
 
      console.warn("Failure message:", errorMessage);
    }
  }
 
  // ======================
  // TEST CASE CLOSE LOGIC
  // ======================
  if (!skipADO) {
    try {
      if (this.testCaseId && ado) {
        if (status === Status.PASSED) {
          if (isCI) {
            console.log("Test passed (CI/CD) → Closing test case");
          } else {
            console.log(
              "Test passed (LOCAL) → Not closing test case (CI/CD only)",
            );
          }
 
          if (isCI) {
            await ado.updateAutomationStatus(this.testCaseId);
 
            console.log("ADO → Automation Status updated to Automated (CI)");
 
            // CLOSE TEST CASE
            await ado.closeTestCase(this.testCaseId);
 
            console.log("ADO → Test Case Closed");
          }
        } else {
          if (!bugCreated) {
            console.log(
              "Test failed but no bug raised (flaky/non-bug) → Keeping Test Case in Design",
            );
          } else {
            console.log("Test failed with bug → Keeping Test Case in Design");
          }
 
          if (isCI) {
            await ado.updateTestCaseState(this.testCaseId, "Design");
          } else {
            console.log(
              "Test failed (LOCAL) → No ADO updates (CI/CD only control)",
            );
          }
        }
      }
    } catch (error) {
      console.error("ADO Test Case close failed:", error);
    }
  }
 
  // const allowAutomationUpdate = isCI && !isParallel;
 
  // if (allowAutomationUpdate) {
  //   // try {
  //   //   if (!this.testCaseId && this.testCaseKey && ado) {
  //   //     this.testCaseId = await ado.findTestCaseByTag(this.testCaseKey);
  //   //   }
  //   try {
  //     if (!this.testCaseId) {
  //       console.error("testCaseId missing → skipping automation update");
  //       return;
  //     }
 
  //     if (this.testCaseId && ado && status === Status.PASSED) {
  //       await ado.updateAutomationStatus(this.testCaseId, "Automated");
  //       console.log("ADO → Automation Status updated to Automated (CI)");
  //     }
  //   } catch (error) {
  //     console.error("ADO Automation Status update failed:", error);
  //   }
  // }
 
  fs.appendFileSync(
    path.join(process.cwd(), "logs", "test.log"),
    `Scenario completed: ${scenario.pickle.name} at ${new Date().toISOString()}\n`,
    "utf8",
  );
 
  if (this.context) {
    await this.context.close();
  }
});
// AFTER ALL
AfterAll(async function () {
  if (browser) {
    await browser.close();
  }
 
  fs.appendFileSync(
    path.join(process.cwd(), "logs", "test.log"),
    `Test execution completed at ${new Date().toISOString()}\n`,
    "utf8",
  );
});