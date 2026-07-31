
import { Given, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { WebFormPage } from '../pages/3PD-intakeform-page';
import testDataRaw from '../test-data/3PDIntakeFormData.json';

interface TestData {
  msaformsubmission: {
    url: string;
    role: string;
    searchText: string;
    clientName: string;
    clientType: string;
    agreementType: string;
    isUrgent: string;
    filePath: string;
    successMessage: string;
  };
  consentformsubmission: {
    url: string;
    role: string;
    searchText: string;
    clientName: string;
    clientType: string;
    agreementType: string;
    isUrgent: string;
    consent1: string;
    consent2: string;
    firstName: string;
    lastName: string;
    contactSearch: string;
    contactEmail: string;
    filePath: string;
    successMessage: string;
  };
  SOWformsubmission: {
    url: string;
    role: string;
    searchText: string;
    clientName: string;
    clientType: string;
    agreementType: string;
    isUrgent: string;
    date: string;
    filePath: string;
    successMessageSOW: string;
    successMessageConsent: string;
  };
  contractformsubmission: {
    url: string;
    role: string;
    searchText: string;
    clientName: string;
    clientType: string;
    agreementType: string;
    isUrgent: string;
    date: string;
    filePath: string;
    successMessage: string;
  };
  fileUpload: {
    filePath: string;
    successMessage: string;
  };
}

const testData: TestData = testDataRaw;

Given('3PD intake form submission for MSA', async function () {

  const pageObj = new WebFormPage(this.page);

  await pageObj.msaformsubmission(
    testData.msaformsubmission
  );

  const successMsg = this.page.locator('div.thnkmsg', {
    hasText: testData.msaformsubmission.successMessage
  });

  await expect(successMsg).toBeVisible();
});


Then('Copying the created record id for {string} from submission page', async function (recordType: string) {

  const pageObj = new WebFormPage(this.page);

  const recordId = await pageObj.getCreatedRecordId(recordType);

  // âœ… Store dynamically
  this.createdRecordId = recordId;

  console.log(`${recordType} Record ID:`, recordId);
});


Given('3PD intake form submission for Consent', async function () {

  const pageObj = new WebFormPage(this.page);

  await pageObj.consentformsubmission(
    testData.consentformsubmission
  );

  const successMsg = this.page.locator('div.thnkmsg', {
    hasText: testData.consentformsubmission.successMessage
  });

  await expect(successMsg).toBeVisible();
});



Then('Setting {string} in search box', async function (objectName: string) {

  const pageObj = new WebFormPage(this.page);

  // Pass dynamic value (Consent / MSA / etc.)
  await pageObj.selectSearchObjectType(objectName);
});



Given('3PD intake form submission for SOW with consent rider', async function () {

  const pageObj = new WebFormPage(this.page);

  await pageObj.SOWformsubmission(
    testData.SOWformsubmission
  );
  const sowMsg = this.page.locator('div.thnkmsg').filter({ hasText: testData.SOWformsubmission.successMessageSOW }).first();

  const consentMsg = this.page.locator('div.thnkmsg').filter({ hasText: testData.SOWformsubmission.successMessageConsent }).first();

  await expect(sowMsg).toBeVisible({ timeout: 15000 });
  await expect(consentMsg).toBeVisible({ timeout: 15000 });
});
  

 
Then('Copy SOWC record id from submission page', async function () {

  const pageObj = new WebFormPage(this.page);

  const sowcId = await pageObj.getSOWCRecordId();

  // ✅ Store in Cucumber world (VERY IMPORTANT)
  this.sowcRecordId = sowcId;

  console.log('Captured SOWC ID:', sowcId);
});

Given('3PD intake form submission for Current engagement Contract', async function () {

  const pageObj = new WebFormPage(this.page);

  await pageObj.contractformsubmission(
    testData.contractformsubmission
  );

  const successMsg = this.page.locator('div.thnkmsg', {
    hasText: testData.contractformsubmission.successMessage
  });

  await expect(successMsg).toBeVisible();
});