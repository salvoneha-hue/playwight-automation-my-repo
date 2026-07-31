import fs from "fs/promises";
import path from "path";

export class RuntimeDataUtil {
  static async saveInquiryNumber(
    type: "ixt" | "usinbound",
    key: string,
    inquiryNumber: string,
  ): Promise<void> {
    const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_");

    const dir = path.join(process.cwd(), "runtime", type);
    const filePath = path.join(dir, `${safeKey}.json`);

    const data = { inquiry: inquiryNumber };

    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");

    console.log(`[Runtime] Saved ${inquiryNumber} → ${filePath}`);
  }

  static async readInquiryNumber(
    type: "ixt" | "usinbound",
    key: string,
  ): Promise<string> {
    const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_");

    const filePath = path.join(
      process.cwd(),
      "runtime",
      type,
      `${safeKey}.json`,
    );

    const raw = await fs.readFile(filePath, "utf-8");
    const json = JSON.parse(raw);

    if (!json.inquiry) {
      throw new Error(`No inquiry found for ${type} → ${key}`);
    }

    console.log(`[Runtime] Read ${json.inquiry} ← ${filePath}`);

    return json.inquiry;
  }
}
