import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/custom-world";
import { IxtFormData, IxtWebFormHomePage } from "@pages/ixt-webform-page";
import testData from "../test-data/ixtWebFormData.json";
import commonData from "../test-data/common-data.json";
type ixtCaseKey = keyof typeof testData;

/** Normalize smart quotes/apostrophes that Salesforce labels often use */
function normalizeQuotes(s: string): string {
  return s.split(/[\u201C\u201D]/).join('"').split('\u2019').join("'");
}

When(
  "I submit the IXT webform for the {string}",
  async function (this: CustomWorld, caseName: string) {
    this.currentCaseKey = caseName;
    const page = this.getPageObject(IxtWebFormHomePage);
    const key = caseName as ixtCaseKey;
    const data = testData[key] as IxtFormData;
    if (!data) {
      throw new Error(`No test data found for the case type: "${caseName}`);
    }
    const inquiryNumber = await page.fillAndSubmitForm(data);
    console.log(`created IXT inquiry "${inquiryNumber}"`);
  }
);

When(
  "The form should be successfully submitted",
  async function (this: CustomWorld) {
    const caseKey = this.currentCaseKey!;
    const pageObj = this.getPageObject(IxtWebFormHomePage);
    const msg = await pageObj.getSuccessMessage();
    const inquiryNumber = await pageObj.extractInquiryNumber();
    expect(
      inquiryNumber,
      `No IXT number found in the message: ${msg}`
    ).toBeTruthy();
    
    // Store the inquiry number for later steps
    this.currentIxtnumber = inquiryNumber!;
    this.ixtId = inquiryNumber!;
    
    await pageObj.saveInquiryNumberToFile(inquiryNumber!, caseKey);
    console.log(`The reference number is ${inquiryNumber}`);

    await pageObj.goBackToSalesforce();
  }
);

When(
  "I click the {string} picklist",
  async function (this: CustomWorld, picklistName: string) {
    const ixtWebFormPage = this.getPageObject(IxtWebFormHomePage);
    await ixtWebFormPage.openDropdown(picklistName);
  }
);

When(
  "Verify the picklist values on {string}",
  async function (this: CustomWorld, picklistName: string) {
    const ixtWebFormPage = this.getPageObject(IxtWebFormHomePage);
    await ixtWebFormPage.OpenDependencyPicklist(picklistName);
    await ixtWebFormPage.verifyPicklistValues(picklistName);
  }
);

When('Validation of addition of new value Business International travel related inquiries in IXT Mailbox WebForm', async function (this: CustomWorld) {
  const ixtFormPage = this.getPageObject(IxtWebFormHomePage);
  await ixtFormPage.picklist2();
});


When('I capture the IXT record id from the confirmation page', async function (this: CustomWorld) {
  // Check if IXT number was already captured during form submission
  if (this.currentIxtnumber) {
    this.ixtId = this.currentIxtnumber;
    console.log(`Using already captured IXT ID: ${this.ixtId}`);
  } else {
    // Fallback: try to extract from page
    const confirmationPage = this.getPageObject(IxtWebFormHomePage);
    const ixtId = await confirmationPage.getIxtId();
    this.ixtId = ixtId;
    this.currentIxtnumber = ixtId;
    console.log(`Captured IXT ID from page: ${ixtId}`);
  }
  
  expect(this.ixtId, 'IXT id was not captured or stored').toBeTruthy();
  expect(this.ixtId).toMatch(/^IXT-\d{8}$/);
});




Then(
  'validation of Permiso Online Assessment picklist value as Yer or No present',
  async function () {
    const homePage = new IxtWebFormHomePage(this.page);
    await homePage.permisopicklist();
  }
);


When('Fill the IXT webform for the {string} and submit',
  async function (this: CustomWorld, testKey: string) {
    this.currentCaseKey = testKey;
    const ixtPage = new IxtWebFormHomePage(this.page);
    await ixtPage.greencardixtformsubmission(testKey);

    const msg = await ixtPage.getSuccessMessage();
    const inquiryNumber = await ixtPage.extractInquiryNumber();
    expect(
      inquiryNumber,
      `No IXT number found in the message: ${msg}`
    ).toBeTruthy();

    this.currentIxtnumber = inquiryNumber!;
    this.ixtId = inquiryNumber!;
    await ixtPage.saveInquiryNumberToFile(inquiryNumber!, testKey);
    this.IXTCreationTime = new Date();
  }
);


When(
  'Search for IXT Mailbox App in the App Launcher and should not see in the search results',
  async function () {
    const pageObj = new IxtWebFormHomePage(this.page);
    await pageObj.ixtmailboxappsearch();

    await expect(this.page.getByText('IXT Mailbox App', { exact: true }))
    .toHaveCount(0);
    console.log('IXT Mailbox App not found');
  }
);

const trimSlash = (s: string) => (s.endsWith('/') ? s.slice(0, -1) : s);

When(
  'I hit the {string} it redirects me to the same {string}',
  async function (this: CustomWorld, _oldLabel: string, _newLabel: string) {
    const ixtPage = new IxtWebFormHomePage(this.page);

    // 1) Hit OLD URL via the single page-object method
    await ixtPage.validateformurl();

    // 2) Load expected NEW URL from JSON
    const { newUrl } = commonData.urls as { newUrl: string };

    // 3) Validate redirect to NEW URL (Lightning may add hash/query/state)
    await expect
      .poll(async () => {
        const current = this.page.url();
        return (
          current === newUrl ||
          current.startsWith(newUrl) ||
          trimSlash(current) === trimSlash(newUrl)
        );
      }, {
        timeout: 20000,
        message: `Waiting for redirect to ${newUrl}`
      })
      .toBeTruthy();

    console.log('Redirected to expected IXT webform URL:', newUrl);
  }




);


