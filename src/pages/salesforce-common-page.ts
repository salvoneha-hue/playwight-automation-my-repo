import { Page, Locator, Frame } from "@playwright/test";
import { BasePage } from "./basePage";

export class SalesforceCommonPage extends BasePage {
  private readonly emailTileLink: Locator;
  private readonly fieldLabel: (label: string) => Locator;
  private readonly sectionsUnderDetails: Locator;
  private readonly listsUnderRelated: Locator;
  private readonly relatedListsTab: Locator;
  private readonly listViewDropdown: Locator;
  private readonly listViewOptions: Locator;
  private readonly tableHeaders: Locator;
  private readonly tableRows: Locator;
  private readonly unreadIconCells: Locator;
  private readonly reportsTab: Locator;
  private readonly picklistIcon: Locator;
  private readonly listSearchCombobox: Locator;
  private readonly globalSearchButton: Locator;
  private readonly globalSearchInput: Locator;
  private readonly relatedTab: Locator;

  constructor(page: Page) {
    super(page);
    this.emailTileLink = this.page.locator("h3.slds-tile__title >> a", {
      hasText: "EMAIL",
    });
    this.fieldLabel = (label: string) =>
      this.page.locator(`span.test-id__field-label`, { hasText: label });
    this.sectionsUnderDetails = this.page.locator(
      "span.test-id__section-header-title",
    );
    this.listsUnderRelated = this.page.locator(
      'a[href*="/related/"] span.slds-truncate',
    );
    this.relatedListsTab = this.page.getByRole("tab", {
      name: "Related",
    });
    this.listViewDropdown = page
      .locator("button[title='Select a List View']")
      .first();
    this.listViewOptions = page.locator(
      "one-app-nav-bar-item-root a, div[role='option']",
    );
    this.tableHeaders = page.locator("table thead th span.slds-truncate");
    this.tableRows = page.locator("table tbody tr");
    this.reportsTab = page.getByRole("link", { name: "Reports" });
    this.unreadIconCells = page.locator(
      "table tbody tr lightning-icon[icon-name*='email']",
    );
    this.picklistIcon = this.page
      .getByRole("button", { name: /Select a List View:/ })
      .first();
    this.globalSearchButton = this.page.locator("button[aria-label='Search']");
    this.relatedTab = page.getByRole("tab", { name: "Related" });
    this.globalSearchInput = this.page
      .locator("input.slds-input[placeholder='Search...'][type='search']")
      .first();

    this.listSearchCombobox = this.page.locator("input[role='combobox']");
  }

  // Salesforce Record Page Layout (Field Visibility)
  // Checks if a field label is visible in record page
  public async isFieldVisible(
    label: string,
    timeout = 5_000,
  ): Promise<boolean> {
    await this.fieldLabel(label).first().waitFor({ state: "visible", timeout });
    return await this.fieldLabel(label).isVisible();
  }

  // Salesforce Record Page Inline Edit (Dynamic Forms)
  // Used in: Clicking "Edit" icon and verifying editable input appears
  public async isFieldEditable(fieldLabel: string): Promise<boolean> {
    const editButton = this.page.locator(`button[title="Edit ${fieldLabel}"]`);
    if (!(await editButton.first().isVisible())) {
      return false;
    }
    await editButton.first().click();
    const editableControl = this.page.locator(
      `records-record-layout-item[field-label="${fieldLabel}"] input,
     records-record-layout-item[field-label="${fieldLabel}"] textarea,
     records-record-layout-item[field-label="${fieldLabel}"] lightning-combobox`,
    );
    return await editableControl.first().isVisible();
  }

  // Salesforce Record Page Container (records-record-layout-item)
  // Root container for all fields
  public getRecordDetailLayout() {
    return this.page.locator("records-record-layout-item").first();
  }

  // Salesforce Record Page Header (Primary Field)
  // Used in: Record title (e.g., Account Name)
  public getRecordPrimaryHeader() {
    return this.page
      .locator('lightning-formatted-text[slot="primaryField"]')
      .first();
  }

  //Salesforce Record Page Load Stabilization
  // Waits until primary field is visible (page loaded)
  public async waitForRecordPageLoad(timeout = 20_000): Promise<void> {
    await this.page
      .locator('lightning-formatted-text[slot="primaryField"]')
      .first()
      .waitFor({ state: "visible", timeout });
  }

  //Salesforce Object Home → List View Table
  // Checks whether list has records or empty state
  public async isListViewEmpty(): Promise<boolean> {
    const rows = this.page.locator("table tbody tr");
    const emptyState = this.page.locator("lst-empty-state");

    // Wait until either rows OR empty state becomes visible
    await Promise.race([
      rows
        .first()
        .waitFor({ state: "visible" })
        .catch(() => {}),
      emptyState.waitFor({ state: "visible" }).catch(() => {}),
    ]);

    // If empty state is visible → no records
    if (await emptyState.isVisible()) {
      return true;
    }

    // If at least one row exists → not empty
    return (await rows.count()) === 0;
  }

  // Salesforce Reports Module (App Navigation)
  public async navigateToReports(): Promise<void> {
    const reportsTab = this.reportsTab;
    await reportsTab.click();
  }

  //Salesforce Reports List Page
  // Fetches report names
  public async getVisibleReportNames(): Promise<string[]> {
    const reportLinks = this.page.locator('a[href*="/report/"]');
    const count = await reportLinks.count();

    const names: string[] = [];

    for (let i = 0; i < count; i++) {
      names.push((await reportLinks.nth(i).innerText()).trim());
    }

    return names;
  }

  public async openReport(reportName: string): Promise<void> {
    const reportLink = this.page
      .getByRole("link", { name: reportName })
      .first();

    await reportLink.waitFor({ state: "visible" });
    await reportLink.click();

    // Wait for report table
    await this.page.locator("table").first().waitFor({ state: "visible" });
  }

  // Salesforce Report Execution Page (Table View)
  public async getReportColumnHeaders(): Promise<string[]> {
    const headers = this.page.locator("table thead th span.slds-truncate");

    const values = await headers.allTextContents();

    return values.map((v) => v.trim()).filter(Boolean);
  }

  // Salesforce Report Filters Panel
  public async getAppliedFilters(): Promise<string[]> {
    const filters = this.page.locator("div[title='Filters'] span");

    const values = await filters.allTextContents();

    return values.map((v) => v.trim()).filter(Boolean);
  }

  public async getReportFilters(): Promise<
    { field: string; operator: string; value: string }[]
  > {
    const filters = this.page.locator('div[data-aura-class="reportFilter"]');

    const count = await filters.count();
    const result = [];

    for (let i = 0; i < count; i++) {
      const filter = filters.nth(i);

      const field = await filter.locator(".filterField").innerText();
      const operator = await filter.locator(".filterOperator").innerText();
      const value = await filter.locator(".filterValue").innerText();

      result.push({
        field: field.trim(),
        operator: operator.trim().toLowerCase(),
        value: value.trim(),
      });
    }

    return result;
  }

  public async isEmptyStateVisible(): Promise<boolean> {
    const emptyHeading = this.page.locator(
      "lst-empty-state h3.slds-text-heading_medium",
    );

    try {
      await emptyHeading.waitFor({ state: "visible", timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  //Salesforce List View → Column Headers
  public async getAllListViewNames(): Promise<string[]> {
    await this.listViewDropdown.waitFor({ state: "visible" });
    await this.listViewDropdown.click();

    const options = await this.page
      .locator("div[role='option']")
      .allTextContents();

    return options.map((v) => v.trim()).filter(Boolean);
  }

  // Salesforce List View → Select List View from dropdown
  // Used in: Switching between "All Accounts", "My Accounts"
  public async selectListView(viewName: string): Promise<void> {
    await this.listViewDropdown.waitFor({ state: "visible" });
    await this.listViewDropdown.click();

    const option = this.page.getByRole("option", { name: viewName }).first();

    await option.waitFor({ state: "visible" });
    await option.click();

    // Wait until table refreshes
    await this.tableRows.first().waitFor({ state: "visible" });
  }

  public async getVisibleColumnHeaders(): Promise<string[]> {
    await this.tableHeaders.first().waitFor({ state: "visible" });

    const headers = await this.tableHeaders.allTextContents();

    return headers.map((h) => h.trim()).filter(Boolean);
  }

  private normalizeText(value: string | null | undefined): string {
    return (value ?? "").toString().trim().toLowerCase();
  }

  private async safeInnerText(locator: Locator): Promise<string> {
    return (await locator.innerText().catch(() => "")).trim();
  }

  private cleanFieldValue(raw: string): string {
    if (!raw) return "";
    const parts = raw.split("\n").map((p) => p.trim()).filter(Boolean);
    const firstNonChangeLine = parts.find(
      (p) => !this.normalizeText(p).startsWith("change "),
    );
    return (firstNonChangeLine ?? parts[0] ?? "").trim();
  }

  private async waitAndReadCleaned(locator: Locator): Promise<string> {
    if ((await locator.count()) === 0) return "";
    await locator.waitFor({ state: "visible", timeout: 1000 }).catch(() => {});
    await locator.scrollIntoViewIfNeeded().catch(() => {});
    const raw = await this.safeInnerText(locator);
    return this.cleanFieldValue(raw);
  }

  private async tryExactAttributeMatch(frame: Frame, wanted: string): Promise<string> {
    const exactSelectors = [
      `records-record-layout-item[field-label="${wanted}"] .test-id__field-value`,
      `records-record-layout-item[field-label="${wanted}"] lightning-formatted-text`,
      `records-record-layout-item[field-label="${wanted}"] span.owner-name`,
      `records-record-layout-item[field-label="${wanted}"] slot[name="outputField"] lightning-formatted-text`,
    ];
    for (const selector of exactSelectors) {
      const value = await this.waitAndReadCleaned(frame.locator(selector).first());
      if (this.normalizeText(value)) return value;
    }
    return "";
  }

  private fieldTokensMatch(text: string, tokens: string[]): boolean {
    return !!text && tokens.every((token) => text.includes(token));
  }

  private async tryAttributeContainsMatch(
    frame: Frame,
    wantedLower: string,
    wantedTokens: string[],
  ): Promise<string> {
    const xpath = `xpath=//records-record-layout-item[contains(
            translate(@field-label,'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),
            "${wantedLower}"
        )]`;
    const containers = frame.locator(xpath);
    const count = await containers.count();
    for (let i = 0; i < count; i++) {
      const container = containers.nth(i);
      const attr = await container.getAttribute("field-label").catch(() => "");
      const attrNorm = this.normalizeText(attr);
      const visibleLabel = this.normalizeText(
        await container
          .locator(".test-id__field-label, label.slds-form-element__label")
          .first()
          .innerText()
          .catch(() => ""),
      );
      if (!this.fieldTokensMatch(attrNorm, wantedTokens) && !this.fieldTokensMatch(visibleLabel, wantedTokens)) {
        continue;
      }
      const valueLocator = container
        .locator(
          '.test-id__field-value, lightning-formatted-text, span.owner-name, slot[name="outputField"] lightning-formatted-text',
        )
        .first();
      const cleaned = await this.waitAndReadCleaned(valueLocator);
      const normV = this.normalizeText(cleaned);
      if (normV && normV !== wantedLower) return cleaned;
    }
    return "";
  }

  private async tryClassicLabelFallback(frame: Frame, wanted: string): Promise<string> {
    const labelNode = frame
      .locator("span.test-id__field-label, label.slds-form-element__label", { hasText: wanted })
      .first();
    if ((await labelNode.count()) === 0) return "";
    const container = labelNode
      .locator('xpath=ancestor::div[contains(@class,"slds-form-element")][1]')
      .first();
    const valueLocator = container
      .locator(
        ".slds-form-element__control .test-id__field-value, .slds-form-element__control lightning-formatted-text, .slds-form-element__control span.owner-name",
      )
      .first();
    const value = await this.waitAndReadCleaned(valueLocator);
    return this.normalizeText(value) ? value : "";
  }

  private async tryOwnerFallback(frame: Frame): Promise<string> {
    const ownerLocator = frame
      .locator('xpath=//span[contains(@class,"owner-name") and normalize-space()]')
      .first();
    const value = await this.waitAndReadCleaned(ownerLocator);
    return this.normalizeText(value) ? value : "";
  }

  private async resolveFieldValueFromFrame(
    frame: Frame,
    wanted: string,
    wantedLower: string,
    wantedTokens: string[],
  ): Promise<string> {
    const exactValue = await this.tryExactAttributeMatch(frame, wanted);
    if (exactValue) return exactValue;

    const containsValue = await this.tryAttributeContainsMatch(frame, wantedLower, wantedTokens);
    if (containsValue) return containsValue;

    const classicValue = await this.tryClassicLabelFallback(frame, wanted);
    if (classicValue) return classicValue;

    if (wantedLower === "owner" || wantedLower.includes("owner")) {
      return this.tryOwnerFallback(frame);
    }

    return "";
  }

  //handles lightning dom, dynamic rendering, fallback strategies, frames handling
  async getFieldValue(label: string, timeout = 20_000): Promise<string> {
    if (!label) throw new Error("getFieldValue: label required");

    const wanted = label.trim();
    const wantedLower = wanted.toLowerCase();
    const wantedTokens = wantedLower.split(" ").filter(Boolean);
    const start = Date.now();

    // allow the Lightning page to settle
    await this.page.waitForLoadState("domcontentloaded").catch(() => {});
    await this.page
      .locator('[role="status"], .slds-spinner')
      .first()
      .waitFor({ state: "hidden", timeout: 2000 })
      .catch(() => {});

    while (Date.now() - start < timeout) {
      for (const frame of this.page.frames()) {
        try {
          const value = await this.resolveFieldValueFromFrame(frame, wanted, wantedLower, wantedTokens);
          if (value) return value;
        } catch {
          // ignore frame errors
        }
      }

      await this.page.waitForLoadState("domcontentloaded").catch(() => {});
    }

    // If completely failed — show diagnostics
    const frameInfo: Array<{ url: string; records: number; slds: number }> = [];
    for (const frame of this.page.frames()) {
      frameInfo.push({
        url: frame.url(),
        records: await frame.locator("records-record-layout-item").count().catch(() => -1),
        slds: await frame.locator("div.slds-form-element").count().catch(() => -1),
      });
    }

    throw new Error(
      `getFieldValue: timed out after ${timeout}ms for label "${label}".\nFrames:\n${JSON.stringify(frameInfo, null, 2)}`,
    );
  }

  //Heavy Method - use only when validating options
  public async getPicklistOptionsByLabel(
    fieldLabel: string,
    timeout = 30_000,
  ): Promise<string[]> {
    // Ensure page is loaded
    await this.page.waitForLoadState("domcontentloaded");

    const fieldLabelLocator = this.page
      .locator(`span.test-id__field-label:has-text("${fieldLabel}")`)
      .first();

    // Try to bring field into DOM by real window scrolling
    for (let i = 0; i < 8; i++) {
      if ((await fieldLabelLocator.count()) > 0) {
        break;
      }

      // Real window scroll (triggers Lightning lazy rendering)
      await this.page.evaluate(() => {
        window.scrollBy(0, window.innerHeight);
      });

      await this.page.waitForLoadState("domcontentloaded").catch(() => {});
    }

    await fieldLabelLocator.waitFor({ state: "visible", timeout });
    await fieldLabelLocator.scrollIntoViewIfNeeded();

    const fieldContainer = fieldLabelLocator
      .locator("xpath=ancestor::div[contains(@class,'slds-form-element')]")
      .first();

    const editButton = fieldContainer.locator(
      `button[title="Edit ${fieldLabel}"]`,
    );

    await editButton.waitFor({ state: "visible", timeout });
    await editButton.click();

    const dropdownButton = this.page.locator(
      `button[aria-label="${fieldLabel}"]`,
    );

    await dropdownButton.waitFor({ state: "visible", timeout });
    await dropdownButton.click();

    const options = this.page.locator(
      "lightning-base-combobox-item span.slds-media__body span",
    );

    await options.first().waitFor({ state: "visible", timeout });

    const values = (await options.allTextContents())
      .map((v) => v.trim())
      .filter((v) => v && v !== "--None--");

    await this.page.keyboard.press("Escape");

    return values;
  }

  public async getMultiSelectOptionsByLabel(
    fieldLabel: string,
    timeout = 30_000,
  ): Promise<string[]> {
    const fieldLabelLocator = this.page
      .locator(`span.test-id__field-label:has-text("${fieldLabel}")`)
      .first();

    await fieldLabelLocator.waitFor({ state: "visible", timeout });

    const fieldContainer = fieldLabelLocator
      .locator("xpath=ancestor::div[contains(@class,'slds-form-element')]")
      .first();

    const editButton = fieldContainer.locator(
      `button[title="Edit ${fieldLabel}"]`,
    );

    await editButton.click();

    // Multi select available options
    const options = this.page.locator(
      "lightning-dual-listbox span.slds-truncate",
    );

    await options.first().waitFor({ state: "visible", timeout });

    return (await options.allTextContents())
      .map((v) => v.trim())
      .filter(Boolean);
  }

  // Salesforce Lookup Field (Record Page)
  // Used in: Account Owner, Lookup fields
  public async getLookupValueByLabel(
    fieldLabel: string,
    timeout = 30_000,
  ): Promise<string> {
    const fieldLabelLocator = this.page
      .locator(`span.test-id__field-label:has-text("${fieldLabel}")`)
      .first();

    await fieldLabelLocator.waitFor({ state: "visible", timeout });

    const valueLocator = fieldLabelLocator
      .locator("xpath=ancestor::div[contains(@class,'slds-form-element')]")
      .locator("a");

    await valueLocator.waitFor({ state: "visible", timeout });

    return (await valueLocator.textContent())?.trim() || "";
  }

  public async getTextValueByLabel(
    fieldLabel: string,
    timeout = 30000,
  ): Promise<string> {
    await this.page.waitForLoadState("domcontentloaded");

    await this.page
      .locator("span:has-text('Employee Details')")
      .scrollIntoViewIfNeeded();

    await this.page.waitForLoadState("domcontentloaded").catch(() => {});

    //Locate container
    const container = this.page.locator("div.slds-form-element").filter({
      has: this.page.locator("span.test-id__field-label", {
        hasText: fieldLabel,
      }),
    });

    await container.first().waitFor({ state: "visible", timeout });

    //Extract value
    const valueLocator = container
      .locator(
        "span.test-id__field-value a, span.test-id__field-value lightning-formatted-text, span.test-id__field-value",
      )
      .first();

    await valueLocator.waitFor({ state: "visible", timeout });

    return (await valueLocator.innerText()).trim();
  }

  // Salesforce Inline Edit (Record Page - Dynamic Forms)
  // Opens dropdown inside inline edit mode
  async openInlineDropdown(fieldLabel: string, timeout = 10000): Promise<void> {
    const label = fieldLabel.trim();
    const container = this.page.locator(
      `records-record-layout-item[field-label="${label}"]`,
    );
    await container.scrollIntoViewIfNeeded().catch(() => {});
    await container.waitFor({ state: "visible", timeout });
    const editBtn = container
      .locator("button.test-id__inline-edit-trigger, button[title^='Edit']")
      .first();
    await editBtn.click();

    const dropdown = container
      .locator(
        "button[role='combobox'], div[role='combobox'], lightning-base-combobox",
      )
      .first();
    await dropdown.waitFor({ state: "visible", timeout }).catch(() => {});
    await dropdown.click();
  }

  // Salesforce Combobox Options (LWC)
  // Selects value after dropdown opens
  async selectInlineDropdownValue(
    optionText: string,
    timeout = 10_000,
  ): Promise<void> {
    const option = this.page
      .locator("lightning-base-combobox-item span.slds-truncate", {
        hasText: optionText,
      })
      .first();
    await option.waitFor({ state: "visible", timeout });
    await option.scrollIntoViewIfNeeded().catch(() => {});
    await option.click();
  }

  async verifyInlineDropdownValue(value: string): Promise<void> {
    // 1) Locate any option in the open lightning combobox
    const option = this.page
      .getByRole("option", { name: new RegExp(value, "i") }) // case-insensitive
      .first();

    // 2) Wait for it and assert visibility
    await option.waitFor({ state: "visible", timeout: 10_000 });
    let fieldLabel = "unknown field";
    try {
      const labelLocator = option.locator(
        "xpath=ancestor::records-record-layout-item[1]//label",
      );
      fieldLabel = (await labelLocator.textContent())?.trim() || fieldLabel;
    } catch {
      //Intentionally ignored - label may not always be present
    }
    console.log(
      `The new value "${value}" is successfully found in the field "${fieldLabel}".`,
    );
  }

  async isInlineDropdownValuePresent(value: string): Promise<boolean> {
    const option = this.page
      .getByRole("option", { name: new RegExp(value, "i") })
      .first();

    try {
      await option.waitFor({ state: "visible", timeout: 10_000 });
      return true;
    } catch {
      return false;
    }
  }

  public async getAllSectionTitles(): Promise<string[]> {
    const count = await this.sectionsUnderDetails.count();
    const titles: string[] = [];
    for (let i = 0; i < count; i++) {
      titles.push((await this.sectionsUnderDetails.nth(i).innerText()).trim());
    }
    return titles;
  }

  async isRelatedTabVisible(): Promise<boolean> {
    return await this.relatedListsTab.isVisible();
  }

  async clickRelatedListTab(): Promise<void> {
    await this.relatedListsTab.waitFor({ state: "visible", timeout: 5000 });
    await this.relatedListsTab.click();
  }

  //Salesforce List View → Open Record
  // Clicks first row record
  public async openAnyRecord(timeout = 20_000): Promise<this> {
    this.logInfo("Opening first record in list view");

    const firstRow = this.page.locator("table tbody tr").first();
    await firstRow.waitFor({ state: "visible", timeout });

    const anchor = firstRow.locator("a").first();
    await anchor.click({ timeout });

    return this;
  }

  async isRelatedCardVisible(cardTitle: string): Promise<boolean> {
    return await this.page
      .locator('a[href*="/related/"] span.slds-truncate', {
        hasText: cardTitle,
      })
      .first()
      .isVisible();
  }
  async getAllRelatedListTitles(): Promise<string[]> {
    const relatedLists = this.page.locator(
      'a[href*="/related/"] span.slds-truncate',
    );
    const count = await relatedLists.count();
    const titles: string[] = [];
    for (let i = 0; i < count; i++) {
      titles.push((await relatedLists.nth(i).innerText()).trim());
    }

    return titles;
  }

  //Search and select list view
  async goToListView(listViewName: string): Promise<this> {
    await this.picklistIcon.waitFor({ state: "visible", timeout: 30_000 });
    await this.picklistIcon.click();
    await this.listSearchCombobox.click();
    await this.type("input[role='combobox']", listViewName);
    const listViewItem = this.page
      .locator(
        `div.slds-listbox lightning-base-combobox-formatted-text:has-text("${listViewName}")`,
      )
      .first();

    await listViewItem.waitFor({ state: "visible" });
    await listViewItem.click();
    return this;
  }

  async globalSearchAndOpen(recordId: string, timeout = 30000): Promise<void> {
    // Step 1: Focus search
    await this.globalSearchButton.waitFor({ state: "visible", timeout });
    await this.globalSearchButton.click();

    await this.globalSearchInput.fill("");
    await this.globalSearchInput.click();

    // Step 2: Type slowly (important for Salesforce)
    await this.globalSearchInput.pressSequentially(recordId, { delay: 150 });

    // -------------------------------
    // STEP 3: Try DROPDOWN first
    // -------------------------------
    const dropdownOption = this.page
      .locator('[role="option"]')
      .filter({ hasText: recordId })
      .first();

    const dropdownVisible = await dropdownOption
      .waitFor({ state: "visible", timeout: 3000 })
      .then(() => true)
      .catch(() => false);

    if (dropdownVisible) {
      console.log("Dropdown found → clicking");

      await Promise.all([
        this.page.waitForURL(/\/lightning\/r\/.*\/view/, { timeout }),
        dropdownOption.click(),
      ]);

      return;
    }

    // -------------------------------
    // STEP 4: FALLBACK → ENTER SEARCH
    // -------------------------------
    console.log("Dropdown not found → using Enter");

    // 🔥 Important fixes for Salesforce
    await this.globalSearchInput.press("Tab"); // trigger blur
    await this.globalSearchInput.press("Enter");

    // -------------------------------
    // STEP 5: HANDLE RESULT PAGE
    // -------------------------------

    // 🔥 FIX: Target correct section (avoid hidden elements)
    const resultLink = this.page
      .locator('div:has-text("US Inbound Queries")')
      .locator("a")
      .filter({ hasText: recordId })
      .first();

    await resultLink.waitFor({ state: "visible", timeout });

    // Extra stability (Salesforce lazy rendering)
    await resultLink.scrollIntoViewIfNeeded();

    // -------------------------------
    // STEP 6: CLICK
    // -------------------------------
    await Promise.all([
      this.page.waitForURL(/\/lightning\/r\/.*\/view/, { timeout }),
      resultLink.click(),
    ]);
  }

  async isListViewLoaded(
    listViewName: string,
    timeout = 10_000,
  ): Promise<boolean> {
    const header = this.page.locator(
      `span.slds-page-header__title:has-text("${listViewName}")`,
    );
    try {
      await header.waitFor({ state: "visible", timeout });
      return true;
    } catch {
      return false;
    }
  }

  //Salesforce Lightning Combobox (LWC)
  // Used in: Create/Edit forms, custom forms (like US Inbound)
  // NOTE: Not <select>, but button/div with role="combobox"
  public async selectPicklist(label: string, value: string): Promise<void> {
    // Mapping for special Salesforce fields
    const fieldMapping: Record<string, string> = {
      "Is this project U.S Prime": 'button[name="usPrimeOrHomeFirmPrime"]',
    };

    let dropdown;

    if (fieldMapping[label]) {
      // Use stable locator
      dropdown = this.page.locator(fieldMapping[label]);
    } else {
      // Default generic approach
      dropdown = this.page.getByRole("combobox", {
        name: new RegExp(label, "i"),
      });
    }

    await dropdown.waitFor({ state: "visible" });
    await dropdown.click();

    const option = this.page.getByRole("option", {
      name: new RegExp(value, "i"),
    });

    await option.waitFor({ state: "visible" });
    await option.click();
  }

  //Salesforce Dual Listbox (LWC Component)
  async selectOnDualListBox(optionText: string): Promise<void> {
    if (!optionText) {
      throw new Error("❌ optionText is undefined");
    }

    // 1. Select from LEFT list (Available Options)
    const availableList = this.page.locator("ul.slds-listbox").first();

    const option = availableList.getByText(optionText, { exact: true });

    await option.click();

    // 2. Click move right button (>)
    const moveRightButton = this.page.locator(
      'button[title="Move selection to Selected Options"]',
    );

    await moveRightButton.click();
  }

  //Under Related tab
  async isEmailSectionEmpty(): Promise<boolean> {
    // Step 1: Click Related tab
    await this.page.getByRole("tab", { name: "Related" }).click();

    // Step 2: Wait for Activity History section
    const activitySection = this.page
      .locator("records-lwc-related-list")
      .filter({
        has: this.page.locator("span:has-text('Activity History')"),
      })
      .first();

    await activitySection.waitFor({ state: "visible" });

    // Step 3: Get rows
    const rows = activitySection.locator("tbody tr");

    const count = await rows.count();

    console.log("Email count (Activity History):", count);

    return count === 0;
  }

  //Under Related tab
  async isAttachmentSectionEmpty(): Promise<boolean> {
    await this.page.getByRole("tab", { name: "Related" }).click();

    const attachmentSection = this.page
      .locator("records-lwc-related-list")
      .filter({
        has: this.page.locator("span:has-text('Attachments')"),
      });

    await attachmentSection.scrollIntoViewIfNeeded();

    const rows = attachmentSection.locator("tbody tr");

    const count = await rows.count();

    return count === 0;
  }

  // Emails table (scoped)
  private getEmailsTable() {
    return this.page.locator("records-lwc-related-list").filter({
      has: this.page.locator("span:has-text('Emails')"),
    });
  }

  // Attachments table (scoped)
  private getAttachmentsTable() {
    return this.page.locator("records-lwc-related-list").filter({
      has: this.page.locator("span:has-text('Attachments')"),
    });
  }
  async getAllEmails(): Promise<string[]> {
    await this.page.getByRole("tab", { name: "Related" }).click();

    const activitySection = this.page
      .locator("records-lwc-related-list")
      .filter({
        has: this.page.locator("span:has-text('Activity History')"),
      })
      .first();

    await activitySection.waitFor({ state: "visible" });

    const rows = activitySection.locator("tbody tr");

    const count = await rows.count();

    const emails: string[] = [];

    for (let i = 0; i < count; i++) {
      const text = await rows.nth(i).innerText();
      emails.push(text);
    }

    console.log("Emails:", emails);

    return emails;
  }

  async getAttachments(): Promise<string[]> {
    // Go to Related tab
    await this.relatedTab.click();

    const table = this.getAttachmentsTable();

    // Scroll to Attachments section
    await table.scrollIntoViewIfNeeded();

    const rows = table.locator("tbody tr");

    await rows
      .first()
      .waitFor({ state: "visible", timeout: 10000 })
      .catch(() => {});

    const count = await rows.count();

    const attachments: string[] = [];

    for (let i = 0; i < count; i++) {
      const rowText = await rows.nth(i).innerText();
      attachments.push(rowText.trim());
    }

    return attachments;
  }

  async getActivityHistoryCount(): Promise<number> {
    const quickLink = this.page
      .locator('a:has-text("Activity History")')
      .last();

    await quickLink.waitFor({ state: "attached" });

    const text = await quickLink.innerText();

    console.log("Activity count:", text);

    const match = /\d+/.exec(text);
    return match ? Number.parseInt(match[0], 10) : 0;
  }
  async uploadAttachment(filePath: string): Promise<void> {
    // Step 1: Go to Related tab
    await this.page.getByRole("tab", { name: "Related" }).click();

    // Step 2: Wait for Upload button
    const uploadBtn = this.page
      .getByRole("button", { name: "Upload Files" })
      .first();
    await uploadBtn.scrollIntoViewIfNeeded();

    // Step 3: Capture file chooser BEFORE click
    const [fileChooser] = await Promise.all([
      this.page.waitForEvent("filechooser"),
      uploadBtn.click(), // triggers chooser
    ]);

    // 🔥 Step 4: Provide file (this PREVENTS OS popup issue)
    await fileChooser.setFiles(filePath);

    // Step 5: Click Done (Salesforce modal)
    const doneBtn = this.page.getByRole("button", { name: "Done" });
    await doneBtn.waitFor({ state: "visible" });
    await doneBtn.click();

    // Step 6: Wait for modal to disappear
    await doneBtn.waitFor({ state: "detached" });
  }

  async getAttachmentCount(): Promise<number> {
    const quickLink = this.page
      .locator('a:has-text("Notes & Attachments")')
      .last();

    await quickLink.waitFor({ state: "attached" });

    const text = await quickLink.innerText();

    console.log("Attachment count:", text);

    const match = /\d+/.exec(text);
    return match ? Number.parseInt(match[0], 10) : 0;
  }
  async refreshPageAndWait(): Promise<void> {
    await this.page.reload();

    // Step 1: Basic load
    await this.page.waitForLoadState("domcontentloaded");

    // Step 2: Network settle
    //await this.page.waitForLoadState("networkidle");

    // Step 3: Wait for any spinner to disappear (Salesforce specific)
    const spinner = this.page.locator('[role="status"], .slds-spinner');

    if (await spinner.count()) {
      await spinner.first().waitFor({ state: "hidden", timeout: 10000 });
    }

    // Step 4: Re-check for transient spinner after reload settles
    await spinner.first().waitFor({ state: "hidden", timeout: 10000 }).catch(() => {});
  }



async switchToFirstTab(): Promise<this> {
    const pages = this.page.context().pages();

    // Switch to first tab (index 0)
    await pages[0].bringToFront();

    return this;
}








}

