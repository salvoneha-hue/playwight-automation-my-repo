import { When } from "@cucumber/cucumber";
import { CustomWorld } from "../support/custom-world";
import { SalesforceHomePage } from "@pages/salesforce-home-page";
import { ImmigrationHomePage } from "@pages/immi-home-page";

When(
  "I navigate to the immigation mailbox sync page",
  async function (this: CustomWorld) {
    const proxySfHome =
      this.proxySfHomePage ?? this.getPageObject(SalesforceHomePage);
    const mailboxSyncHomePage = await proxySfHome.openImmigrationMailboxSync();
    this.proxyMailBoxSyncHomePage = mailboxSyncHomePage;
  }
);


When('Navigate to salesforce Home page', async function () {
  const home = new ImmigrationHomePage(this.page);
  await home.navigateToHomePage();
});

