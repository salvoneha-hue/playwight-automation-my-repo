import { Page, Locator, Frame } from "@playwright/test";
import { BasePage } from "./basePage";

export class MailboxSyncRecordPage extends BasePage {
  private readonly emailTileLink: Locator;
  private readonly emailStatus: Locator;
  private readonly logoutLink: Locator;

  private byLabel(label: string): Locator {
    return this.page.locator(
      `div.slds-form-element:has(span.test-id__field-label:has-text("${label}"))`
    );
  }

  private async ensureVisible(locator: Locator, timeout = 10_000): Promise<void> {
    await locator.waitFor({ state: "visible", timeout });
    const isVisible = await locator.isVisible().catch(() => false);
    if (!isVisible) {
      throw new Error("Expected locator to be visible, but it was not visible.");
    }
  }

  private async ensureCount(locator: Locator, expectedCount: number): Promise<void> {
    const actualCount = await locator.count();
    if (actualCount !== expectedCount) {
      throw new Error(`Expected count ${expectedCount}, but found ${actualCount}.`);
    }
  }

  private normalizeText(value: string | null | undefined): string {
    return (value ?? "").toString().trim().toLowerCase();
  }

  private async safeInnerText(locator: Locator): Promise<string> {
    return (await locator.innerText().catch(() => "")).trim();
  }

  private cleanFieldValue(raw: string): string {
    if (!raw) return "";

    const parts = raw
      .split("\n")
      .map((part) => part.trim())
      .filter(Boolean);

    const firstNonChangeLine = parts.find(
      (part) => !this.normalizeText(part).startsWith("change ")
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

  private tokensMatch(text: string, tokens: string[]): boolean {
    return !!text && tokens.every((token) => text.includes(token));
  }

  private async tryAttributeContainsMatch(
    frame: Frame,
    wantedLower: string,
    wantedTokens: string[]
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
          .catch(() => "")
      );

      if (!this.tokensMatch(attrNorm, wantedTokens) && !this.tokensMatch(visibleLabel, wantedTokens)) {
        continue;
      }

      const valueLocator = container
        .locator(
          '.test-id__field-value, lightning-formatted-text, span.owner-name, slot[name="outputField"] lightning-formatted-text'
        )
        .first();

      const cleanedValue = await this.waitAndReadCleaned(valueLocator);
      const normalizedValue = this.normalizeText(cleanedValue);
      if (normalizedValue && normalizedValue !== wantedLower) {
        return cleanedValue;
      }
    }

    return "";
  }

  private async tryClassicLabelFallback(frame: Frame, wanted: string): Promise<string> {
    const labelNode = frame
      .locator("span.test-id__field-label, label.slds-form-element__label", {
        hasText: wanted,
      })
      .first();

    if ((await labelNode.count()) === 0) return "";

    const container = labelNode
      .locator('xpath=ancestor::div[contains(@class,"slds-form-element")][1]')
      .first();

    const valueLocator = container
      .locator(
        ".slds-form-element__control .test-id__field-value, .slds-form-element__control lightning-formatted-text, .slds-form-element__control span.owner-name"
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
    wantedTokens: string[]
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

  private async getFieldValueDiagnostics(): Promise<Array<{ url: string; records: number; slds: number }>> {
    const frameInfo = [] as Array<{ url: string; records: number; slds: number }>;

    for (const frame of this.page.frames()) {
      frameInfo.push({
        url: frame.url(),
        records: await frame
          .locator("records-record-layout-item")
          .count()
          .catch(() => -1),
        slds: await frame
          .locator("div.slds-form-element")
          .count()
          .catch(() => -1),
      });
    }

    return frameInfo;
  }

  constructor(page: Page) {
    super(page);
    this.emailTileLink = this.page.locator("h3.slds-tile__title >> a", {
      hasText: "EMAIL",
    });
    this.emailStatus = this.page.locator("span[title='Sent']");
    this.logoutLink = this.page.getByRole('link', { name: 'Log out as Immigration' });
  }

  async getFieldValue(label: string, timeout = 20_000): Promise<string> {
    if (!label) throw new Error("getFieldValue: label required");

    const wanted = label.trim();
    const wantedLower = wanted.toLowerCase();
    const wantedTokens = wantedLower.split(" ").filter(Boolean);
    const start = Date.now();

    // allow the Lightning page to settle
    await this.page.waitForLoadState("networkidle").catch(() => {});
    await this.waitForTimeout(200);

    while (Date.now() - start < timeout) {
      for (const frame of this.page.frames()) {
        try {
          const value = await this.resolveFieldValueFromFrame(
            frame,
            wanted,
            wantedLower,
            wantedTokens
          );
          if (value) return value;
        } catch {
          // ignore frame errors
        }
      }

      await this.waitForTimeout(300);
    }

    // =========================================================
    // If completely failed — show diagnostics
    // =========================================================
    const frameInfo = await this.getFieldValueDiagnostics();

    throw new Error(
      `getFieldValue: timed out after ${timeout}ms for label "${label}".\nFrames:\n${JSON.stringify(
        frameInfo,
        null,
        2
      )}`
    );
  }
  public async waitForPageLoad(timeout = 10_000): Promise<void> {
    try {
      // wait for any unique stable element on this page (adjust selector if needed)
      await this.page
        .locator("span.test-id__field-label:has-text('Record Type')")
        .first()
        .waitFor({ state: "visible", timeout });
    } catch {
      // fallback if label not found immediately
      await this.page.waitForLoadState("domcontentloaded", { timeout });
    }
  }

  async getEmailStatus(): Promise<string> {
    await this.emailStatus.waitFor({ state: "visible", timeout: 5_000 });
    return await this.emailStatus.innerText();
  }

  async openInlineDropdown(fieldLabel: string, timeout = 10000): Promise<void> {
    const label = fieldLabel.trim();
    const container = this.page.locator(
      `records-record-layout-item[field-label="${label}"]`
    );
    await container.scrollIntoViewIfNeeded().catch(() => {});
    await container.waitFor({ state: "visible", timeout });
    const editBtn = container
      .locator("button.test-id__inline-edit-trigger, button[title^='Edit']")
      .first();
    await editBtn.click();

    const dropdown = container
      .locator(
        "button[role='combobox'], div[role='combobox'], lightning-base-combobox"
      )
      .first();
    // Salesforce inline edit sometimes re-renders slowly; small buffer helps.
    await this.waitForTimeout(1000);
    await dropdown.click();
  }

  async selectInlineDropdownValue(
    optionText: string,
    timeout = 10_000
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
    await this.ensureVisible(option, 10_000);
    let fieldLabel = "unknown field";
    try {
      const labelLocator = option.locator(
        "xpath=ancestor::records-record-layout-item[1]//label"
      );
      fieldLabel = (await labelLocator.textContent())?.trim() || fieldLabel;
    } catch {
      fieldLabel = "unknown field";
    }
    console.log(
      `The new value "${value}" is successfully found in the field "${fieldLabel}".`
    );
  }



async expectFieldEquals(label: string, expected: string): Promise<void> {
const item = this.page.getByRole('listitem').filter({ hasText: label }).first();
await this.ensureVisible(item.locator(`:text-is("${expected}")`).first(), 10000);
console.log(`✅ ${label} is ${expected}`);
}


async Consultingpermbutton(buttonText: string): Promise<void> {
    const button = this.page.getByRole('button', { name: buttonText });
    await this.ensureVisible(button, 10000);
    console.log(`✅ ${buttonText} button is visible`);
  }



async expectOwnerEquals(expected: string): Promise<void> {
await this.ensureVisible(this.page.getByText(expected, { exact: true }));
 console.log(`✅ Owner is ${expected}`);
}

async ownerEquals(expected: string): Promise<void> {
await this.page.getByRole('link', { name: /^IXT-\d+$/ }).first().click() 
await this.waitForTimeout(5000);
await this.ensureVisible(this.page.getByText(expected, { exact: true }).nth(1));
console.log(`✅ Owner is ${expected}`);
}

async selectListViewByName(listViewName: string): Promise<void> {
  await this.page.getByRole('link', { name: 'Immigration Mailbox Sync' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('button', { name: 'Select a List View:' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByTitle(listViewName).click();
  await this.waitForTimeout(5000);
}

async firstIXTRecord(): Promise<void> {
await this.page.getByRole('link', { name: /^IXT-\d+$/ }).first().click() 
await this.waitForTimeout(5000);
}


async immigrationMailboxSyncHistory(): Promise<void> {
  
  await this.page.getByRole('button', { name: 'Edit Practitioner Name' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('button', { name: 'Clear Practitioner Name' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('combobox', { name: 'Practitioner Name' }).fill('neha');
  await this.waitForTimeout(5000);
  await this.page.getByRole('option', { name: 'Neha Kumari Employee' }).locator('svg').click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('button', { name: 'Save' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('button', { name: 'Edit Description', exact: true }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('textbox', { name: 'Description' }).click();
  await this.waitForTimeout(2000);
  await this.page.getByRole('textbox', { name: 'Description' }).fill('test');
  await this.waitForTimeout(2000);
  await this.page.getByRole('button', { name: 'Save' }).click();
  await this.waitForTimeout(2000);
  await this.page.getByRole('tab', { name: 'Related' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('link', { name: /^Immigration Mailbox Sync History/ }).click();
  await this.waitForTimeout(5000);

    // Validations (presence/visibility of fields)
    
      
  await this.ensureVisible(this.page.getByRole('grid').getByText('Description').first(), 10_000);

  await this.ensureVisible(this.page.getByRole('grid').getByText('Practitioner Name', { exact: true }), 10_000);

  await this.ensureVisible(this.page.getByRole('grid').getByText('Practitioner Name (text)'), 10_000);

  console.log('✅ Immigration Mailbox Sync History: Validated Description, Practitioner Name, Practitioner Name (text)');
  }


async immigrationMailboxSyncHistorynontracked(): Promise<void> {
  await this.page.getByRole('button', { name: 'Edit Source' }).scrollIntoViewIfNeeded();
  await this.page.mouse.wheel(0, 100);
  await this.page.getByRole('button', { name: 'Edit Source' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('combobox', { name: 'Source' }).scrollIntoViewIfNeeded();
  await this.page.getByRole('combobox', { name: 'Source' }).click();
  await this.page.getByRole('option', { name: 'Form' }).click();
  await this.waitForTimeout(4000);
  await this.page.getByRole('button', { name: 'Save' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('button', { name: 'Edit Function' }).scrollIntoViewIfNeeded();
  await this.page.getByRole('button', { name: 'Edit Function' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('combobox', { name: 'Function' }).click();
  await this.waitForTimeout(4000);
  await this.page.getByTitle('Employees', { exact: true }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('button', { name: 'Save' }).click();
  await this.waitForTimeout(5000);
  await this.page.getByRole('tab', { name: 'Related' }).click();
  await this.waitForTimeout(5000);
  await this.page.mouse.wheel(0, 600);
  await this.page.getByRole('link', { name: /^Immigration Mailbox Sync History/ }).scrollIntoViewIfNeeded();
  await this.page.getByRole('link', { name: /^Immigration Mailbox Sync History/ }).click();
  await this.waitForTimeout(5000);
  // Within the grid scope
const grid = this.page.getByRole('grid');

await this.ensureCount(grid.getByText('Source', { exact: true }), 0);

await this.ensureCount(grid.getByText('Function', { exact: true }), 0);
}

async immigrationMailboxSyncHistoryoldfields(): Promise<void> {
  await this.page.getByRole('button', { name: 'Edit Case Status' }).scrollIntoViewIfNeeded();
  await this.page.getByRole('button', { name: 'Edit Case Status' }).click();
  await this.waitForTimeout(4000);
  await this.page.getByRole('combobox', { name: 'Case Status' }).click();
  await this.waitForTimeout(4000);
  await this.page.getByRole('option', { name: 'Open', exact: true }).click();
  await this.waitForTimeout(4000);
  await this.page.getByRole('button', { name: 'Save' }).click();
  await this.waitForTimeout(4000);
  await this.page.getByRole('button', { name: 'Edit Priority' }).scrollIntoViewIfNeeded();
  await this.page.getByRole('button', { name: 'Edit Priority' }).click();
  await this.page.getByRole('combobox', { name: 'Priority' }).click();
  await this.waitForTimeout(4000);
  await this.page.getByRole('option', { name: 'High' }).click();
  await this.waitForTimeout(4000);
  await this.page.getByRole('button', { name: 'Save' }).click();
  await this.waitForTimeout(2000);
  await this.page.getByRole('tab', { name: 'Related' }).click();
  await this.waitForTimeout(5000);
  await this.page.mouse.wheel(0, 600);
  await this.page.getByRole('link', { name: /^Immigration Mailbox Sync History/ }).scrollIntoViewIfNeeded();
  await this.page.getByRole('link', { name: /^Immigration Mailbox Sync History/ }).click();
  await this.waitForTimeout(5000);

    // Validations (presence/visibility of fields)
    
      
  await this.ensureVisible(this.page.getByRole('grid').getByText('Case Status').first(), 10_000);

  await this.ensureVisible(this.page.getByRole('grid').getByText('Priority', { exact: true }), 10_000);
  }


async tagpicklistvalues(): Promise<void> {
  await this.page.getByRole('button', { name: 'Edit Tag' }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.page.getByRole('option', { name: 'Exxon' }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.page.getByText('SEA Travel', { exact: true }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.page.getByText('Sent to Admin', { exact: true }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.page.getByText('Sent to MF', { exact: true }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.page.getByText('Waiting on Permiso', { exact: true }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.page.getByText('Waiting on Talent', { exact: true }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.page.getByText('Waiting on Traveler', { exact: true }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.page.getByText('Waiting on Travisa', { exact: true }).click();
  await this.page.getByRole('button', { name: 'Save' }).click();
}

async nottagpicklistvalues(): Promise<void> {
  await this.page.getByRole('button', { name: 'Edit Tag' }).click();
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.ensureCount(this.page.getByRole('option', { name: 'Exxon' }), 0);
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.ensureCount(this.page.getByRole('option', { name: 'SEA Travel' }), 0);
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.ensureCount(this.page.getByRole('option', { name: 'Sent to Admin' }), 0);
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.ensureCount(this.page.getByRole('option', { name: 'Sent to MF' }), 0);
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.ensureCount(this.page.getByRole('option', { name: 'Waiting on Permiso' }), 0);
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.ensureCount(this.page.getByRole('option', { name: 'Waiting on Talent' }), 0);
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.ensureCount(this.page.getByRole('option', { name: 'Waiting on Traveler' }), 0);
  await this.page.getByRole('combobox', { name: 'Tag' }).click();
  await this.ensureCount(this.page.getByRole('option', { name: 'Waiting on Travisa' }), 0);
  await this.page.getByRole('button', { name: 'Save' }).click();
}


async relatedtab(): Promise<void> {
  await this.page.getByRole('tab', { name: 'Related' }).click();
  }



 
async nonconsulting(label: string, notExpected: string): Promise<void> {
  const item = this.page
    .getByRole('listitem')
    .filter({ hasText: label })
    .first();

  const valueLocator = item.locator(`:text-is("${notExpected}")`);

  // Ensure the element does NOT exist
  await this.waitForTimeout(500); // small stability wait (optional)
  const count = await valueLocator.count();

  if (count > 0) {
    throw new Error(`❌ ${label} should not have value ${notExpected}, but it was found`);
  }

  console.log(`✅ ${label} does not have value ${notExpected}`);
}


async permbuttonnotvisible(buttonText: string): Promise<void> {
  const button = this.page.getByRole('button', { name: buttonText });

  const count = await button.count();

  if (count > 0) {
    const isVisible = await button.first().isVisible();
    if (isVisible) {
      throw new Error(`❌ ${buttonText} button is visible, but it should not be`);
    }
  }

  console.log(`✅ ${buttonText} button is not visible on the page`);
}


async blankbusinessvalue(label: string): Promise<void> {
  const fieldContainer = this.byLabel(label).first();
  await this.ensureVisible(fieldContainer, 3_000);

  let value = "";

  const candidates = fieldContainer.locator(
    [
      'input:not([type="hidden"])',
      'textarea',
      '.test-id__field-value lightning-formatted-text',
      '.test-id__field-value lightning-formatted-date-time',
      '.test-id__field-value .slds-truncate',
      'slot[name="outputField"] lightning-formatted-text',
      'slot[name="outputField"] lightning-formatted-date-time',
    ].join(", "),
  );

  const count = await candidates.count();
  for (let i = 0; i < count; i++) {
    const candidate = candidates.nth(i);
    const inputValue = (await candidate.inputValue().catch(() => "")).trim();
    if (inputValue) {
      value = inputValue;
      break;
    }

    const candidateText = ((await candidate.textContent()) || "").trim();
    if (candidateText && !/select a date|format:/i.test(candidateText)) {
      value = candidateText;
      break;
    }
  }

  if (!value) {
    const fallback = (await fieldContainer.innerText().catch(() => "")).trim();
    const cleaned = fallback
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .find(
        (line) =>
          line.toLowerCase() !== label.trim().toLowerCase() &&
          !/^change\b|^edit\b/i.test(line) &&
          !/select a date|format:/i.test(line),
      );
    value = (cleaned ?? "").trim();
  }

  const normalizedValue = value.toLowerCase();
  const ignoredValues = new Set(["change", "edit", "--none--"]);

  if (value && !ignoredValues.has(normalizedValue)) {
    throw new Error(`❌ ${label} is not blank. Found value: "${value}"`);
  }

  console.log(`✅ ${label} has a blank value`);
}




  

}
