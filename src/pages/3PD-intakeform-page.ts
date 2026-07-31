
import { Locator, Page } from '@playwright/test';


interface FormData {
  url: string;
  role: string;
  searchText: string;
  clientName: string;
  clientType: string;
  agreementType: string;
  isUrgent: string;
  filePath: string;
}


interface ConsentFormData {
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
}


interface SOWFormData {
  url: string;
  role: string;
  searchText: string;
  clientName: string;
  clientType: string;
  agreementType: string;
  isUrgent: string;
  date: string;
  filePath: string;
}


interface ContractFormData {
  url: string;
  role: string;
  searchText: string;
  clientName: string;
  clientType: string;
  agreementType: string;
  isUrgent: string;
  date: string;
  filePath: string;
}



export class WebFormPage {
constructor(private readonly page: Page) {}

private async selectOpenComboboxOption(optionText: string): Promise<void> {
  const visibleListbox = this.page.locator('[role="listbox"]:visible').last();
  await visibleListbox.waitFor({ state: 'visible', timeout: 10000 });

  const optionByRole = visibleListbox
    .getByRole('option', { name: optionText, exact: true })
    .first();

  if (await optionByRole.count()) {
    await optionByRole.click();
    return;
  }

  const optionByTitle = visibleListbox.locator(`span[title="${optionText}"]`).first();

  if (await optionByTitle.count()) {
    await optionByTitle.click();
    return;
  }

  await visibleListbox.getByText(optionText, { exact: true }).first().click();
}

private async getVisibleLocator(candidates: Locator[]): Promise<Locator> {
  for (const candidate of candidates) {
    const target = candidate.first();
    if ((await target.count()) > 0 && (await target.isVisible())) {
      return target;
    }
  }

  throw new Error('No visible locator found for Deloitte Signatory Name input');
}

private async selectDayFromVisibleDatepicker(day: string): Promise<void> {
  const visibleDatepicker = this.page.locator('div[role="dialog"]:visible, .slds-datepicker:visible').last();
  await visibleDatepicker.waitFor({ state: 'visible', timeout: 10000 });

  await visibleDatepicker
    .getByRole('button', { name: day, exact: true })
    .first()
    .click();
}

async msaformsubmission(data: FormData) {

// Navigate
await this.page.goto(data.url);

// Role
await this.page.getByText('What is your role on this client account?').locator('..').getByRole('textbox').fill(data.role);


// Search
await this.page .getByText('Enter Client Name to search').locator('..').getByRole('textbox').fill(data.searchText);

await this.page.getByRole('button', { name: 'Search', exact: true }).click();
    
// Select client 
// eslint-disable-next-line playwright/no-wait-for-timeout
await this.page.waitForTimeout(4000);
const clientNameDropdown = this.page.locator('[data-field="clientNameResult"] input');
await clientNameDropdown.click();



//await this.page.getByText('Client Name').locator('..').getByRole('combobox').click();
await this.page.getByRole('button', { name: data.clientName, exact: true }).click();

// Client type 
//await this.page.locator('#combobox-button-31').click();
await this.page.getByText('Are you submitting a document(s) at Parent Client or Subsidiary Client level?').locator('..').getByRole('combobox').click();
await this.page.getByText(data.clientType, { exact: true }).click();


// Agreement type
    
await this.page.getByText('What type of document are you submitting?').locator('..').getByRole('combobox').click();
await this.page.getByText(data.agreementType).click();

// Urgent

await this.page.getByText('Can you confirm project resources are being managed, controlled, and supervised by Deloitte?').locator('..').getByRole('combobox').click();
await this.page.getByText(data.isUrgent, { exact: true }).click();

// Date selection
//await this.page.locator('#input-190').click();
await this.page.getByText('Contractual End Date for Document Uploaded').locator('..').getByRole('textbox').click();
await this.page.getByRole('button', { name: '1', exact: true }).nth(1).click();
await this.page.getByRole('button', { name: 'Next' }).click();

// Upload section
const fileInput = this.page.locator('input[type="file"]');
await fileInput.setInputFiles(data.filePath);

// Wait for upload UI to settle before moving to the next screen.
await this.page.waitForLoadState('networkidle');

await this.page.getByRole('button', { name: 'Done' }).click();

// Checkbox
await this.page.locator('label').filter({ hasText: 'I am submitting these' }).locator('span').first().click();

// eslint-disable-next-line playwright/no-wait-for-timeout
await this.page.waitForTimeout(4000);
await this.page.getByRole('button', { name: 'Next' }).click();

// Submit
await this.page.getByRole('button', { name: 'Confirm & Submit' }).click();
await this.page.getByRole('button', { name: 'OK' }).click();
  }
  async getCreatedRecordId(recordType: string): Promise<string> {
    // Use a specific message container to avoid strict-mode locator collisions.
    const successLocator = this.page.locator('div.thnkmsg').filter({
      hasText: 'Your submission was successful',
    }).first();

    await successLocator.waitFor({ state: 'visible', timeout: 15000 });

    const fullText = (await successLocator.textContent())?.trim();


    if (!fullText) {
      throw new Error('Success message text not found');
    }

    // Match any ID in the form LETTERS-DIGITS (e.g. LET-0032, MSA-1234)
    const regex = /[A-Z]+-\d+/;
    const match = regex.exec(fullText);

    if (!match) {
      throw new Error(`${recordType} record ID not found in message: ${fullText}`);
    }

    return match[0];
  }

  
async consentformsubmission(data: ConsentFormData) {

  // Navigate
  await this.page.goto(data.url);

  // Role
  await this.page
    .getByText('What is your role on this client account?')
    .locator('..')
    .getByRole('textbox')
    .fill(data.role);

  // Search
  await this.page
    .getByText('Enter Client Name to search')
    .locator('..')
    .getByRole('textbox')
    .fill(data.searchText);

  await this.page.getByRole('button', { name: 'Search', exact: true }).click();

  // Client
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await this.page.waitForTimeout(2000);
  const clientNameDropdown = this.page.locator('[data-field="clientNameResult"] input');
  await clientNameDropdown.click();
  await this.page.getByRole('button', { name: data.clientName, exact: true }).click();

  // Client Type
  await this.page
    .getByText('Are you submitting a document(s) at Parent Client or Subsidiary Client level?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.page.getByText(data.clientType, { exact: true }).click();

  // Agreement Type
  await this.page
    .getByText('What type of document are you submitting?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.page.getByText(data.agreementType, { exact: true }).click();

  // Consent Restrictions
  await this.page
    .getByText('Does this Consent include client restrictions and/or limitations ?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.selectOpenComboboxOption(data.isUrgent);
  

  // Deloitte Entities
  await this.page
    .getByText('Does this Consent cover all Deloitte entities?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.selectOpenComboboxOption(data.consent1);
 

  // Immigration Filings
  await this.page
    .getByText("Does this Consent allow for use of the client's name in all Immigration filings?")
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.selectOpenComboboxOption(data.consent2);
  

  // Client Signatory Name
  await this.page
    .getByText('Client Signatory Name')
    .locator('..')
    .getByRole('textbox')
    .fill(data.firstName);

  // Client Signatory Title
  await this.page
    .getByText('Client Signatory Title')
    .locator('..')
    .getByRole('textbox')
    .fill(data.lastName);

  // Deloitte Signatory Name (lookup field)
  const contactField = await this.getVisibleLocator([
    this.page.getByLabel('Deloitte Signatory Name', { exact: false }),
    this.page
      .locator('label:has-text("Deloitte Signatory Name")')
      .locator('xpath=following::input[not(@type="hidden")][1]'),
    this.page
      .getByText('Deloitte Signatory Name')
      .locator('..')
      .locator('input[role="combobox"], input[type="text"], input')
  ]);

  await contactField.click();
  await contactField.pressSequentially(data.contactSearch, { delay: 100 });

  await this.page
    .getByTitle(data.contactEmail, { exact: true })
    .waitFor({ state: 'visible', timeout: 15000 });

  await this.page
    .getByTitle(data.contactEmail, { exact: true })
    .click();

  // Next
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await this.page.waitForTimeout(3000);

  const nextBtn = this.page.getByRole('button', { name: 'Next' });
  await nextBtn.waitFor({ state: 'visible' });
  await nextBtn.click();

  // Upload page
  await this.page.waitForLoadState('networkidle');

  const fileInput = this.page.locator('input[type="file"]');
  await fileInput.waitFor({ state: 'attached', timeout: 30000 });
  await fileInput.setInputFiles(data.filePath);

  await this.page.waitForSelector(`text=${data.filePath.split('\\').pop()}`);

  await this.page.getByRole('button', { name: 'Done' }).click();

  // Checkbox
  await this.page
    .locator('label')
    .filter({ hasText: 'I am submitting these' })
    .locator('span')
    .first()
    .click();

  // eslint-disable-next-line playwright/no-wait-for-timeout
  await this.page.waitForTimeout(4000);
  await this.page.getByRole('button', { name: 'Next' }).click();

  // Submit
  await this.page.getByRole('button', { name: 'Confirm & Submit' }).click();
  await this.page.getByRole('button', { name: 'OK' }).click();
}

async selectSearchObjectType(objectName: string): Promise<void> {

  // Click global search
  await this.page.getByRole('button', { name: 'Search' }).click();

  // Open object type dropdown
  await this.page.getByRole('combobox', { name: 'Search by object type' }).click();

  // Select object dynamically
  await this.page
    .getByLabel('Suggested For You')
    .getByText(objectName, { exact: true })
    .click();
}


async SOWformsubmission(data: SOWFormData) {

  // Navigate
  await this.page.goto(data.url);

  // Role
  await this.page
    .getByText('What is your role on this client account?')
    .locator('..')
    .getByRole('textbox')
    .fill(data.role);

  // Search
  await this.page
    .getByText('Enter Client Name to search')
    .locator('..')
    .getByRole('textbox')
    .fill(data.searchText);

  await this.page.getByRole('button', { name: 'Search', exact: true }).click();

  // Client Selection
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await this.page.waitForTimeout(2000);

  const clientNameDropdown = this.page.locator('[data-field="clientNameResult"] input');
  await clientNameDropdown.click();

  await this.page.getByRole('button', {
    name: data.clientName,
    exact: true
  }).click();

  // Client Type
  await this.page
    .getByText('Are you submitting a document(s) at Parent Client or Subsidiary Client level?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.page.getByText(data.clientType, {
    exact: true
  }).click();

  // Agreement Type
  await this.page
    .getByText('What type of document are you submitting?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.page.getByText(data.agreementType).click();

  // Deloitte Supervision Question
  await this.page
    .getByText('Can you confirm project resources are being managed, controlled, and supervised by Deloitte?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.page.getByText(data.isUrgent, {
    exact: true
  }).click();

  // Contractual End Date
  await this.page
    .getByText('Contractual End Date for Document Uploaded')
    .locator('..')
    .getByRole('textbox')
    .click();

  await this.page
    .getByRole('button', {
      name: data.date,
      exact: true
    })
    .nth(1)
    .click();

  // Next
  const nextBtn = this.page.getByRole('button', { name: 'Next' });
  await nextBtn.waitFor({ state: 'visible' });
  await nextBtn.click();

  // Upload
  const fileInput = this.page.locator('input[type="file"]');
  await fileInput.setInputFiles(data.filePath);

  await this.page.waitForLoadState('networkidle');
  await this.page.waitForSelector(`text=${data.filePath.split('\\').pop()}`);

  await this.page.getByRole('button', { name: 'Done' }).click();

  // Certification Checkbox
  await this.page
    .locator('label')
    .filter({ hasText: 'I am submitting these' })
    .locator('span')
    .first()
    .click();

  // eslint-disable-next-line playwright/no-wait-for-timeout
  await this.page.waitForTimeout(4000);

  await this.page.getByRole('button', { name: 'Next' }).click();

  // Submit
  await this.page.getByRole('button', { name: 'Confirm & Submit' }).click();
  await this.page.getByRole('button', { name: 'OK' }).click();
}

  async getSOWCRecordId(): Promise<string> {

    // Locate success message
    const successMsg = this.page.locator('div', {
      hasText: 'Your submission was successful'
    }).first();

    // Wait until message appears
    await successMsg.waitFor({ state: 'visible', timeout: 15000 });

    // Get full text
    const fullText = await successMsg.textContent();

    if (!fullText) {
      throw new Error('Success message not found');
    }

    // Extract SOWC ID dynamically using regex
    const match = /SOWC-\d+/.exec(fullText);

    if (!match) {
      throw new Error('SOWC record ID not found in message');
    }

    return match[0]; // e.g., SOWC-000023
  }


async contractformsubmission(data: ContractFormData) {

  // Navigate
  await this.page.goto(data.url);

  // Role
  await this.page
    .getByText('What is your role on this client account?')
    .locator('..')
    .getByRole('textbox')
    .fill(data.role);

  // Search
  await this.page
    .getByText('Enter Client Name to search')
    .locator('..')
    .getByRole('textbox')
    .fill(data.searchText);

  await this.page.getByRole('button', { name: 'Search', exact: true }).click();

  // Client Selection
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await this.page.waitForTimeout(2000);

  const clientNameDropdown = this.page.locator('[data-field="clientNameResult"] input');
  await clientNameDropdown.click();

  await this.page.getByRole('button', {
    name: data.clientName,
    exact: true,
  }).click();

  // Client Type
  await this.page
    .getByText('Are you submitting a document(s) at Parent Client or Subsidiary Client level?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.page.getByText(data.clientType, {
    exact: true,
  }).click();

  // Agreement Type
  await this.page
    .getByText('What type of document are you submitting?')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.page.getByText(data.agreementType).click();

  // Resource Management Question
  await this.page
    .getByText('Can you confirm project resources are being managed')
    .locator('..')
    .getByRole('combobox')
    .click();

  await this.page.getByText(data.isUrgent, {
    exact: true,
  }).click();

  // Contractual End Date
  await this.page
    .getByText('Contractual End Date for Document Uploaded')
    .locator('..')
    .getByRole('textbox')
    .click();

  await this.selectDayFromVisibleDatepicker(data.date);

  // Next
  const nextBtn = this.page.getByRole('button', { name: 'Next' });
  await nextBtn.waitFor({ state: 'visible' });
  await nextBtn.click();

  // Upload File
  const fileInput = this.page.locator('input[type="file"]');
  await fileInput.setInputFiles(data.filePath);

  await this.page.waitForLoadState('networkidle');

  await this.page.waitForSelector(
    `text=${data.filePath.split('\\').pop()}`
  );

  await this.page.getByRole('button', { name: 'Done' }).click();

  // Checkbox
  await this.page
    .locator('label')
    .filter({ hasText: 'I am submitting these' })
    .locator('span')
    .first()
    .click();

  // eslint-disable-next-line playwright/no-wait-for-timeout
  await this.page.waitForTimeout(4000);
  await this.page.getByRole('button', { name: 'Next' }).click();

  // Submit
  await this.page.getByRole('button', { name: 'Confirm & Submit' }).click();
  await this.page.getByRole('button', { name: 'OK' }).click();
}
}






























