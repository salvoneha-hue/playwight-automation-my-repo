
import { Page } from '@playwright/test';

export class ThreePDRecordPage {

  constructor(private readonly page: Page) {}

  /**
   * Reusable method to click upload button dynamically
   * @param buttonName - Name of upload button (e.g., "Upload MSA")
   */
  async uploadbutton(buttonName: string): Promise<void> {

    // Locate button dynamically
    const uploadBtn = this.page.getByRole('button', { name: buttonName });

    // Wait until visible
    await uploadBtn.waitFor({ state: 'visible', timeout: 10000 });

    // Click button
    await uploadBtn.click();
  }


async uploadCSVFile(filePath: string): Promise<void> {

    // Open upload section
    //await this.page.getByText('Upload Files', { exact: true }).click();

    // Locate file input
    const fileInput = this.page.locator('input[type="file"]');

    // Upload file directly
    await fileInput.setInputFiles(filePath);

    // Click Upload button
    const uploadBtn = this.page.getByRole('button', { name: 'Upload File', exact: true });

    await uploadBtn.waitFor({ state: 'visible', timeout: 10000 });
    await uploadBtn.scrollIntoViewIfNeeded();

    // Salesforce modals can report button as outside viewport; use fallbacks.
    try {
      await uploadBtn.click({ timeout: 5000 });
    } catch {
      try {
        await uploadBtn.dispatchEvent('click');
      } catch {
        await uploadBtn.evaluate((el) => (el as HTMLElement).click());
      }
    }


    // Wait until file name appears → ensures upload processed
    const fileName = filePath.split('\\').pop();

    await this.page.waitForSelector(`text=${fileName}`);
  }




async clickContentVersionsSection(): Promise<void> {

  const contentLink = this.page
    .getByText(/Content Versions/i)   // ✅ matches "Content Versions(1)", "(2)", etc.
    .first();

  // ✅ Wait until visible
  await contentLink.waitFor({ state: 'visible', timeout: 10000 });

  // ✅ Scroll into view (important for Salesforce UI)
  await contentLink.scrollIntoViewIfNeeded();

  // ✅ Click
  await contentLink.click();
}


  



async verifyUploadedFileByPrefix(prefix: string): Promise<void> {

  // Salesforce uses slds-truncate (overflow:hidden) on links inside related list cells,
  // which makes Playwright consider them "hidden" even though they are rendered.
  // Wait for the element to be attached to the DOM, then verify text content.
  const fileLocator = this.page
    .locator('a')
    .filter({ hasText: new RegExp(prefix, 'i') })
    .first();

  await fileLocator.waitFor({ state: 'attached', timeout: 20000 });

  const text = await fileLocator.textContent();
  if (!text || !new RegExp(prefix, 'i').test(text)) {
    throw new Error(`Uploaded file with prefix "${prefix}" not found in Content Versions. Got: "${text}"`);
  }
}






}









