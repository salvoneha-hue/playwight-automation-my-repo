import { Given, When, Then } from "@cucumber/cucumber";
import { CustomWorld } from "../support/custom-world";
import { proxyLogin } from "src/flows/auth.flows";
import { SalesforceHomePage } from "@pages/salesforce-home-page";
import { SalesforceCommonPage } from "@pages/salesforce-common-page";
import { expect } from "@playwright/test";
import { loginToSalesforce } from "../flows/auth.flows";
import { SalesforceAuthService } from "../services/salesforce-auth-service";
import { SalesforceApiService } from "../services/salesforce-api-service";
import { SalesforceAdminPage } from "@pages/salesforce-admin-page";

Given(
  "I am logged into Salesforce with the respective user",
  async function (this: CustomWorld) {
    await loginToSalesforce(this);
  },
);

Given(
  "I am logged into Salesforce with fresh browser context",
  async function (this: CustomWorld) {
    const browser = this.page.context().browser();

    if (!browser) {
      throw new Error("Browser instance not found");
    }

    // CLOSE old context
    await this.context.close();

    //CREATE new context
    const context = await browser.newContext({ viewport: null });
    const page = await context.newPage();

    this.context = context;
    this.page = page;

    await loginToSalesforce(this);
  },
);

Given("Navigate to the IXT WebForm Page", async function (this: CustomWorld) {
  const sfHomePage = this.getPageObject(SalesforceHomePage);
  await sfHomePage.openIxtWebForm();
});

Given(
  "I do the proxy login as {string} to verify the case details",
  async function (this: CustomWorld, usernameKey: string) {
    this.proxySfHomePage = await proxyLogin(this, usernameKey);
  },
);

// Given("I open any record", async function (this: CustomWorld) {
  // const homePage = this.getPageObject(UsInboundHomePage);
  // await homePage.openAnyRecord();

  // const recordPage = this.getPageObject(UsInboundRecordDetailsPage);
  // await recordPage.waitForRecordPageLoad();
// });

Then("Refresh the page", async function (this: CustomWorld) {
  const commonPage = this.getPageObject(SalesforceCommonPage);
  await commonPage.refreshPageAndWait();
});

When(
  "verify contact region for {string} is {string}",
  async function (email: string, expectedRegion: string) {
    const authService = new SalesforceAuthService();
    const apiService = new SalesforceApiService();

    // Get OAuth access token
    const auth = await authService.getAccessToken();

    // Get the OAuth user (only to print username)
    const identity = await apiService.callRest(
      "/services/oauth2/userinfo",
      auth.accessToken,
      auth.instanceUrl,
    );

    // Print only username (clean log)
    console.log(`OAuth User: ${identity.preferred_username}`);

    // SOQL query
    const soql = `
      SELECT Id, WCT_Region__c
      FROM Contact
      WHERE Email='${email}'
      LIMIT 1
    `;

    const result = await apiService.runSOQL(
      soql,
      auth.accessToken,
      auth.instanceUrl,
    );

    if (!result.records || result.records.length === 0) {
      throw new Error(`No Contact record found for email: ${email}`);
    }

    const region = result.records[0]?.WCT_Region__c ?? null;

    console.log(`Region from Salesforce: ${region}`);

    expect(region).toBe(expectedRegion);
  },
);

When('I do the proxy login as {string}', async function (userToken: string) {
  const adminPage = new SalesforceAdminPage(this.page);
  await adminPage.proxyloginempuser(userToken);
});

When('I do the proxy login as {string} as a testbusiness user', async function (userToken: string) {
  const adminPage = new SalesforceAdminPage(this.page);
  await adminPage.proxyloginbusinessuser(userToken);
});
