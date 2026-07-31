import reporter from "cucumber-html-reporter";
import path from "node:path";

class Reporter {
  static generateReport(): void {
    try {
      // Generate HTML report
      const options: reporter.Options = {
        theme: "bootstrap",
        jsonFile: path.join(process.cwd(), "reports", "cucumber-report.json"),
        output: path.join(
          process.cwd(),
          "reports",
          "cucumber-html-report.html",
        ),
        reportSuiteAsScenarios: true,
        launchReport: false,
        //HTML report may not display them properly unless your reporter config includes
        storeScreenshots: true,
        screenshotsDirectory: "reports/screenshots",
        metadata: {
          "App Version": "1.0.0",
          "Test Environment": process.env.NODE_ENV || "development",
          Browser: process.env.BROWSER || "Chrome",
          Platform: process.platform,
          Executed: "Local",
        },
      };

      reporter.generate(options);
    } catch (error) {
      console.error("Error generating report:", error);
    }
  }
}

export { Reporter };
