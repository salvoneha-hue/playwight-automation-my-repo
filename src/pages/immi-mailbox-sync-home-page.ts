import { Page, Locator } from "@playwright/test";
import { BasePage } from "./basePage";
import { MailboxSyncRecordPage } from "./immi-mailbox-sync-record-page";
import { config } from "@config/config";

export class MailboxSyncHomePage extends BasePage {
  // Locators
  private readonly globalSearchButton: Locator;
  private readonly globalSearchBox: Locator;
  private readonly globalSearchInput: Locator;
  private readonly listSearchInput: Locator;
  private readonly picklistIcon: Locator;
  private readonly listSearchCombobox: Locator;
  private readonly imgRequestNumberCells: Locator;
  private readonly recordTypeLabel: Locator;
  private readonly logoutLink: Locator;
 

  

  constructor(page: Page) {
    super(page);

    this.globalSearchButton = this.page.locator("button[aria-label='Search']");
    this.globalSearchInput = this.page
      .locator("input.slds-input[placeholder='Search...'][type='search']")
      .first();
    this.globalSearchBox = this.page.getByRole("searchbox").first();
    this.listSearchInput = this.page
      .locator("input.slds-input[placeholder='Search...'][type='search']")
      .first();
    this.picklistIcon = this.page
      .getByRole("button", {
        name: "Select a List View: Immigration Mailbox Sync",
      })
      .first();
    this.listSearchCombobox = this.page.locator("input[role='combobox']");
    this.imgRequestNumberCells = this.page.locator(
      "th[data-label='IMG Request Number']"
    );
    this.recordTypeLabel = this.page.locator(
      "span.test-id__field-label:has-text('Record Type')"
    );

   this.logoutLink = this.page.getByRole('link', { name: 'Log out as Immigration' });
   
    
 
  }

  async selectIxtRecord(inquiryNumber: string): Promise<MailboxSyncRecordPage> {
    const link = this.page.locator(`a[title='${inquiryNumber}']`).first();
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded").catch(() => {}),
      link.click(),
    ]);
    return new MailboxSyncRecordPage(this.page);
  }

  async openIxtRecordViaGlobalSearch(
    recordId: string,
    timeout = 30_000
  ): Promise<MailboxSyncRecordPage> {
    console.log(`Searching for IXT record: ${recordId}`);
    
    // Click global search button
    await this.globalSearchButton.waitFor({ state: "visible", timeout });
    await this.globalSearchButton.click();
    await this.waitForTimeout(500);
    
    // Wait for search input and fill
    await this.globalSearchInput.waitFor({ state: "visible", timeout: 5000 });
    await this.globalSearchInput.clear();
    await this.waitForTimeout(300);
    await this.globalSearchInput.fill(recordId);
    console.log(`Filled search query: ${recordId}`);
    
    // Wait for search results with proper loading detection
    await this.waitForTimeout(2500);
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    
    // Check if search returned any results
    const noResults = this.page.locator('text=No results found').first();
    const hasNoResults = await noResults.isVisible().catch(() => false);
    
    if (hasNoResults) {
      await this.page.screenshot({ path: `reports/screenshots/no-search-results-${recordId}.png`, fullPage: true });
      throw new Error(`No search results found for IXT record: ${recordId}`);
    }
    
    // Look for the search result with multiple strategies
    let result = this.page.locator(`mark.data-match:has-text("${recordId}")`).first();
    let resultVisible = await result.isVisible().catch(() => false);
    
    // Fallback: try without mark tag
    if (!resultVisible) {
      result = this.page.locator(`[role="option"]:has-text("${recordId}")`).first();
      resultVisible = await result.isVisible().catch(() => false);
    }
    
    // Fallback: try lightning base combobox item
    if (!resultVisible) {
      result = this.page.locator(`lightning-base-combobox-item:has-text("${recordId}")`).first();
      resultVisible = await result.isVisible().catch(() => false);
    }
    
    try {
      if (!resultVisible) {
        await result.waitFor({ state: "visible", timeout: 10000 });
      }
      await result.scrollIntoViewIfNeeded();
      console.log(`Found search result: ${recordId}`);
    } catch {
      await this.page.screenshot({ path: `reports/screenshots/search-result-not-found-${recordId}.png`, fullPage: true });
      const searchResults = await this.page.locator('[role="option"]').allTextContents();
      console.log('Available search results:', searchResults);
      throw new Error(`Search result for ${recordId} not visible. Check screenshot and console for details.`);
    }

    // Click on the search result
    await result.click();
    console.log("Clicked on search result");

    // Verify navigation to record page
    try {
      await this.page.waitForURL(/\/lightning\/r\/.*\/.*\/view/, { timeout: 15000 });
      await this.waitForTimeout(5000);
      console.log(`Successfully opened IXT record: ${recordId}`);
    } catch {
      await this.page.screenshot({ path: `reports/screenshots/record-not-opened-${recordId}.png`, fullPage: true });
      throw new Error(`Failed to navigate to record page for ${recordId}. Current URL: ${this.page.url()}`);
    }
    
    return new MailboxSyncRecordPage(this.page);
  }

  async openFirstRecord(timeout = 10_000): Promise<MailboxSyncRecordPage> {
    const firstCell = this.imgRequestNumberCells.first();
    await firstCell.waitFor({ state: "visible", timeout });

    const anchor = firstCell.locator("a").first();
    await anchor.scrollIntoViewIfNeeded();
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded").catch(() => {}),
      anchor.click(),
    ]);

    return new MailboxSyncRecordPage(this.page);
  }

  async goToListView(listViewName: string): Promise<this> {
    await this.picklistIcon.waitFor({ state: "visible", timeout: 30_000 });
    await this.picklistIcon.click();
    await this.listSearchCombobox.click();
    await this.type("input[role='combobox']", listViewName);
    const listViewItem = this.page
      .locator(
        `div.slds-listbox lightning-base-combobox-formatted-text:has-text("${listViewName}")`
      )
      .first();

    await listViewItem.waitFor({ state: "visible" });
    await listViewItem.click();
    return this;
  }

  async isListViewLoaded(
    listViewName: string,
    timeout = 10_000
  ): Promise<boolean> {
    const header = this.page.locator(
      `span.slds-page-header__title:has-text("${listViewName}")`
    );
    try {
      await header.waitFor({ state: "visible", timeout });
      return true;
    } catch {
      return false;
    }

    
  }

  async openFirstNRecords(n = 2): Promise<string[]> {
    const total = await this.imgRequestNumberCells.count();
    const take = Math.min(n, total);
    const types: string[] = [];

    for (let i = 0; i < take; i++) {
      const linkCell = this.imgRequestNumberCells.nth(i);

      // ensure row visible before interacting
      await linkCell.scrollIntoViewIfNeeded();
      await linkCell.waitFor({ state: "visible", timeout: 10_000 });

      // anchor inside the cell
      const anchor = linkCell.locator("a").first();

      // tiny safety: scroll page top then element to avoid sticky banners
      await this.page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
      await this.waitForTimeout(80);
      await anchor.scrollIntoViewIfNeeded().catch(() => {});
      await this.waitForTimeout(120);

      // click (normal click should work in most cases)
      await anchor.click({ timeout: 10_000 }).catch(async (error) => {
        console.warn(
          `anchor.click failed for row ${i}, trying force, error:`,
          error
        );
        try {
          await anchor.dispatchEvent("click");
        } catch {
          // last resort: navigate by href
          const href = await anchor.getAttribute("href");
          if (href) {
            const url = new URL(href, this.page.url()).toString();
            await this.page.goto(url, {
              waitUntil: "domcontentloaded",
              timeout: 30_000,
            });
          } else {
            throw new Error(
              `Unable to open record at row ${i}: click and href fallback both failed`
            );
          }
        }
      });

      const valueSelector = `div.slds-form-element:has(span.test-id__field-label:has-text("Record Type")) >> lightning-formatted-text, div.slds-form-element:has(span.test-id__field-label:has-text("Record Type")) >> .test-id__field-value, div.slds-form-element:has(span.test-id__field-label:has-text("Record Type")) >> .slds-form-element__static`;

      // Try header quickly (some pages render header first)
      await this.page
        .waitForSelector("h1:has-text('IXT-')", { timeout: 6_000 })
        .catch(() => {});

      // Now wait for the value node specifically (short but reliable)
      await this.page
        .waitForSelector(valueSelector, { timeout: 12_000, state: "visible" })
        .catch(async () => {
          // fallback: gentle scroll small distance and wait a little — avoid big loops
          await this.page.mouse.wheel(0, 1700).catch(() => {});
          await this.waitForTimeout(500);
          // one last short wait for the value node
          await this.page
            .waitForSelector(valueSelector, {
              timeout: 8_000,
              state: "visible",
            })
            .catch(() => {});
        });

      // finally read the value using your helper (unchanged)
      const value = await this.getFieldValueByLabel("Record Type");
      types.push(value);

      // go back and wait for list visible simultaneously (deterministic)
      await Promise.all([
        this.page.goBack().catch(() => {}),
        this.imgRequestNumberCells
          .first()
          .waitFor({ state: "visible", timeout: 20_000 }),
      ]);
    }

    return types;
  }

  private async getFieldValueByLabel(label: string): Promise<string> {
    const container = this.page
      .locator(
        `div.slds-form-element:has(span.test-id__field-label:has-text("${label}"))`
      )
      .first();

    await container
      .waitFor({ state: "attached", timeout: 10000 })
      .catch(() => {});

    const preferredSelectors = [
      "lightning-formatted-text",
      ".test-id__field-value",
      ".slds-form-element__static",
    ];

    for (const sel of preferredSelectors) {
      const nodes = container.locator(sel);
      const count = await nodes.count().catch(() => 0);
      for (let i = 0; i < count; i++) {
        const node = nodes.nth(i);
        if (!(await node.isVisible().catch(() => false))) continue;

        const raw =
          (await node
            .innerText()
            .catch(async () => (await node.textContent()) ?? "")) ?? "";
        let text = raw.toString().split("\n")[0].trim();
        if (!text) continue;
        if (text.toLowerCase() === label.toLowerCase()) continue;

        // <-- Minimal cleaning: remove action words that sometimes get concatenated
        text = text
          .replace(/Change\s*Record\s*Type/gi, "")
          .replace(/\bChange\b/gi, "")
          .trim();

        if (!text) continue;
        return text;
      }
    }

    // Fallback: broad container text then clean similarly
    const broadRaw = await container
      .innerText()
      .catch(async () => (await container.textContent()) ?? "");
    let cleaned = (broadRaw || "").toString().split("\n")[0].trim();

    cleaned = cleaned
      .replace(new RegExp(label, "ig"), "")
      .replace(/Change\s*Record\s*Type/gi, "")
      .replace(/\bChange\b/gi, "")
      .replace(/[:-|•]/g, "")
      .trim();

    return cleaned;
  }



async logoutempuser(): Promise<void> {
    await this.page.goto(`${config.salesforce.baseUrl}/lightning/page/home`, {
      waitUntil: 'domcontentloaded',
    });
    await this.logoutLink.waitFor({ state: "visible", timeout: 10_000 });
    await this.logoutLink.click();
  }





}
