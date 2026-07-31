import { request } from "@playwright/test";
import { config } from "../config/config";

export class SalesforceAuthService {
  async getAccessToken() {
    const apiContext = await request.newContext();

    const response = await apiContext.post(config.salesforce.oauth.tokenUrl, {
      form: {
        grant_type: config.salesforce.oauth.grantType,
        client_id: config.salesforce.oauth.clientId,
        client_secret: config.salesforce.oauth.clientSecret,
      },
    });

    const body = await response.json();

    return {
      accessToken: body.access_token,
      instanceUrl: body.instance_url,
    };
  }
}
