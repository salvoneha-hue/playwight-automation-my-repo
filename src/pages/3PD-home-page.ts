import { Page } from '@playwright/test';
import { BasePage } from "./basePage";

export class ThreePDHomePage extends BasePage {

  constructor(page: Page) {
    super(page);
  }

  /**
   * Reusable method to search any record ID in global search
   * @param recordId - Dynamic record ID (e.g., MSA-0048, ABC-1234)
   */
  async searchRecordInGlobalSearch(recordId: string): Promise<void> {

    // Click global search icon/button
    await this.page.getByRole('button', { name: 'Search' }).click();

    // Locate search box
    const searchBox = this.page.getByRole('searchbox', { name: 'Search...' });
    await searchBox.waitFor({ state: 'visible', timeout: 15000 });

    // Fill dynamic record ID
    await searchBox.fill(recordId);

    // Trigger search
    await searchBox.press('Enter');

    // Wait for search results page to load
    await this.page.waitForLoadState('domcontentloaded');

    // Locate dynamic record link — match by title attr OR accessible name
    const resultLink = this.page
      .locator(`a[title="${recordId}"]`)
      .or(this.page.getByRole('link', { name: recordId, exact: false }))
      .first();

    // Wait for search result with extended timeout
    await resultLink.waitFor({ state: 'visible', timeout: 30000 });

    // Click record
    await resultLink.click();
  }


async verifyRecordCreation(recordId: string, objectName: string): Promise<void> {

  // Build dynamic searchbox name
  const searchBoxName = `Search ${objectName}`;

  const searchBox = this.page.getByRole('searchbox', { name: searchBoxName });

  // Click and fill dynamic record ID
  await searchBox.click();
  await searchBox.fill(recordId);

  // Press Enter
  await searchBox.press('Enter');

  // Wait for results to load (networkidle times out on Salesforce due to long-polling)
  await this.page.waitForLoadState('domcontentloaded');

  // ✅ Wait for and click dynamic result link
  const result = this.page.locator(`a:has-text("${recordId}")`).first();

  await result.waitFor({ state: 'visible', timeout: 20000 });
  await result.click();
}


 
async verifySOWCRecordCreation(recordId: string): Promise<void> {

  if (!recordId) {
    throw new Error('SOWC Record ID is missing. Make sure it is captured before this step.');
  }

  // Locate search box
  const searchBox = this.page.getByRole('searchbox', {
    name: 'Search SOWs with Consent'
  });

  // Click + fill dynamic ID
  await searchBox.click();
  await searchBox.fill(recordId);

  // Trigger search
  await searchBox.press('Enter');

  // Wait for results to load
  await this.page.waitForLoadState('domcontentloaded');

  // Click the first result matching the record ID
  const resultLink = this.page.locator(`a:has-text("${recordId}")`).first();

  await resultLink.waitFor({ state: 'visible', timeout: 20000 });

  await resultLink.click();
}

}

