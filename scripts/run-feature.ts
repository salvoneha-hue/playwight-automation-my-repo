// scripts/run-feature.ts
import { execSync } from "child_process";

function getFeatureNameFromArgs(): string | undefined {
  // 1) npm config: npm run ... --name=demo or npm run ... -- demo (rare)
  if (process.env.npm_config_name) return process.env.npm_config_name;

  // 2) CLI args passed to this script (ts-node ... args)
  // process.argv: [node, ts-node, scriptPath, ...userArgs]
  const raw = process.argv.slice(2);

  // try common patterns in order:
  for (const a of raw) {
    if (!a) continue;
    // --name=demo-login
    if (a.startsWith("--name=")) return a.split("=", 2)[1];
    // --name demo-login (two-arg style) -> handled by following step (non-dash)
    // plain token: demo-login
    if (!a.startsWith("-")) return a;
    // --demo-login (dash-only passed) -> accept it by stripping leading dashes
    if (a.startsWith("--")) return a.replace(/^-+/, "");
  }

  return undefined;
}

const name = getFeatureNameFromArgs();

if (!name) {
  console.error("❌ Missing feature name.");
  console.error("Usage:");
  console.error("  npm run test:feature-file -- demo-login");
  console.error("  npm run test:feature-file -- --name=demo-login");
  console.error("  npx cucumber-js src/features/demo-login.feature ...");
  process.exit(1);
}

const featurePath = `src/features/${name}.feature`;
console.log(`🚀 Running feature: ${featurePath}`);

const cmd = `npx cucumber-js ${featurePath} --require-module ts-node/register --require src/run-cucumber.ts --format @cucumber/pretty-formatter`;

// run and pipe stdout/stderr
execSync(cmd, { stdio: "inherit" });
