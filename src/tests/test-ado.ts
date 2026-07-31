import { getWorkItem, saveToFile } from "../utils/ado-fetch";

function extractWorkItemId(url: string): string {
  const match = url.match(/workitems\/edit\/(\d+)/);
  if (!match) throw new Error("Invalid ADO URL");
  return match[1];
}

(async () => {
  const adoUrl = process.argv[2];

  if (!adoUrl) {
    throw new Error("Please provide ADO URL");
  }

  const workItemId = extractWorkItemId(adoUrl);

  console.log("Fetching ADO:", workItemId);

  const data = await getWorkItem(workItemId);

  await saveToFile(data, workItemId);
})();
