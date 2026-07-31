import dotenv from "dotenv";
import path from "node:path";
import { getEnv, getOptionalEnv } from "../utils/env";
// Determine environment
const envName = process.env.ENV || "qa";
 
if (envName === "prod") {
  throw new Error("Production execution is blocked.");
}
const envPath = path.resolve(process.cwd(), `.env.${envName.toLowerCase()}`);
console.log("ENV =", process.env.ENV);
console.log("Loading env file:", envPath);
 
// Load .env ONLY for local (not CI)
if (!process.env.CI) {
  dotenv.config({
    path: path.resolve(process.cwd(), `.env.${envName.toLowerCase()}`),
  });
}
 
export const config = {
  salesforce: {
    baseUrl: getEnv("BASE_URL"),
 
    credentials: {
      username: getEnv("APP_USERNAME"),
      password: getEnv("APP_PASSWORD"),
    },
    usg: {
      baseUrl: process.env.USG_BASE_URL!,
      username: process.env.USG_USERNAME!,
      password: process.env.USG_PASSWORD!,
    },
 
    // OAuth config for REST API calls
    oauth: {
      tokenUrl: getOptionalEnv("SF_TOKEN_URL"),
      clientId: getOptionalEnv("SF_CLIENT_ID"),
      clientSecret: getOptionalEnv("SF_CLIENT_SECRET"),
      grantType: getOptionalEnv("SF_GRANT_TYPE"),
    },
  },
 
  user1: {
    username: process.env.USER1_USERNAME || "",
    password: process.env.USER1_PASSWORD || "",
  },
 
  user2: {
    username: process.env.USER2_USERNAME || "",
    password: process.env.USER2_PASSWORD || "",
  },
  // Outlook Config
  outlook: {
    url: process.env.OUTLOOK_URL!,
    username: process.env.OUTLOOK_EMAIL!,
    password: process.env.OUTLOOK_PASSWORD!,
  },
 
  // Browser Config
  browser: {
    headless: process.env.CI === "true",
    slowMo: Number.parseInt(process.env.SLOW_MO || "50", 10),
    timeout: Number.parseInt(process.env.TIMEOUT || "30000", 10),
  },
  evlform: {
    evlFormUrl:
      "https://deloitteimmigration--qa.sandbox.my.site.com/internal/s/evlform",
  },
 
  test: {
    timeout: Number.parseInt(process.env.TEST_TIMEOUT || "60000", 10),
  },
 
  testData: {
    projectName: process.env.PROJECT_NAME || "Test Engagement",
    projectDescription:
      process.env.PROJECT_DESCRIPTION || "Test Project Description",
    clientName: process.env.CLIENT_NAME || "Test Client",
  },
};