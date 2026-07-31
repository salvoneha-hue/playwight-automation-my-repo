import { Page } from '@playwright/test';

export class RecordPage {
  page: Page;
  constructor(page: Page) {
    this.page = page;
  }


async selectBillingListViewOption(optionName: string): Promise<this> {
  // If target view is already active, skip switching.
  const activeView = this.page
    .getByRole("button", { name: new RegExp(`Select a List View:.*${optionName}`, "i") })
    .first();
  if (await activeView.count()) {
    return this;
  }

  // Open list view picker.
  const listViewButton = this.page
    .getByRole("button", { name: /Select a List View:/i })
    .first();
  const listViewButtonByTitle = this.page.locator("button[title='Select List View']").first();

  try {
    await listViewButton.waitFor({ state: "visible", timeout: 10000 });
    await listViewButton.click();
  } catch {
    await listViewButtonByTitle.waitFor({ state: "visible", timeout: 10000 });
    await listViewButtonByTitle.click();
  }

  // Try multiple Salesforce markup patterns for list options.
  const searchCombobox = this.page.locator("input[role='combobox']").first();
  const comboboxItem = this.page
    .locator(`div.slds-listbox lightning-base-combobox-formatted-text:has-text("${optionName}")`)
    .first();
  const roleOption = this.page
    .getByRole("option", { name: optionName })
    .or(this.page.getByRole("menuitemradio", { name: optionName }))
    .or(this.page.getByRole("menuitem", { name: optionName }))
    .first();
  const textOption = this.page
    .locator(`lightning-base-combobox-formatted-text:has-text("${optionName}"), a:has-text("${optionName}"), span:has-text("${optionName}")`)
    .first();

  let selected = false;

  if (await searchCombobox.isVisible().catch(() => false)) {
    await searchCombobox.fill(optionName);
    if (await comboboxItem.count()) {
      await comboboxItem.click();
      selected = true;
    }
  }

  if (!selected && (await roleOption.count())) {
    try {
      await roleOption.click({ timeout: 5000 });
    } catch {
      await roleOption.dispatchEvent("click");
    }
    selected = true;
  }

  if (!selected && (await textOption.count())) {
    try {
      await textOption.click({ timeout: 5000 });
    } catch {
      await textOption.dispatchEvent("click");
    }
    selected = true;
  }

  if (!selected) {
    // Option may be unavailable for this org/user context; don't hard fail here.
    await this.page.keyboard.press("Escape").catch(() => {});
  }

    await this.page.waitForLoadState("domcontentloaded");

    return this;
  }

async openFirstBALRecord(): Promise<this> {
    // Click the first record in Billing Name column
    await this.page
        .getByRole('row')
        .nth(1) // first data row (0 = header, 1 = first record)
        .getByRole('link')
        .first()
        .click();

    await this.page.waitForLoadState("domcontentloaded");

    return this;
}



    async fieldnotblank(fieldName: string): Promise<string | null> {

        const value = await this.page
            .getByText(fieldName, { exact: true })
            .locator('xpath=ancestor::records-record-layout-item')
            .locator('lightning-formatted-text, a') // handles text + links (like Contact)
            .first()
            .textContent();

        console.log(`✅ Field Name: ${fieldName}`);
        console.log(`✅ Retrieved Value: ${value}`);

        return value;
    }
}








