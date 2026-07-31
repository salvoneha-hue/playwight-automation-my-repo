
import { Then, When } from '@cucumber/cucumber';
import { ThreePDHomePage } from '@pages/3PD-home-page';

When('Verify record creation by searching for the copied record id in the global search bar', async function () {

  const pageObj = new ThreePDHomePage(this.page);

  // Uses dynamically captured ID
  await pageObj.searchRecordInGlobalSearch(this.createdRecordId);
});

 
Then('Verify the record creation for {string}', async function (objectName: string) {

  const pageObj = new ThreePDHomePage(this.page);

  // ✅ Use previously copied record ID
  await pageObj.verifyRecordCreation(this.createdRecordId, objectName);
});



Then('Verify record creation for SOWC', async function () {

  const pageObj = new ThreePDHomePage(this.page);

  // ✅ Validate ID exists before using
  if (!this.sowcRecordId) {
    throw new Error('SOWC Record ID not found. Ensure it is captured from submission step.');
  }

  console.log('Using SOWC Record ID:', this.sowcRecordId);

  // ✅ Pass dynamic ID
  await pageObj.verifySOWCRecordCreation(this.sowcRecordId);
});

