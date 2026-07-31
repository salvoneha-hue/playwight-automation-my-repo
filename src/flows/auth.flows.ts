import { CustomWorld } from "../support/custom-world";
import { config } from "../config/config";
import { SalesforceLoginPage } from "../pages/salesforce-login-page";
import { SalesforceHomePage } from "@pages/salesforce-home-page";
import { readUserFromTestData } from "src/utils/test-data";
import { RuntimeDataUtil } from "src/utils/runtime-data-utils";

export async function loginToSalesforce(
  world: CustomWorld,
): Promise<SalesforceHomePage> {
  // GUARD: already logged in → skip login
  if (world.proxySfHomePage || world.proxyPage) {
    return world.getPageObject(SalesforceHomePage);
  }

  const loginPage = world.getPageObject(SalesforceLoginPage);

  const baseURL = config.salesforce.baseUrl;
  await loginPage.navigateTo(baseURL);

  const userName =
    process.env.APP_USERNAME ?? config.salesforce.credentials.username;
  const password =
    process.env.APP_PASSWORD ?? config.salesforce.credentials.password;

  await loginPage.login(userName, password);

  const homePage = world.getPageObject(SalesforceHomePage);
  await homePage.switchToLightning();

  return homePage;
}

export async function proxyLogin(
  world: CustomWorld,
  usernameKey: string,
): Promise<SalesforceHomePage> {
  if (world.proxySfHomePage) {
    return world.proxySfHomePage;
  }
  const userName = await readUserFromTestData(usernameKey);
  const sfHomePage = world.getPageObject(SalesforceHomePage);
  const sfAdminPage = await sfHomePage.goToAdminPage();
  const proxiedSfHomePage = await sfAdminPage.proxyLogin(userName);
  await proxiedSfHomePage.switchToLightning();
  //Store Proxy tab page safely
  const proxiedPage = proxiedSfHomePage.getPage();
  world.proxyPage = proxiedPage;
  world.setActivePage(proxiedPage);
  console.log("Proxy tab URL:", world.proxyPage.url());
  world.proxySfHomePage = proxiedSfHomePage;
  return proxiedSfHomePage;
}

export async function readIxtFromRuntime(caseKey: string): Promise<string> {
  return RuntimeDataUtil.readInquiryNumber("ixt", caseKey);
}
