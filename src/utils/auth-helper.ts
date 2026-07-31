import { chromium } from "@playwright/test";
import { config } from "../config/config";
import fs from "node:fs";
import path from "node:path";
 
type SalesforceOrg = "immigration" | "usg";
 
export async function regenerateSession(
  sessionFile: string,
  org: SalesforceOrg = "immigration",
): Promise<void> {
  const lockFile = `runtime/${org}-session.lock`;
 
  const lockDir = path.dirname(lockFile);
  if (!fs.existsSync(lockDir)) {
    fs.mkdirSync(lockDir, { recursive: true });
  }
 
  // Select org configuration
  const sfConfig =
    org === "usg"
      ? {
          baseUrl: config.salesforce.usg.baseUrl,
          username: config.salesforce.usg.username,
          password: config.salesforce.usg.password,
        }
      : {
          baseUrl: config.salesforce.baseUrl,
          username: config.salesforce.credentials.username,
          password: config.salesforce.credentials.password,
        };
 
  // Wait if another worker is regenerating same org session
  while (fs.existsSync(lockFile)) {
    console.log(
      `${org.toUpperCase()} session regeneration already in progress. Waiting...`,
    );
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
 
  // Create lock
  fs.writeFileSync(lockFile, "LOCK");
 
  try {
    console.log(`Creating fresh ${org.toUpperCase()} Salesforce session...`);
 
    const browser = await chromium.launch({
      headless: config.browser.headless,
    });
 
    const context = await browser.newContext();
 
    const page = await context.newPage();
 
    await page.goto(sfConfig.baseUrl);
 
    console.log("Current URL after goto:", page.url());
 
    await page.screenshot({
      path: `login-debug-${org}.png`,
      fullPage: true,
    });
 
    await page.getByLabel("Username").fill(sfConfig.username);
 
    await page.getByRole("button", { name: "Log In" }).click();
 
    await page.getByLabel("Password").fill(sfConfig.password);
 
    await page.getByRole("button", { name: "Log In" }).click();
 
    await page.waitForURL("**/lightning/**", {
      timeout: 60000,
    });
 
    // Ensure runtime folder exists
    const dir = path.dirname(sessionFile);
 
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`Created missing folder: ${dir}`);
    }
 
    // Save storage state
    await context.storageState({
      path: sessionFile,
    });
 
    await browser.close();
 
    console.log(
      `${org.toUpperCase()} session successfully saved: ${sessionFile}`,
    );
  } catch (error) {
    console.error(`${org.toUpperCase()} session regeneration failed:`, error);
    throw error;
  } finally {
    if (fs.existsSync(lockFile)) {
      fs.unlinkSync(lockFile);
    }
  }
}
 