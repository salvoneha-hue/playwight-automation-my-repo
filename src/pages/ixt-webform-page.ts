import { Page, Locator } from "@playwright/test";
import { BasePage } from "./basePage";
import picklists from "../test-data/picklist.json";
import testData from '../test-data/ixtWebFormData.json';
import commonData from "../test-data/common-data.json";
import * as fs from "node:fs/promises";
import * as path from "node:path";

export interface IxtFormData {
  requestor_type: string;
  category: string;
  subcategory_1: string;
  managerialExp?: string;
  permiso_online_assessment?: string;
  country_of_travel_1?: string;
  country_of_travel_2?: string;
  country_of_travel_3?: string;
  upcoming_travel_start_formatted?: string; // e.g., "2025-11-04"
  upcoming_travel_end_formatted?: string; // e.g., "2025-11-10"
  inquiry_text?: string; // default "Playwright Automation"
  acknowledge?: boolean;
}

type PicklistDependency = { label: string; value: string };
type PicklistEntry = {
  expectedOptions?: string[];
  dependencies?: PicklistDependency[];
};

type GreenCardFormData = {
  requestor_type: string;
  category: string;
  subcategory: string;
  yes_no_selection: string;
  secondary_checkbox_selected?: boolean;
  description: string;
  confirm_submit?: string;
};

export class IxtWebFormHomePage extends BasePage {
  private readonly dropdownBtn: Locator;
  private readonly inquiryTextbox: Locator;
  private readonly submitButton: Locator;
  private readonly yesButton: Locator;
  private readonly thankyouMessage: Locator;
  private readonly confirmModal: Locator;
  private readonly startDate: Locator;
  private readonly endDate: Locator;

  // Dynamic helper finders
  private nameBadge(name: string): Locator {
    return this.page.locator("h2.slds-card__header-title span.slds-truncate", {
      hasText: name,
    });
  }
  private emailBadge(email: string): Locator {
    return this.page.locator("div.slds-var-p-horizontal_medium i a", {
      hasText: email,
    });
  }

  private get successCard() {
    return this.page
      .locator("article.slds-card")
      .filter({ hasText: "Your inquiry number is" });
  }

  private get successMessageContainer() {
    return this.page.locator("p.slds-p-left_small");
  }

  private get inquiryNumberBold() {
    return this.page.locator("b", { hasText: "IXT-" });
  }

  constructor(page: Page) {
    super(page);
    this.dropdownBtn = this.page.locator("button[role='combobox']");
    this.inquiryTextbox = this.page.locator(
      "div[class*='slds-rich-text-area']"
    );
    this.submitButton = this.page.locator(
      "button.slds-button.slds-button_brand:has-text('Submit')"
    );
    this.yesButton = this.page.locator(
      "button.slds-button.slds-button_brand:has-text('Yes')"
    );
    this.thankyouMessage = this.page.locator("p.slds-p-left_small");
    this.confirmModal = this.page.locator("div.slds-modal__container");
    this.startDate = this.page.locator("input[name='travelStartDate']");
    this.endDate = this.page.locator("input[name='travelEndDate']");
  }

  async isNameVisible(
    expectedName: string,
    timeout = 10_000
  ): Promise<boolean> {
    try {
      await this.nameBadge(expectedName).waitFor({ state: "visible", timeout });
      return true;
    } catch {
      return false;
    }
  }

  async isEmailVisible(
    expectedEmail: string,
    timeout = 10_000
  ): Promise<boolean> {
    try {
      await this.emailBadge(expectedEmail).waitFor({
        state: "visible",
        timeout,
      });
      return true;
    } catch {
      return false;
    }
  }

  public async openDropdown(ariaLabel: string, timeout = 5_000): Promise<this> {
    const alias: Record<string, string> = {
      "I'm submitting on behalf of": "Requestor Type",
      "I’m submitting on behalf of": "Requestor Type",
      "I have a question about": "Category",
      "Tell us more": "Subcategory 1",
      "Have you previously been employed as a Manager or above with a non-US Deloitte entity for at least one full year outside the US?":
        "managerialExp",
    };

    const target = alias[ariaLabel] ?? ariaLabel;

    await this.page.waitForLoadState("domcontentloaded").catch(() => {});
    await this.waitForTimeout(1000); // small buffer, not huge

    // 1) Try semantic locator first
    let combo = this.page
      .getByRole("combobox", { name: new RegExp(`^${target}$`, "i") })
      .first();

    try {
      await combo.waitFor({ state: "visible", timeout: 5_000 });
    } catch {
      // 2) Fallback to CSS locator if semantic failed
      combo = this.page
        .locator(`button[role="combobox"][name="${target}"]`)
        .first();
    }

    await combo.waitFor({ state: "visible", timeout });

    await combo.scrollIntoViewIfNeeded().catch(() => {});

    // 5) Try a few times to open (Salesforce Lightning can be stubborn)
    for (let i = 0; i < 3; i++) {
      await combo.click();
      if ((await combo.getAttribute("aria-expanded")) === "true") return this;

      await this.waitForTimeout(100);

      await combo.press("Enter").catch(() => {});
      if ((await combo.getAttribute("aria-expanded")) === "true") return this;

      await combo.press("ArrowDown").catch(() => {});
      if ((await combo.getAttribute("aria-expanded")) === "true") return this;
    }

    throw new Error(
      `Dropdown "${ariaLabel}" (resolved to "${target}") did not open.`
    );
  }
  public async selectOption(value: string): Promise<this> {
    const option = this.page
      .getByRole("option", { name: value })
      .first()
      .or(this.page.getByRole("menuitem", { name: value }).first());

    await option.waitFor({ state: "visible", timeout: 5_000 });
    await option.click();

    // Wait for dropdown to close (re-render happens in Lightning)
    await this.waitForTimeout(300);
    return this;
  }

  public async selectDropdown(label: string, value: string): Promise<this> {
    await this.openDropdown(label);
    await this.selectOption(value);
    return this;
  }

  public async fillAndSubmitForm(data: IxtFormData): Promise<string> {
    // 1) required dropdowns
    await this.page.waitForLoadState("domcontentloaded").catch(() => {});
    await this.waitForTimeout(2000);
    console.log("Test1");
    console.log("Test2");
    console.log("Test3");
    console.log("Test4");
    await this.openDropdown(`I'm submitting on behalf of`);
    await this.selectDropdown(
      `I'm submitting on behalf of`,
      data.requestor_type
    );

    await this.openDropdown(`I have a question about`);
    await this.selectDropdown(`I have a question about`, data.category);

    await this.openDropdown(`Tell us more`);
    await this.selectDropdown(`Tell us more`, data.subcategory_1);

    if (data.managerialExp) {
      await this.openDropdown(
        "Have you previously been employed as a Manager or above with a non-US Deloitte entity for at least one full year outside the US?"
      );

      await this.selectDropdown(
        "Have you previously been employed as a Manager or above with a non-US Deloitte entity for at least one full year outside the US?",
        data.managerialExp
      );
    }

    // 2) optional / dependent dropdowns
    if (data.permiso_online_assessment) {
      await this.openDropdown(`Permiso Online Assessment`);
      await this.selectDropdown(
        `Permiso Online Assessment`,
        data.permiso_online_assessment
      );
    }

    if (data.country_of_travel_1) {
      await this.openDropdown(`Country of Travel 1`);
      await this.selectDropdown(
        `Country of Travel 1`,
        data.country_of_travel_1
      );
    }
    if (data.country_of_travel_2) {
      await this.openDropdown(`Country of Travel 2`);
      await this.selectDropdown(
        `Country of Travel 2`,
        data.country_of_travel_2
      );
    }
    if (data.country_of_travel_3) {
      await this.openDropdown(`Country of Travel 3`);
      await this.selectDropdown(
        `Country of Travel 3`,
        data.country_of_travel_3
      );
    }

    // 3) date fields (if provided)
    if (data.upcoming_travel_start_formatted) {
      console.log(`Setting start date: ${data.upcoming_travel_start_formatted}`);
      const startValue = await this.setDateField(
        "input[name='travelStartDate']",
        data.upcoming_travel_start_formatted
      );
      console.log(`Start date set to: ${startValue}`);
    }
    if (data.upcoming_travel_end_formatted) {
      console.log(`Setting end date: ${data.upcoming_travel_end_formatted}`);
      const endValue = await this.setDateField(
        "input[name='travelEndDate']",
        data.upcoming_travel_end_formatted
      );
      console.log(`End date set to: ${endValue}`);
    }

    // Small wait to ensure dates are processed
    await this.waitForTimeout(500);

    await this.enterInquiry(data.inquiry_text);

    const shouldAcknowledge = data.acknowledge ?? true; // default: true
    if (shouldAcknowledge) {
      await this.clickAcknowledgeCheckboxIfPresent();
    }

    await this.clickSubmit();
    await this.confirmYesIfPresent();
    await this.waitForTimeout(8000);
    
    // Just wait for DOM to be loaded, not all network activity
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    
    // Wait for loading indicators to disappear (short timeout)
    const loadingIndicator = this.page.locator('.slds-spinner, [role="status"]:has-text("Loading")').first();
    if (await loadingIndicator.isVisible().catch(() => false)) {
      await loadingIndicator.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    }
    
    // Check for actual error messages (excluding "Loading..." and other non-error text)
    const errorMessages = await this.page.locator('.slds-theme_error, .slds-text-color_error, [role="alert"]').allTextContents();
    const actualErrors = errorMessages
      .map(e => e.trim())
      .filter(e => e && e !== 'Loading...' && !e.toLowerCase().includes('loading') && e.length > 0);
    
    if (actualErrors.length > 0) {
      const errors = actualErrors.join('; ');
      console.error('Form submission errors detected:', errors);
      await this.page.screenshot({ path: 'reports/screenshots/form-error.png', fullPage: true });
      throw new Error(`Form submission failed with errors: ${errors}`);
    }
    
    const msg = await this.getSuccessMessage();
    const inquiryNumber = await this.extractInquiryNumber();
    console.log(`created IXT inquiry "${inquiryNumber}" from message: ${msg}`);

    return inquiryNumber!;
  }

  public async clickAcknowledgeCheckboxIfPresent(): Promise<this> {
    const checkbox = this.page
      .locator('label:has-text("I agree and acknowledge")')
      .first();
    const isVisible = checkbox.isVisible().catch(() => false);
    if (await isVisible) {
      await checkbox.click();
    }
    return this;
  }

  async getSuccessMessage(timeout = 15_000): Promise<string> {
    try {
      await this.successCard.waitFor({ state: "visible", timeout });
      const raw = (await this.successCard.textContent()) ?? "";
      const msg = raw
        .split("\u00A0").join(" ")
        .replace(/\s+/g, " ")
        .trim();
      console.log("The success message is:", msg);
      return msg;
    } catch {
      // Capture page state for debugging
      console.error('Success message not found. Capturing page state...');
      await this.page.screenshot({ path: 'reports/screenshots/no-success-message.png', fullPage: true });
      
      // Check what's actually on the page
      const pageText = await this.page.locator('body').textContent();
      console.log('Page content:', pageText?.substring(0, 500));
      
      throw new Error(`Success message not visible after ${timeout}ms. Check screenshot for details.`);
    }
  }

  async extractInquiryNumber(): Promise<string | null> {
    await this.inquiryNumberBold.waitFor({ state: "visible", timeout: 10_000 });
    const raw = (await this.inquiryNumberBold.textContent())?.trim() ?? "";
    const m = /\bIXT-\d+\b/.exec(raw);
    console.log(`The reference number is :, ${m}`);
    return m ? m[0] : null;
  }

  async saveInquiryNumberToFile(
    inquiryNumber: string,
    key: string // e.g. "TC-5788780" or "us_outbound_TC06_US1"
  ): Promise<void> {
    // Make key file-system safe
    const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_");

    const dir = path.join(process.cwd(), "runtime", "ixt");
    const filePath = path.join(dir, `${safeKey}.json`);

    const data = { inquiry: inquiryNumber };

    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");

    console.log(`Inquiry number ${inquiryNumber} saved to ${filePath}`);
  }

  async clickCountryDropdown(
    ariaLabel: string,
    timeout = 10_000
  ): Promise<this> {
    const listbox = this.page.getByRole("listbox", { name: ariaLabel });
    await listbox.waitFor({ state: "visible", timeout });
    await listbox.click();
    return this;
  }

  public async getOpenComboboxOptions(): Promise<string[]> {
    const opts = await this.page.getByRole("option").all();
    const texts = [];
    for (const o of opts) {
      const t = (await o.textContent())?.trim() ?? "";
      if (t) texts.push(t);
    }
    return texts;
  }

  public async verifyPicklistValues(picklistName: string): Promise<void> {
    const picklistConfig = picklists as Record<string, PicklistEntry>;
    const entry = picklistConfig[picklistName];
    if (!entry) {
      throw new Error(
        `No picklist config found for "${picklistName}" in picklists.json`
      );
    }

    const expected: string[] = entry.expectedOptions || [];

    // Read actual values from opened picklist
    const actual = await this.getOpenComboboxOptions();

    // compare as sets (ignore order)
    const expectedSet = new Set(expected.map((s) => s.trim()));
    const actualSet = new Set(actual.map((s) => s.trim()));

    const missing = expected.filter((e) => !actualSet.has(e));
    const extra = actual.filter((a) => !expectedSet.has(a));

    console.log(`\n Picklist validation for "${picklistName}"`);
    console.log(`Expected (${expected.length}) options:`);
    expected.forEach((e) => console.log(" • " + e));

    console.log(`\nActual (${actual.length}) options:`);
    actual.forEach((a) => console.log(" • " + a));

    if (missing.length === 0 && extra.length === 0) {
      console.log(`\n All expected values are present in "${picklistName}"\n`);
    } else {
      console.log(`\n❌ Mismatch found in "${picklistName}"`);
      console.log("Missing:", missing);
      console.log("Extra:", extra);
    }
    // -----------------------------

    if (missing.length || extra.length) {
      throw new Error(
        `Picklist "${picklistName}" mismatch.\nMissing: ${JSON.stringify(
          missing
        )}\nExtra: ${JSON.stringify(extra)}\nActual: ${JSON.stringify(actual)}`
      );
    }

    this.logInfo?.(
      `Picklist "${picklistName}" contains expected values (${expected.length})`
    );
  }

  //Helper to run dependency chain and open target dropdown
  public async OpenDependencyPicklist(picklistName: string): Promise<this> {
    const picklistConfig = picklists as Record<string, PicklistEntry>;
    const entry = picklistConfig[picklistName];
    if (!entry)
      throw new Error(
        `No picklist config found for "${picklistName}" in picklists.json`
      );

    // 1) process dependencies if any
    const deps = entry.dependencies || [];
    for (const dep of deps) {
      await this.openDropdown(dep.label); // existing method
      await this.selectDropdown(dep.label, dep.value); // or selectOption(dep.value)
      // Wait for dependent rerender: small buffer and semantic check for next combobox
      await this.waitForTimeout(250);
    }

    // 2) open the target picklist itself
    await this.openDropdown(picklistName);

    return this;
  }

  async setDateField(
    inputSelector: string,
    dateStr: string,
    timeout = 5_000
  ): Promise<string> {
    const field = this.page.locator(inputSelector).first();
    if ((await field.count()) === 0)
      throw new Error(`Date locator not found: ${inputSelector}`);

    await field.scrollIntoViewIfNeeded();
    await field.waitFor({ state: "visible", timeout });
    
    // Wait for field to be enabled/editable
    await this.waitForTimeout(500);

    // Try multiple approaches to set the date
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        // Approach 1: JavaScript evaluation only (doesn't clear)
        await field.click({ timeout: 3000 });
        await this.waitForTimeout(200);
        
        await field.evaluate((el, v) => {
          (el as HTMLInputElement).value = String(v);
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
          el.dispatchEvent(new Event("blur", { bubbles: true }));
        }, dateStr);
        
        await this.waitForTimeout(500);
        
        // Check if value was set
        let actual = await field.inputValue();
        if (actual?.trim()) {
          console.log(`Date successfully set to: ${actual}`);
          return actual.trim();
        }

        // Approach 2: Press Tab to move focus then set via JS
        await field.click();
        await field.press("Tab");
        await field.click();
        await this.waitForTimeout(200);
        
        await field.evaluate((el, v) => {
          (el as HTMLInputElement).value = String(v);
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }, dateStr);
        
        await field.press("Tab");
        await this.waitForTimeout(300);
        
        actual = await field.inputValue();
        if (actual?.trim()) {
          console.log(`Date successfully set to: ${actual}`);
          return actual.trim();
        }

        console.log(`Attempt ${attempt + 1} failed to set date, retrying...`);
      } catch (error) {
        console.log(`Error on attempt ${attempt + 1}:`, error);
        if (attempt === 2) throw error;
      }
    }

    // Final check
    const finalValue = await field.inputValue();
    if (!finalValue?.trim()) {
      throw new Error(`Date not applied (empty) for ${inputSelector} after 3 attempts`);
    }
    
    return finalValue.trim();
  }

  async setTravelStartDate(dateStr: string): Promise<this> {
    await this.setDateField("input[name='travelStartDate']", dateStr);
    return this;
  }

  async setTravelEndDate(dateStr: string): Promise<this> {
    await this.setDateField("input[name='travelEndDate']", dateStr);
    return this;
  }

  async enterInquiry(text = "Playwright Automation"): Promise<this> {
    await this.inquiryTextbox.scrollIntoViewIfNeeded();
    await this.inquiryTextbox.click();
    await this.fillField("div[class*='slds-rich-text-area']", text);
    return this;
  }

  async clickSubmit(): Promise<this> {
    await this.submitButton.scrollIntoViewIfNeeded();
    await this.clickElement(
      "button.slds-button.slds-button_brand:has-text('Submit')"
    );
    return this;
  }

  async confirmYesIfPresent(timeout = 5_000): Promise<this> {
    try {
      await this.confirmModal.waitFor({ state: "visible", timeout });

      await this.clickElement(
        "button.slds-button.slds-button_brand:has-text('Yes')"
      );

      await this.confirmModal.waitFor({ state: "hidden", timeout });
    } catch {
      // Modal never appeared – nothing to do
    }
    return this;
  }

  async goBackToSalesforce(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded"),
      this.page.goBack(),
    ]);
  }

  async picklist2(): Promise<void> {
    const data = testData["TC-picklistvalue"];

    if (!data?.requestor_type || !data.category) {
      throw new Error("Missing required picklist data: requestor_type/category");
    }

    // Requestor Type
    await this.openDropdown('Requestor Type');
    await this.selectOption(data.requestor_type);

    // Category
    await this.openDropdown('Category');
    await this.selectOption(data.category);
  }

  async getIxtId(): Promise<string> {
    // Wait for the page to be ready
    await this.page.waitForLoadState('domcontentloaded');
    await this.waitForTimeout(2000);
    
    // Try to find the IXT number in the success card first
    const successCard = this.page.locator("article.slds-card").filter({ hasText: "Your inquiry number is" });
    
    try {
      await successCard.waitFor({ state: "visible", timeout: 5000 });
      const cardText = await successCard.innerText();
      const match = /IXT-\d{8}/.exec(cardText);
      if (match) {
        console.log(`Found IXT ID in success card: ${match[0]}`);
        return match[0];
      }
    } catch {
      console.log('Success card not visible, searching entire page...');
    }
    
    // Fallback: search the entire page body
    const confirmationText = await this.page.locator('body').innerText();
    const match = /IXT-\d{8}/.exec(confirmationText);
    
    if (!match) {
      // Take screenshot for debugging
      await this.page.screenshot({ path: 'reports/screenshots/ixt-id-not-found.png', fullPage: true });
      console.error('Page content:', confirmationText.substring(0, 500));
      throw new Error(`IXT id not found in confirmation text. Current URL: ${this.page.url()}`);
    }

    const recordId = match[0];
    console.log(`Found IXT ID: ${recordId}`);
    return recordId;
  }

  async permisopicklist(): Promise<void> {
  await this.page.getByRole('combobox', { name: 'Requestor Type' }).click();
  await this.page.getByText('Myself and/or dependent(s)').click();

  await this.page.getByRole('combobox', { name: 'Category' }).click();
  await this.page.getByText('Business International travel').click();

  await this.page.getByRole('combobox', { name: 'Subcategory' }).click();
  await this.page.getByText('General Global Visa Desk').click();

  // Select YES
  await this.page.getByRole('combobox', { name: 'Permiso Online Assessment' }).click();
  await this.page.getByTitle('Yes').click();

  // Select NO
  await this.page.getByRole('combobox', { name: 'Permiso Online Assessment' }).click();
  await this.page.getByTitle('No', { exact: true }).click();
}

// PERM (GREEN CARD)


  async greencardixtformsubmission(testKey: string) {
    const greenCardData = testData as unknown as Record<string, Partial<GreenCardFormData>>;
    const data = greenCardData[testKey];

    if (!data) {
      throw new Error(`No test data found for key: ${testKey}`);
    }

    if (
      !data.requestor_type ||
      !data.category ||
      !data.subcategory ||
      !data.yes_no_selection ||
      !data.description
    ) {
      throw new Error(
        `Missing required Green Card fields for key: ${testKey} (required: requestor_type, category, subcategory, yes_no_selection, description)`
      );
    }

    const formData: GreenCardFormData = {
      requestor_type: data.requestor_type,
      category: data.category,
      subcategory: data.subcategory,
      yes_no_selection: data.yes_no_selection,
      description: data.description,
      secondary_checkbox_selected: data.secondary_checkbox_selected,
      confirm_submit: data.confirm_submit,
    };

    await this.page.getByRole('combobox', { name: 'Requestor Type' }).click();
    await this.page.getByText(formData.requestor_type).click();

    await this.page.getByRole('combobox', { name: 'Category' }).click();
    await this.page.getByText(formData.category).click();

    await this.page.getByRole('combobox', { name: 'Subcategory' }).click();
    await this.page.getByText(formData.subcategory).click();

    await this.page.getByRole('combobox', { name: '*' }).click();
    await this.page.getByTitle(formData.yes_no_selection, { exact: true }).click();

    if (formData.secondary_checkbox_selected) {
      await this.page.locator('lightning-primitive-input-checkbox span').nth(1).click();
    }

    await this.page.locator('.slds-rich-text-area__content').click();
    await this.page.getByRole('textbox', { name: 'Description' }).fill(formData.description);

    await this.page.getByRole('button', { name: 'Submit' }).click();
    await this.page.getByRole('button', { name: formData.confirm_submit || 'Yes' }).click();
    await this.waitForTimeout(5000);
  }

async ixtmailboxappsearch() {
  await this.page.getByRole('button', { name: 'App Launcher' }).click();
  await this.page
  .getByRole('combobox', { name: 'Search apps and items...' })
  .fill('ixt mailbox app'); 
}


  async validateformurl() {
    const { oldUrl } = commonData.urls as { oldUrl: string };
    await this.page.goto(oldUrl, { waitUntil: 'domcontentloaded' });
  }
}





