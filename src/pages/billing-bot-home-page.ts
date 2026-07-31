import { Page } from '@playwright/test';



export class UploadPage {
  page: Page;
  constructor(page: Page) {
    this.page = page;
  }

  async clickUploadCIPBillingBAL() {
    await this.page
      .getByRole('link', { name: 'Upload CIP Billing BAL' })
      .click();
  }


async uploadCSVFile(page1Promise: Promise<Page>, filePath: string): Promise<Page> {
  const page1 = await page1Promise;

  const uploadButton = page1.getByRole('button', {
    name: 'Upload CSV File Upload Files'
  });

  await uploadButton.setInputFiles(filePath);

  return page1;
}


getErrorMessage(page1: Page) {
  return page1.getByText('The file you have attempted', { exact: false });
}


  getFailedRecordsErrorMessage(page1: Page) {
    return page1.getByText('The file format has to be in', { exact: false });
  }
}


















