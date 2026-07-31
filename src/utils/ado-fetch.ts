/**
 * MCP Tool: getWorkItem
 * Fetches ADO work item using PAT
 */
import axios from "axios";
import fs from "fs";
import path from "path";

const configPath = path.join(__dirname, "..", "config", "ado-config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

export async function getWorkItem(workItemId: string) {
  const url = `${config.orgUrl}/${config.project}/_apis/wit/workitems/${workItemId}?api-version=7.0`;

  const response = await axios.get(url, {
    auth: {
      username: "",
      password: config.patToken,
    },
  });
  console.log("FULL RESPONSE", JSON.stringify(response.data, null, 2));
  const fields = response.data.fields;

  return {
    title: fields["System.Title"],
    description: stripHtml(fields["System.Description"] || ""),
    acceptanceCriteria: stripHtml(
      fields["Microsoft.VSTS.Common.AcceptanceCriteria"] || "",
    ),
  };
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ") // remove HTML tags
    .replace(/&nbsp;/g, " ") // remove nbsp
    .replace(/\s+/g, " ") // clean spaces
    .trim();
}

export function saveToFile(data: any, workItemId: string) {
  const folderPath = path.join("src", "test-data");
  if (!fs.existsSync(folderPath)) {
    console.log("📁 test-data folder not found. Creating...");
    fs.mkdirSync(folderPath, { recursive: true });
  }
  const filePath = path.join(folderPath, `userStory-${workItemId}.json`);

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

  console.log("ADO data saved to:", filePath);
}
