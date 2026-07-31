import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import expectedData from "../test-data/ixtWebFormExpectedData.json";
import { UsInboundRecordPage } from "@pages/us-inbound-record-page";
type MailboxCasekey = keyof typeof expectedData;



When('I open first contact record and see the {string} field to be visible', async function (fieldLabel: string) {
  const recordPage = new UsInboundRecordPage(this.page);
  await recordPage.contactfirstRecord();
  await expect(this.page.getByText(fieldLabel, { exact: true })).toBeVisible({ timeout: 5000 });
});


When('I open first usinbound record', async function () {
  const usInboundRecordPage = new UsInboundRecordPage(this.page);
  await usInboundRecordPage.usinboundfirstrecord();
});


When('Verifying success message on screen upon email being sent', async function () {
const recordPage = new UsInboundRecordPage(this.page);
await recordPage.sendemail();

await expect(
this.page.locator(`//span[contains(@class,'toastMessage') and contains(text(),'Email was sent.')]`)
).toBeVisible({ timeout: 10000 });

});


When('Verify the reply functionality', async function () {
const recordPage = new UsInboundRecordPage(this.page);
await recordPage.replyfun();
await expect(
this.page.locator(`//span[contains(@class,'toastMessage') and contains(text(),'Email was sent.')]`)
).toBeVisible({ timeout: 10000 });
});

When('Verify the reply all functionality', async function () {
const recordPage = new UsInboundRecordPage(this.page);
await recordPage.replyallfun();
await expect(
this.page.locator(`//span[contains(@class,'toastMessage') and contains(text(),'Email was sent.')]`)
).toBeVisible({ timeout: 10000 });
});

When('Verify the forward functionality', async function () {
const recordPage = new UsInboundRecordPage(this.page);
await recordPage.forwardfun();
await expect(
this.page.locator(`//span[contains(@class,'toastMessage') and contains(text(),'Email was sent.')]`)
).toBeVisible({ timeout: 10000 });
});

When('Verify rich text formatting in emails while replying to an email', async function () {
const recordPage = new UsInboundRecordPage(this.page);
await recordPage.replyrichtextfun();
await expect(
this.page.locator(`//span[contains(@class,'toastMessage') and contains(text(),'Email was sent.')]`)
).toBeVisible({ timeout: 10000 });
});


Then(
'Validation of from email address to be {string}',
async function (expectedFromEmail: string) {
const recordPage = new UsInboundRecordPage(this.page);
const actualFromEmail = await recordPage.fromemailaddress();
expect(actualFromEmail).toContain(expectedFromEmail);
}
);

When('Validate to load premade templates', async function () {
const recordPage = new UsInboundRecordPage(this.page);
await recordPage.loadpremadetemplate();
});


Then(
  'Validate to edit premade templates',
  async function () {
    const recordPage = new UsInboundRecordPage(this.page);

    await recordPage.edittemplate();
  }
);


Then(
  'Validate that when sending emails, the To address should default to Submitter',
  async function () {
    const recordPage = new UsInboundRecordPage(this.page);

    // Open Reply Email UI
    await recordPage.Toemailadress();

    // In Salesforce Lightning, pre-filled recipients appear as pill elements
    // beside the combobox input, not as input text content
    const composerDialog = this.page.locator('div[role="dialog"]').last();
    await composerDialog.waitFor({ state: 'visible' });

    const toRecipientPill = composerDialog
      .locator('a, span, lightning-pill')
      .filter({ hasText: 'inboundglobalvisas@gmail.com' })
      .first();

    await expect(toRecipientPill).toBeVisible({ timeout: 15000 });
  }
);

