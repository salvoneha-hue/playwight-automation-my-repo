import fs from "fs";
import path from "path";

// Get reports folder path
const reportsDir = path.join(process.cwd(), "reports");

// Output file
const mergedFile = path.join(reportsDir, "cucumber-report.json");

// Get all JSON files except final merged file
const files = fs
  .readdirSync(reportsDir)
  .filter((file) => file.endsWith(".json") && file !== "cucumber-report.json");

let mergedData: any[] = [];

// If no files found
if (files.length === 0) {
  console.warn("No JSON files found to merge.");
}

// Loop through all JSON files
files.forEach((file) => {
  const filePath = path.join(reportsDir, file);

  try {
    const fileContent = fs.readFileSync(filePath, "utf-8");

    if (!fileContent.trim()) {
      console.warn(`Skipping empty file: ${file}`);
      return;
    }

    const data = JSON.parse(fileContent);

    console.log(`Merging file: ${file}`);

    // Merge arrays (Cucumber JSON is array)
    mergedData = mergedData.concat(data);
  } catch (error) {
    console.warn(`Skipping invalid JSON file: ${file}`);
  }
});

// Write final merged file
fs.writeFileSync(mergedFile, JSON.stringify(mergedData, null, 2));

console.log("\nMerged report created successfully: cucumber-report.json");
