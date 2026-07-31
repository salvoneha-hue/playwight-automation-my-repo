import dotenv from "dotenv";
dotenv.config({ path: ".env.qa" });

import axios from "axios";
import fs from "fs";
import path from "path";
import { XMLParser } from "fast-xml-parser";

const ORG = "apps-its-us-deloitte";
const PROJECT = "Salesforce-Immigration";

const PAT = process.env.ADO_PAT;

if (!PAT) {
  throw new Error("ADO_PAT missing in .env");
}

const requirementId = process.argv[2];

if (!requirementId) {
  throw new Error("Please provide requirement id");
}

const auth = Buffer.from(`:${PAT}`).toString("base64");

async function getLinkedTestCases(requirementId: string): Promise<string[]> {
  const url =
    `https://dev.azure.com/${ORG}/${PROJECT}` +
    `/_apis/wit/workitems/${requirementId}` +
    `?$expand=relations&api-version=7.1`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  const relations = response.data.relations || [];

  const testCaseIds: string[] = [];

  for (const relation of relations) {
    if (relation.rel === "Microsoft.VSTS.Common.TestedBy-Forward") {
      const urlParts = relation.url.split("/");

      const id = urlParts[urlParts.length - 1];

      testCaseIds.push(id);
    }
  }

  return testCaseIds;
}

export async function extractSingleTestCase(childTestCaseId: string) {
  console.log(`Extracting testcase: ${childTestCaseId}`);

  const url =
    `https://dev.azure.com/${ORG}/${PROJECT}` +
    `/_apis/wit/workitems/${childTestCaseId}` +
    `?api-version=7.1`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  const fields = response.data.fields;

  const title = fields["System.Title"] || "";

  const rawSteps = fields["Microsoft.VSTS.TCM.Steps"] || "";

  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
  });

  const parsedSteps = parser.parse(rawSteps);

  const steps: Array<{
    step: string;
    expected: string;
  }> = [];

  const stepList = parsedSteps?.steps?.step || [];

  const normalizedSteps = Array.isArray(stepList) ? stepList : [stepList];

  for (const item of normalizedSteps) {
    const parameterizedString = item.parameterizedString;

    let actionText = "";
    let expectedText = "";

    if (Array.isArray(parameterizedString)) {
      actionText = parameterizedString[0]?.["#text"] || "";

      expectedText = parameterizedString[1]?.["#text"] || "";
    }

    steps.push({
      step: cleanText(actionText),
      expected: cleanText(expectedText),
    });
  }

  return {
    testCaseId: childTestCaseId,
    title,
    steps,
  };
}

export async function extractRegressionRequirement(requirementId: string) {
  console.log(`Resolving linked testcases for: ${requirementId}`);

  const linkedTestCases = await getLinkedTestCases(requirementId);

  console.log(`Found ${linkedTestCases.length} linked testcases`);

  const extractedTestCases: Array<{
    testCaseId: string;
    title: string;
    steps: Array<{
      step: string;
      expected: string;
    }>;
  }> = [];

  for (const childTestCaseId of linkedTestCases) {
    const extracted = await extractSingleTestCase(childTestCaseId);

    extractedTestCases.push(extracted);
  }

  const finalJson = {
    requirementId,
    testCases: extractedTestCases,
  };

  const outputDir = path.join(process.cwd(), "src", "test-data", "regression");

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, {
      recursive: true,
    });
  }

  const outputPath = path.join(outputDir, `${requirementId}.json`);

  fs.writeFileSync(outputPath, JSON.stringify(finalJson, null, 2));

  console.log("");
  console.log("Extraction completed");
  console.log("JSON created at:");
  console.log(outputPath);
}

function cleanText(text: string): string {
  return (
    text

      // Decode HTML entities
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")

      // Remove REAL html tags only
      .replace(/<\/?[a-z][^>]*>/gi, "")

      // Normalize spaces
      .replace(/\s+/g, " ")
      .trim()
  );
}

extractRegressionRequirement(requirementId).catch((error) => {
  console.error("Extraction failed");
  console.error(error);
});
