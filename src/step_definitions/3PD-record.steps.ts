import { Then, When } from '@cucumber/cucumber';
import { ThreePDRecordPage } from '../pages/3PD-record-page';
import { expect } from '@playwright/test';
import testData from '../test-data/3PDIntakeFormData.json';


When('Click on {string} button', async function (buttonName: string) {

  const recordPage = new ThreePDRecordPage(this.page);

  await recordPage.uploadbutton(buttonName);
});



When('Verify upload functionality and its success message on screen', async function () {
const pageObj = new ThreePDRecordPage(this.page);
await pageObj.uploadCSVFile(testData.fileUpload.filePath);
const successMsg = this.page.getByText(testData.fileUpload.successMessage,{ exact: true });
await expect(successMsg).toBeVisible();
});



When('click on {string} section', async function (sectionName: string) {

  const recordPage = new ThreePDRecordPage(this.page);

  if (sectionName.toLowerCase() === 'content versions') {
    await recordPage.clickContentVersionsSection();
  }
});



Then('Verify uploaded file for {string} is visible', async function (prefix: string) {

  const recordPage = new ThreePDRecordPage(this.page);

  await recordPage.verifyUploadedFileByPrefix(prefix);
});

