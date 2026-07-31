import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/custom-world";
import { SalesforceHomePage } from "@pages/salesforce-home-page";
import { MailboxSyncRecordPage } from "@pages/immi-mailbox-sync-record-page";
import { readIxtFromRuntime } from "../flows/auth.flows";
import { MailboxSyncHomePage } from "@pages/immi-mailbox-sync-home-page";
import expectedData from "../test-data/ixtWebFormExpectedData.json";
type MailboxCasekey = keyof typeof expectedData;

When(
  "I verify the fields in the immigration mailbox sync record for the {string}",
  async function (this: CustomWorld, caseKey: MailboxCasekey) {
    const sfHome: SalesforceHomePage =
      this.proxySfHomePage ?? this.getPageObject(SalesforceHomePage);
    const mailboxSyncHome: MailboxSyncHomePage =
      this.proxyMailBoxSyncHomePage ??
      (this.proxyMailBoxSyncHomePage =
        await sfHome.openImmigrationMailboxSync());
    const ixtNumber = await readIxtFromRuntime(caseKey);
    this.currentIxtnumber = ixtNumber;
    const mailboxRecordPage: MailboxSyncRecordPage =
      this.proxyMailBoxSyncRecordPage ??
      (this.proxyMailBoxSyncRecordPage =
        await mailboxSyncHome.openIxtRecordViaGlobalSearch(ixtNumber));
    const expected = expectedData[caseKey];
    if (!expected) {
      throw new Error(`No mailbox expectations for key: ${caseKey}`);
    }

    for (const [fieldName, value] of Object.entries(expected)) {
      const actual = await mailboxRecordPage.getFieldValue(fieldName);
      console.log(
        `Field "${fieldName}" => actual="${actual}", expected="${value}"`
      );
      expect(actual).toContain(value);
    }
  }
);

When(
  "I verify the {string} field that should contain {string} under the Email section",
  async function (this: CustomWorld, fieldName: string, expected: string) {
    const recordPage =
      this.proxyMailBoxSyncRecordPage ??
      this.getPageObject(MailboxSyncRecordPage);
    const actualStatus = await recordPage.getEmailStatus();
    if (fieldName === "Status") {
      expect(actualStatus).toContain(expected);
      console.log(`${fieldName} field contains the status of ${actualStatus}`);
    } else {
      throw new Error("The email status doesn't have a status as Sent, Please check");
    }
  }
);

When(
  "I open any IXT record and verify the new value {string} is added to the {string} field",
  async function (this: CustomWorld, value: string, fieldLabel: string) {
    const mailboxSyncHomePage = this.getPageObject(MailboxSyncHomePage);
    const mailboxSyncRecordPage = await mailboxSyncHomePage.openFirstRecord();
    await mailboxSyncRecordPage.openInlineDropdown(fieldLabel);
    await mailboxSyncRecordPage.verifyInlineDropdownValue(value);
  }
);


Then('the field {string} should have value {string}', async function (this: CustomWorld, label: string, expected: string) {
  const pageObj = this.getPageObject(MailboxSyncRecordPage);
  await pageObj.expectFieldEquals(label, expected); // a reusable method (see below)
});


Then(
  '"Create Consulting PERM Initiation Record" button is visible on the page',
  async function (this: CustomWorld) {
    const pageObj = this.getPageObject(MailboxSyncRecordPage);
    await pageObj.Consultingpermbutton("Create Consulting PERM Initiation Record");
  }
);


Then('I should see Owner {string} on the page', async function (this: CustomWorld, text: string) {
    const gvdPage = this.getPageObject(MailboxSyncRecordPage);
    await gvdPage.expectOwnerEquals(text);
  }
);






When('I select the List View {string}', async function (this: CustomWorld,listViewName: string) {
  const mailboxPage = new MailboxSyncRecordPage(this.page);
  await mailboxPage.selectListViewByName(listViewName);
});


When('I open first record', async function (this: CustomWorld)
{
  const gvdPage = this.getPageObject(MailboxSyncRecordPage);
  await gvdPage.firstIXTRecord();
});


Then('Immigration Mailbox Sync History has fields tracking available',async function (this: CustomWorld) 
{
    const practitionerPage = new MailboxSyncRecordPage(this.page);
    await practitionerPage.immigrationMailboxSyncHistory();
  });


Then(
  'validation of Immigration Mailbox Sync History fields for non tracked fields',
  async function (this: CustomWorld) {
    const practitionerPage = new MailboxSyncRecordPage(this.page);
    await practitionerPage.immigrationMailboxSyncHistorynontracked();
  }
);

Then('Verify field tracking for old fields on Immigration mailbox sync object',async function (this: CustomWorld) 
{
    const practitionerPage = new MailboxSyncRecordPage(this.page);
    await practitionerPage.immigrationMailboxSyncHistoryoldfields();
  });

Then('Verify the added picklist values for Tag field',async function (this: CustomWorld) 
{
    const practitionerPage = new MailboxSyncRecordPage(this.page);
    await practitionerPage.tagpicklistvalues();
  });

  Then('Verify the added picklist values for Tag field are not available apart from US outbound record types',async function (this: CustomWorld) 
{
    const practitionerPage = new MailboxSyncRecordPage(this.page);
    await practitionerPage.nottagpicklistvalues();
  });


Then('Validation of Related tab', async function () {
  const recordPage = new MailboxSyncRecordPage(this.page);
  await recordPage.relatedtab();
});


Then(
  'the field {string} should not have value {string}',
  async function (this: CustomWorld, label: string, notExpected: string) {
    const pageObj = this.getPageObject(MailboxSyncRecordPage);
    await pageObj.nonconsulting(label, notExpected);
  }
);



Then(
  '"Create Consulting PERM Initiation Record" button is not visible on the page',
  async function (this: CustomWorld) {
    const pageObj = this.getPageObject(MailboxSyncRecordPage);
    await pageObj.permbuttonnotvisible("Create Consulting PERM Initiation Record");
  }
);


Then(
  'the field {string} should have blank value',
  async function (this: CustomWorld, label: string) {
    const pageObj = this.getPageObject(MailboxSyncRecordPage);
    await pageObj.blankbusinessvalue(label);
  }
);
