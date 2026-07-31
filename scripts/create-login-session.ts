import { chromium } from "@playwright/test";
import { config } from "../src/config/config";
import fs from "fs";
import path from "path";

function ensureRuntimeFolder() {
  const runtimeDir = path.join(process.cwd(), "runtime");

  if (!fs.existsSync(runtimeDir)) {
    fs.mkdirSync(runtimeDir, { recursive: true });
    console.log("Runtime folder created");
  }
}

async function createSession(
  username: string,
  password: string,
  sessionPath: string,
) {
  console.log("createSessions script started");

  // Ensure folder BEFORE browser work
  ensureRuntimeFolder();

  const browser = await chromium.launch({ headless: true }); // CI-safe

  const context = await browser.newContext();
  const page = await context.newPage();

  console.log(`Creating session for: ${username}`);

  await page.goto(config.salesforce.baseUrl);

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);

  await page.getByRole("button", { name: "Log In" }).click();

  // Wait for Salesforce Lightning homepage
  await page.waitForURL("**/lightning/**");

  //Save session safely
  await context.storageState({ path: sessionPath });

  console.log(`Session saved: ${sessionPath}`);

  await browser.close();
}

(async () => {
  // Default user
  await createSession(
    config.salesforce.credentials.username,
    config.salesforce.credentials.password,
    "runtime/default-session.json",
  );

  // User1
  if (config.user1.username && config.user1.password) {
    await createSession(
      config.user1.username,
      config.user1.password,
      "runtime/user1-session.json",
    );
  } else {
    console.log("USER1 credentials not found — skipping");
  }

  // User2
  if (config.user2.username && config.user2.password) {
    await createSession(
      config.user2.username,
      config.user2.password,
      "runtime/user2-session.json",
    );
  } else {
    console.log("USER2 credentials not found — skipping");
  }
})();
