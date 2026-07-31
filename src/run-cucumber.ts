import { execSync } from "child_process";
import { Reporter } from "./support/reporter";
import minimist from "minimist";
import fs from "fs";
import path from "path";
import { config } from "./config/config";

// Parse command line arguments
const argv = minimist(process.argv.slice(2));
const tags = argv.tags ? `--tags "${argv.tags}"` : "";
const feature = argv.feature || "";
const browser = argv.browser || "chromium";
const headless = argv.headless !== "false" ? "true" : "false";

// Environment variables for the test
process.env.BROWSER = browser;
process.env.HEADLESS = headless;

try {
  // Create directories if they don't exist
  ["logs", "reports", "reports/screenshots", "reports/videos"].forEach(
    (dir) => {
      const dirPath = path.join(process.cwd(), dir);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }
    },
  );

  // Display test configuration
  console.log("=== Test Run Information ===");
  console.log(`Browser: ${browser}`);
  console.log(`Headless Mode: ${config.browser.headless}`);
  console.log(`Base URL: ${config.salesforce.baseUrl}`);
  console.log("===========================");

  // REPORT HANDLING
  process.on("exit", () => {
    try {
      const isParallel = process.env.PARALLEL === "true";
      const isCI = process.env.CI === "true";
      const isShard = process.env.SHARD_INDEX !== undefined;

      if (isCI) {
        console.log(
          "CI mode detected → Skipping HTML report generation (pipeline will handle).",
        );
        return;
      }

      if (isParallel) {
        console.log(
          "Parallel mode detected → Skipping HTML report generation.",
        );
        return;
      }

      if (isShard) {
        console.log(
          "Shard execution detected → Skipping HTML report generation (merge job will handle).",
        );
        return;
      }

      // Local Sequential → Generate HTML
      Reporter.generateReport();
      console.log("\nHTML Report generated successfully!");
    } catch (error) {
      console.error("Error generating report:", error);
    }
  });
} catch (error) {
  console.error("\nTest execution failed with error:", error);

  console.error("\n=== Troubleshooting Tips ===");
  console.error(
    "1. Check if the URL is accessible: " +
      (process.env.BASE_URL || config.salesforce.baseUrl),
  );
  console.error("2. Verify your network connection");
  console.error("3. Check authentication or environment configuration issues");
  console.error("4. Try running with UI mode: npm run test:ui");
  console.error("5. Verify locators match the application's HTML");
  console.error("===========================\n");

  process.exit(1);
}
