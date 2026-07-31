import { Page } from "@playwright/test";
import { BasePage } from "./basePage";


export class UsInboundRecordPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

 
  async contactfirstRecord(): Promise<void> {
    await this.page.getByRole('rowheader').first().getByRole('link').first().click()
  }

  
async usinboundfirstrecord(): Promise<void> {
  await this.page
    .getByRole('link', { name: /^USINQ-\d+$/ })
    .first()
    .click();
}

async sendemail(): Promise<void> {

await this.page.getByRole('button', { name: 'Email' }).click();

await this.page.getByRole('combobox', { name: 'To' }).fill('neha');

await this.page.getByRole('option', {name: 'Contact Neha Kumari nehakumari27@deloitte.com'}).click();

await this.page.getByRole('button', { name: 'Send' }).click();
}

async replyfun(): Promise<void> {
await this.page.getByRole('link', { name: 'Activity History (6+)' }).click();
await this.page.getByRole('link', { name: /Email:/ }).first().click()
await this.page.getByRole('link', { name: 'Reply', exact: true }).click();
await this.page.getByRole('combobox', { name: 'To' }).click();
await this.page.getByRole('combobox', { name: 'To' }).fill('neha');
await this.page.getByRole('option', { name: 'Contact Neha Kumari nehakumari27@deloitte.com' }).click();
await this.page.getByRole('button', { name: 'Send', exact: true }).click();
}

async replyallfun(): Promise<void> {
await this.page.getByRole('link', { name: 'Activity History (6+)' }).click();
await this.page.getByRole('link', { name: /Email:/ }).first().click()
await this.page.getByRole('link', { name: 'Reply All' }).click();
await this.page.getByRole('combobox', { name: 'To' }).click();
await this.page.getByRole('combobox', { name: 'To' }).fill('neha');
await this.page.getByRole('option', { name: 'Contact Neha Kumari nehakumari27@deloitte.com' }).click();
await this.page.getByRole('button', { name: 'Send', exact: true }).click();
}

async forwardfun(): Promise<void> {
await this.page.getByRole('link', { name: 'Activity History (6+)' }).click();
await this.page.getByRole('link', { name: /Email:/ }).first().click()
await this.page.getByRole('link', { name: 'Forward' }).click();
await this.waitForTimeout(2000);
await this.page.getByRole('combobox', { name: 'To' }).click();
await this.page.getByRole('combobox', { name: 'To' }).fill('neha');
await this.page.getByRole('option', { name: 'Contact Neha Kumari nehakumari27@deloitte.com' }).click();
await this.page.getByRole('button', { name: 'Send', exact: true }).click();
}

async replyrichtextfun(): Promise<void> {
  await this.page.getByRole('link', { name: 'Activity History (6+)' }).click();
  await this.page.getByRole('link', { name: /Email:/ }).first().click();
  await this.page.getByRole('link', { name: 'Reply', exact: true }).click();

  await this.page.getByRole('combobox', { name: 'To' }).click();
  await this.page.getByRole('combobox', { name: 'To' }).fill('neha');
  await this.page
    .getByRole('option', {
      name: 'Contact Neha Kumari nehakumari27@deloitte.com'
    })
    .click();

  /* ---------------- IFRAME HANDLING STARTS ---------------- */

  // Outer Visualforce iframe (CK Editor Container)
  const vfFrame = this.page.frameLocator('iframe[title="CK Editor Container"]');

  // Inner Email Body editor iframe
  const emailBodyFrame = vfFrame.frameLocator('iframe[title="Email Body"]');

  const emailTextbox = emailBodyFrame.getByRole('textbox', {
    name: 'Email Body'
  });

  // Click near original message to set focus
  await emailBodyFrame
    .getByText('--------------- Original')
    .click();

  // Move cursor up
  await emailTextbox.press('ArrowUp');
  await emailTextbox.press('ArrowUp');
  await emailTextbox.press('ArrowUp');

  // Write email content
  await emailTextbox.fill(
    `Test

--------------- Original Message ---------------
From: US Inbound <inboundglobalvisas@gmail.com>
Date: April 24, 2026 at 2:17 AM

`
  );

  // Select text (Shift + ArrowLeft)
  for (let i = 0; i < 4; i++) {
    await emailTextbox.press('Shift+ArrowLeft');
  }

  // Click Bold (toolbar lives in outer iframe)
  await vfFrame.getByRole('button', { name: 'Bold' }).click();

  /* ---------------- IFRAME HANDLING ENDS ---------------- */

  await this.page.getByRole('button', { name: 'Send', exact: true }).click();
}


async fromemailaddress(): Promise<string> {
await this.page.getByRole('button', { name: 'Email' }).click();
const composerDialog = this.page.locator('div[role="dialog"]').last();
await composerDialog.waitFor({ state: 'visible' });
const fromAddressLocator = composerDialog
  .getByText(/US Inbound\s*<inboundglobalvisas@gmail\.com>/)
  .first();
await fromAddressLocator.waitFor({ state: 'visible' });
const fromAddress = await fromAddressLocator.textContent();
return fromAddress?.trim() || '';
}

async loadpremadetemplate(): Promise<void> {
await this.page.getByRole('button', { name: 'Email' }).click();
await this.page.getByRole('button', { name: 'Insert, create, or update' }).click();
await this.page.getByRole('menuitem', { name: 'Insert a template...' }).click();
await this.page.getByRole('button', { name: 'US Inbound Base Template' }).click();
await this.page.getByRole('button', { name: 'Insert' }).click();
}

// UsInboundRecordPage.ts

async edittemplate(): Promise<void> {
  // Outer Visualforce iframe (dynamic id)
  const vfFrame = this.page.frameLocator('iframe');

  // Inner Email Body iframe
  const emailBodyFrame = vfFrame.frameLocator('iframe[title="Email Body"]');

  // Click paragraph to activate editor
  await emailBodyFrame.locator('p').nth(2).click();

  // Edit the premade template content
  await emailBodyFrame
    .getByRole('cell', { name: 'Hello, Best, US Inbound' })
    .nth(1)
    .fill(
      `Hello,



Test


















Best,


US Inbound Global Visa Desk


US Inbound Webform




`
    );
}


async Toemailadress(): Promise<void> {
  await this.page.getByRole('link', { name: 'Activity History (6+)' }).click();
  await this.page.getByRole('link', { name: /Email:/ }).first().click();
  await this.page.getByRole('link', { name: 'Reply', exact: true }).click();
}





}



