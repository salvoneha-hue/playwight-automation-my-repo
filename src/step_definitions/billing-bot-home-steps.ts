
import { When, Then } from '@cucumber/cucumber';
import { UploadPage } from '../pages/billing-bot-home-page';
import billingData from '../test-data/billingBotData.json';
import { expect } from '@playwright/test';

When(
  'User clicks on Upload CIP Billing BAL link present on home page',
  async function () {
    const uploadPage = new UploadPage(this.page);
    await uploadPage.clickUploadCIPBillingBAL();
  }
);



Then(
  'Verify user is able to upload the CSV file using test data {string}',
  async function (fileKey: keyof typeof billingData.uploadCIPBillingBAL) {
    const uploadPage = new UploadPage(this.page);

    const page1Promise = this.page.waitForEvent('popup');

    // Safely access JSON key
    const filePath = billingData.uploadCIPBillingBAL[fileKey];

    this.page1 = await uploadPage.uploadCSVFile(page1Promise, filePath);
  }
);







Then(
  'Verify user gets an error message {string} displayed on screen',
  async function (
    errorKey: keyof typeof billingData.uploadCIPBillingBAL
  ) {

    const uploadPage = new UploadPage(this.page);
    const page1 = this.page1;

    if (!page1) {
      throw new Error('Popup page not found.');
    }

    const expectedMessage =
      billingData.uploadCIPBillingBAL[errorKey];

    const errorLocator = uploadPage.getErrorMessage(page1);
    const normalizedExpected = expectedMessage.replace(/\s+/g, ' ').trim();
    const escaped = normalizedExpected.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
    const flexibleTextPattern = new RegExp(
      escaped.replace(/\s+/g, String.raw`\s+`),
      'i'
    );

    // ✅ Validation
    await expect(errorLocator).toContainText(flexibleTextPattern, { timeout: 30_000 });

    console.log('Step completed: Error message verification passed ✅');
  }
);


Then(
  'Verify user gets an error message {string} under the Failed Records section displayed on screen',
  async function (
    errorKey: keyof typeof billingData.uploadCIPBillingBAL
  ) {

    const uploadPage = new UploadPage(this.page);
    const page1 = this.page1;

    if (!page1) {
      throw new Error('Popup page not found.');
    }

    // ✅ Read expected message from JSON
    const expectedMessage =
      billingData.uploadCIPBillingBAL[errorKey];

    const errorLocator =
      uploadPage.getFailedRecordsErrorMessage(page1);
    const normalizedExpected = expectedMessage.replace(/\s+/g, ' ').trim();
    const escaped = normalizedExpected.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
    const flexibleTextPattern = new RegExp(
      escaped.replace(/\s+/g, String.raw`\s+`),
      'i'
    );

    // ✅ Validation happens ONLY here
    await expect(errorLocator).toContainText(flexibleTextPattern, {
      timeout: 30_000,
    });

    console.log('Step completed: Failed Records error message verified ✅');
  }
);


