import { Page, Locator } from "@playwright/test";
import { BasePage } from "./basePage";
import { ImmigrationRecordPage } from "./immi-record-page";
import commonData from '../test-data/common-data.json';

export class ImmigrationHomePage extends BasePage {
  private readonly immigrationNameHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.immigrationNameHeader = this.page
      .locator("th[data-label='Immigration Name']")
      .first();
  }

  async openFirstImmigrationRecord(
    timeout = 5_000
  ): Promise<ImmigrationRecordPage> {
    await this.immigrationNameHeader.waitFor({ state: "visible", timeout });
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded"),
      this.immigrationNameHeader.click(),
    ]);
    return new ImmigrationRecordPage(this.page);
  }

  async openImmigrationRecordById(
    recordId: string,
    timeout = 30_000
  ): Promise<ImmigrationRecordPage> {
    const link = this.page.getByRole("link", { name: recordId }).first();
    await link.waitFor({ state: "visible", timeout });
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded"),
      link.click(),
    ]);
    return new ImmigrationRecordPage(this.page);
  }


async navigateToHomePage() {
    await this.page.goto(commonData.urls.homeUrl);
    await this.waitForTimeout(5000);
  }




}
