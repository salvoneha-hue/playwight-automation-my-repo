import { execSync, ExecException } from "child_process";
import fs from "fs";
import path from "path";

console.log("\n=== DEBUG: All npm_config variables ===");
console.log("npm_config_name:", process.env.npm_config_name);
console.log("npm_config_name (type):", typeof process.env.npm_config_name);
console.log(
  "npm_config_name (raw):",
  JSON.stringify(process.env.npm_config_name),
);
console.log("\n=== DEBUG: Other relevant env vars ===");
console.log("FEATURES:", process.env.FEATURES);
console.log("TAGS:", process.env.TAGS);
console.log("npm_config_argv:", process.env.npm_config_argv);
console.log("=====================================\n");

const shardIndex = Number(process.env.SHARD_INDEX);
const totalShards = Number(process.env.TOTAL_SHARDS);

// optional feature filter
const featureFilter = process.env.FEATURES || process.env.npm_config_name;

// Get tags - with option to override or clear
let tags = process.env.TAGS || "";

// If running a single feature and no explicit tags provided, don't use tags
if (featureFilter && !process.env.TAGS) {
  console.log("Running single feature without tag filter");
  tags = "";
}

if (isNaN(shardIndex) || isNaN(totalShards)) {
  console.error("SHARD_INDEX or TOTAL_SHARDS not defined.");
  process.exit(1);
}

const featuresDir = path.join(process.cwd(), "src/features");

// Check if features directory exists
if (!fs.existsSync(featuresDir)) {
  console.error(`Features directory not found: ${featuresDir}`);
  process.exit(1);
}

// read all features
let featureFiles = fs
  .readdirSync(featuresDir)
  .filter((file) => file.endsWith(".feature"))
  .sort();

if (featureFiles.length === 0) {
  console.error("No feature files found in src/features/");
  process.exit(1);
}

// FEATURE FILTER
if (featureFilter) {
  const selected = featureFilter.split(",").map((f) => f.trim());
  featureFiles = featureFiles.filter((file) => selected.includes(file));

  if (featureFiles.length === 0) {
    console.error(`No matching feature files found for: ${featureFilter}`);
    console.log("Available feature files:", featureFiles);
    process.exit(1);
  }

  console.log(`Filtered to specific features: ${featureFiles.join(", ")}`);
}

const totalFeatures = featureFiles.length;
const chunkSize = Math.ceil(totalFeatures / totalShards);

const start = shardIndex * chunkSize;
const end = Math.min(start + chunkSize, totalFeatures);

const shardFeatures = featureFiles.slice(start, end);

if (shardFeatures.length === 0) {
  console.log(`No features assigned to shard ${shardIndex}`);
  process.exit(0);
}

const featurePaths = shardFeatures
  .map((file) => `src/features/${file}`)
  .join(" ");

console.log(`\n=== Shard ${shardIndex} Information ===`);
console.log(`Features running:`);
shardFeatures.forEach((f) => console.log(`  - ${f}`));
console.log(`Tags filter: ${tags || "None"}`);
console.log(`===============================\n`);

// Build command with proper tag handling
let command = `npx cucumber-js ${featurePaths}`;

// Only add tags if they're provided
if (tags && tags.trim() !== "") {
  // Handle multiple tags properly
  const tagArray = tags.split(",").map((t) => t.trim());
  const tagFormatted = tagArray.map((t) => `--tags "${t}"`).join(" ");
  command += ` ${tagFormatted}`;
}

const parallel = process.env.PARALLEL || "2";
command += ` --parallel ${parallel} --require-module ts-node/register --require src/run-cucumber.ts --format progress --format json:reports/cucumber-report-${shardIndex}.json`;

console.log("Running command:");
console.log(command);
console.log("\n");

try {
  execSync(command, {
    stdio: "inherit",
    shell: "cmd.exe",
    env: {
      ...process.env,
      // Ensure these are passed to the child process
      SHARD_INDEX: String(shardIndex),
      TOTAL_SHARDS: String(totalShards),
    },
  });
} catch (error: any) {
  // Type assertion as any for error object
  // Handle the error properly
  if (error && typeof error === "object") {
    if ("status" in error) {
      console.error(`Test execution failed with status: ${error.status}`);
    } else if ("message" in error) {
      console.error("Test execution failed:", error.message);
    } else {
      console.error("Test execution failed with unknown error:", error);
    }
  } else {
    console.error("Test execution failed:", String(error));
  }
  process.exit(1);
}
