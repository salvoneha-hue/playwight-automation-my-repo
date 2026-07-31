import dotenv from "dotenv";
dotenv.config({ path: ".env.qa" });
import fs from "fs";
import path from "path";

import axios from "axios";

import {
  extractRegressionRequirement,
  extractSingleTestCase,
} from "./extract-regression-testcase";

const ORG = "apps-its-us-deloitte";
const PROJECT = "Salesforce-Immigration";

const PAT = process.env.ADO_PAT;

if (!PAT) {
  throw new Error("ADO_PAT missing in .env");
}

const testPlanId = process.argv[2];
const suiteId = process.argv[3];

if (!testPlanId || !suiteId) {
  throw new Error("Please provide testPlanId and suiteId");
}

const auth = Buffer.from(`:${PAT}`).toString("base64");

/*
========================================================
Get all suite items
(requirements OR direct testcases)
========================================================
*/

async function getSuiteItems(suiteId: string) {
  console.log(`Fetching suite items from suite: ${suiteId}`);

  const url =
    `https://dev.azure.com/${ORG}/${PROJECT}` +
    `/_apis/testplan/Plans/${testPlanId}` +
    `/Suites/${suiteId}/testcase` +
    `?api-version=7.1`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  return response.data.value || [];
}

/*
========================================================
Main orchestration flow
========================================================
*/

async function extractSuiteRequirements() {
  console.log("");
  console.log("==================================");
  console.log("Suite Extraction Started");
  console.log("==================================");
  console.log("");

  const suiteItems = await getSuiteItems(suiteId);

  console.log(`Found ${suiteItems.length} suite items`);

  console.log("");
  const extractedTestCases: Array<{
    testCaseId: string;
    title: string;
    steps: Array<{
      step: string;
      expected: string;
    }>;
  }> = [];

  //   Handle BOTH:
  //   1. Requirement/User Story based suites
  //   2. Direct testcase suites

  for (const item of suiteItems) {
    // ADO suite API returns "workItem"

    const workItem = item.workItem;

    const itemId = workItem?.id?.toString();

    const itemTitle = workItem?.name || "";

    console.log("----------------------------------");
    console.log(`Processing Item: ${itemId}`);
    console.log(`Title: ${itemTitle}`);

    // Detect whether item is:
    // 1. Requirement/User Story
    // 2. Direct Test Case

    const isRequirement =
      itemTitle.startsWith("US") || itemTitle.startsWith("User Story");

    if (isRequirement) {
      console.log("Detected Requirement/UserStory");

      await extractRegressionRequirement(itemId);
    } else {
      console.log("Detected Direct Testcase");

      // Direct testcase extraction
      const extracted = await extractSingleTestCase(itemId);

      // Store extracted testcase
      extractedTestCases.push(extracted);

      console.log("");
      console.log("Extracted Testcase:");
      console.log(extracted.testCaseId);
    }

    console.log("");
  }

  // Create consolidated suite JSON

  const finalJson = {
    testPlanId,
    suiteId,
    testCases: extractedTestCases,
  };

  const outputDir = path.join(process.cwd(), "src", "test-data", "regression");

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, {
      recursive: true,
    });
  }

  const outputPath = path.join(outputDir, `${suiteId}.json`);

  fs.writeFileSync(outputPath, JSON.stringify(finalJson, null, 2));

  console.log("");
  console.log("Suite JSON created at:");
  console.log(outputPath);
  console.log("");

  console.log("==================================");
  console.log("Suite Extraction Completed");
  console.log("==================================");
}

/*
========================================================
Execution
========================================================
*/

extractSuiteRequirements().catch((error) => {
  console.error("");
  console.error("Suite extraction failed");
  console.error(error);
});
