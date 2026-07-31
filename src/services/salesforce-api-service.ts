import { request } from "@playwright/test";

export class SalesforceApiService {
  async runSOQL(query: string, token: string, instanceUrl: string) {
    const encodedQuery = encodeURIComponent(query);

    const apiContext = await request.newContext({
      baseURL: instanceUrl,
      extraHTTPHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });

    const response = await apiContext.get(
      `/services/data/v59.0/query?q=${encodedQuery}`,
    );

    return await response.json();
  }

  async callRest(endpoint: string, token: string, instanceUrl: string) {
    const apiContext = await request.newContext({
      baseURL: instanceUrl,
      extraHTTPHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });

    const response = await apiContext.get(endpoint);

    return await response.json();
  }
}
