import { Reporter } from "../src/support/reporter";

try {
  Reporter.generateReport();
  console.log("HTML report generated successfully!");
} catch (error) {
  console.error("Failed to generate HTML report:", error);
}
