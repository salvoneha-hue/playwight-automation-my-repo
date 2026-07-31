import fs from "fs";
import path from "path";

export async function readUserFromTestData(key: string): Promise<string> {
  // project root (folder where you run `npx playwright test`)
  const projectRoot = process.cwd();

  // full path to src/test-data/users.json
  const usersPath = path.join(projectRoot, "src", "test-data", "users.json");

  let usersJson: any;

  try {
    // read file as text
    const raw = fs.readFileSync(usersPath, "utf8");
    // convert JSON string -> JS object
    usersJson = JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `Failed to read users.json at ${usersPath}: ${String(err)}`
    );
  }

  // support both { users: {...} } and flat {...}
  const usersNode = usersJson?.users ?? usersJson;

  if (
    usersNode &&
    typeof usersNode === "object" &&
    Object.prototype.hasOwnProperty.call(usersNode, key)
  ) {
    return String(usersNode[key]);
  }

  // clear error if key missing
  throw new Error(
    `Key "${key}" not found under "users" in users.json. Available keys: ${Object.keys(
      usersNode || {}
    ).join(", ")}`
  );
}
