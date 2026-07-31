import { Page, Locator } from "@playwright/test";
import { BasePage } from "./basePage";


export class UsInboundHomePage extends BasePage {

  private readonly contactsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;
    this.contactsLink = page.getByRole('link', { name: 'Contacts' });
  }

  async contactObject(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
    await this.contactsLink.click();
    await this.waitForTimeout(5000);
    
  }


async selectListView(listName: string): Promise<void> {
await this.page.getByRole('button', { name: 'Select a List View: Contacts' }).click();
await this.waitForTimeout(2000);   
await this.page.getByTitle(listName, { exact: true }).click();
}


async inboundobject(): Promise<void> {
  await this.page.getByRole('button', { name: 'App Launcher' }).click();
  await this.page.getByRole('combobox', { name: 'Search apps and items...' }).fill('inbound');
  await this.page.getByRole('option', { name: 'US Inbound Queries' }).click();
}



async listviewusinbound(listName: string): Promise<void> {
  await this.waitForTimeout(2000);
  await this.page.getByRole('button', { name: 'Select a List View: US' }).click();
  await this.page.getByLabel('Recent List Views').getByText(listName, { exact: true }).click();
  await this.waitForTimeout(5000);
}




}





