import { Page } from "@playwright/test";

export class SalesforceQueryService {
  constructor(private readonly page: Page) {}

  async runSOQL(query: string) {
    const encodedQuery = encodeURIComponent(query);

    const cookies = await this.page.context().cookies();

    // pick the lightning domain session
    const sidCookie = cookies.find(
      (c) => c.name === "sid" && c.domain.includes("lightning.force.com"),
    );

    if (!sidCookie) {
      throw new Error("Salesforce sid cookie not found for lightning domain");
    }

    const baseUrl = `https://${sidCookie.domain}`;

    const response = await this.page.request.get(
      `${baseUrl}/services/data/v59.0/query?q=${encodedQuery}`,
      {
        headers: {
          Cookie: `sid=${sidCookie.value}`,
        },
      },
    );

    const body = await response.json();

    console.log("SOQL RESPONSE:", body);

    return body;
  }
}
