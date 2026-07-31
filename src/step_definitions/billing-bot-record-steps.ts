import { When, Then } from '@cucumber/cucumber';
import { CustomWorld } from 'src';
import { RecordPage } from '@pages/billing-bot-record-page';
import { expect } from '@playwright/test';
import { SalesforceCommonPage } from '@pages/salesforce-common-page';


When(
    "click on the Billing list view and select {string} value from dropdown",
    async function (this: CustomWorld, optionName: string) {
        const recordPage = this.getPageObject(RecordPage);
        await recordPage.selectBillingListViewOption(optionName);
    }
);

When(
    "open the BAL first record",
    async function (this: CustomWorld) {
        const recordPage = this.getPageObject(RecordPage);
        await recordPage.openFirstBALRecord();
    }
);



Then(
  'Verify field {string} has value as today\'s date',
  async function (this: CustomWorld, fieldName: string) {
    const page = this.page;

    // Get today's date
    const today = new Date();
    const formattedDate = `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;

    console.log(`✅ Expected Date: ${formattedDate}`);

    // Get field value
    const fieldValue = await page
      .locator(`//span[text()='${fieldName}']/ancestor::records-record-layout-item//lightning-formatted-text`)
      .textContent();

    console.log(`✅ Actual Field Value for "${fieldName}": ${fieldValue}`);

    // Validation
    expect(fieldValue).toContain(formattedDate);

    console.log(`✅ Validation Passed: "${fieldName}" contains today's date`);
  }
);


When(
  "navigate back to the first tab",
  async function (this: CustomWorld) {
    const homePage = this.getPageObject(SalesforceCommonPage);
    await homePage.switchToFirstTab();
  }
);



Then(
  'Verify field {string} should not have blank value',
  async function (this: CustomWorld, fieldName: string) {

    const recordPage = this.getPageObject(RecordPage);

    // Call updated method
    const fieldValue = await recordPage.fieldnotblank(fieldName);

    console.log(`✅ Field Name: ${fieldName}`);
    console.log(`✅ Field Value: ${fieldValue}`);

    // Validation
    expect(fieldValue).toBeTruthy();
    expect(fieldValue?.trim().length).toBeGreaterThan(0);

    console.log(`✅ Validation Passed: "${fieldName}" is not blank`);
  }
);


