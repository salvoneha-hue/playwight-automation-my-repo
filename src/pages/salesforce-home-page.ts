import { Page, Locator } from "@playwright/test";
import { BasePage } from "./basePage";
import { ImmigrationHomePage } from "./immi-home-page";
import { SalesforceAdminPage } from "./salesforce-admin-page";
import { MailboxSyncHomePage } from "./immi-mailbox-sync-home-page";
import { IxtWebFormHomePage } from "./ixt-webform-page";

export class SalesforceHomePage extends BasePage {
  // private locators
  private readonly spinner: Locator;
  private readonly homeTab: Locator;
  private readonly accountTab: Locator;
  private readonly switchToLightningLink: Locator;
  private readonly immigration: Locator;
  private readonly ixtMailboxApp: Locator;
  private readonly ixtWebForm: Locator;
  private readonly gearIcon: Locator;
  private readonly setupOption: Locator;
  private readonly mailboxSyncTab: Locator;
  private readonly appSearchBox: Locator;
  private readonly appTitle: Locator;
  private readonly appLauncher: Locator;

  constructor(page: Page) {
    super(page);
    this.spinner = this.page.locator(".slds-spinner:not([hidden])");
    this.appLauncher = this.page.locator("button[title='App Launcher']");
    this.homeTab = this.page.locator("a[title='Home']");
    this.accountTab = this.page.locator(
      "a[href='/lightning/o/Account/home'] span.slds-truncate:has-text('Accounts')"
    );

    this.immigration = this.page.locator("a[data-label='Immigration']");
    this.ixtMailboxApp = this.page.locator(
      "p.slds-truncate:has-text('IXT Mailbox App')"
    );
    this.gearIcon = this.page.locator("div.setupGear");
    this.switchToLightningLink = this.page
      .locator("div.navLinks div.linkElements a.switch-to-lightning")
      .first();
    this.setupOption = this.page.locator("#related_setup_app_home");
    this.mailboxSyncTab = this.page.locator(
      "a[title='Immigration Mailbox Sync']"
    );
    this.appSearchBox = this.page.getByLabel("Search apps and items...");
    this.ixtWebForm = this.page.locator(
      "p.slds-truncate:has-text('IXT Mailbox WebForm')"
    );
    this.appTitle = this.page.locator("p.slds-truncate");
  }

  /** Optional utility if your BasePage doesn't already have one */
  private async waitForSpinnerToDisappear(timeout = 10_000): Promise<void> {
    await this.spinner
      .waitFor({ state: "detached", timeout })
      .catch(() => void 0);
  }

  async isHomeTabVisible(): Promise<boolean> {
    try {
      await this.page.waitForLoadState("domcontentloaded");
      const isVisible = await this.homeTab.isVisible();
      this.logInfo("HomeTab is successfully displayed");
      return isVisible;
    } catch (error) {
      this.logError(`Failed to check dashboard visibility: ${error}`);
      throw error;
    }
  }

  async clickAppLauncher(timeout = 5_000): Promise<this> {
    this.logInfo("Clicking the app launcher icon");
    await this.appLauncher.waitFor({ state: "visible", timeout });
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded"),
      this.appLauncher.click(),
    ]);
    return this;
  }
  async selectAppViaAppLauncher(appName: string): Promise<void> {
    this.logInfo(`Selecting app "${appName}" via app launcher`);
    await this.appLauncher.waitFor({ state: "visible", timeout: 5000 });
    await this.clickAppLauncher();
    await this.appSearchBox.fill(appName);
    const appOption = this.appTitle.filter({ hasText: appName }).first();
    await appOption.waitFor({ state: "visible", timeout: 10000 });
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded"),
      appOption.click(),
    ]);
    this.logInfo(`Navigated to the "${appName}" via app launcher`);
  }

  async openIxtWebForm(): Promise<IxtWebFormHomePage> {
    await this.waitForTimeout(5000);
    await this.selectAppViaAppLauncher("IXT Mailbox WebForm");
    return new IxtWebFormHomePage(this.page);
  }

  async openImmigrationMailboxSync(): Promise<MailboxSyncHomePage> {
    await this.selectAppViaAppLauncher("Immigration Mailbox Sync");
    return new MailboxSyncHomePage(this.page);
  }

  async searchImmigration(): Promise<this> {
    await this.appSearchBox.fill("Immigration");
    await this.immigration.waitFor({ state: "visible" });
    return this;
  }

  async clickImmigration(): Promise<ImmigrationHomePage> {
    await this.immigration.click();
    await this.page.waitForLoadState("domcontentloaded");
    await this.waitForSpinnerToDisappear();
    return new ImmigrationHomePage(this.page);
  }

  async switchToLightning(): Promise<this> {
    try {
      await this.switchToLightningLink.waitFor({
        state: "visible",
        timeout: 7_000,
      });
      await this.switchToLightningLink.click();
      await this.page.waitForLoadState("domcontentloaded");
      this.logInfo?.("Switched to Lightning");
    } catch {
      this.logInfo?.("Already in Lightning (no switch link visible)");
    }
    return this;
  }

  async goToAdminPage(): Promise<SalesforceAdminPage> {
    await this.gearIcon.click();
    await this.waitForTimeout(500);

    // Remove target="_blank" to prevent new window
    await this.page.evaluate(() => {
      const setupLink = Array.from(document.querySelectorAll('a'))
        .find(a => a.textContent?.includes('Setup'));
      if (setupLink) {
        setupLink.removeAttribute('target');
      }
    });

    // Click setup and wait for navigation in same page
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded", { timeout: 15000 }).catch(() => {}),
      this.setupOption.click(),
    ]);

    await this.page.waitForLoadState("domcontentloaded");
    console.log(`Navigated to Setup page in same window: ${this.page.url()}`);
    return new SalesforceAdminPage(this.page);
  }

  async proxyLoginViaGlobalSearch(username: string): Promise<SalesforceHomePage> {
    console.log(`Proxy login via global search for User: ${username}`);
    
    // Click global search
    const globalSearchButton = this.page.locator("button[aria-label='Search']");
    await globalSearchButton.waitFor({ state: "visible", timeout: 10000 });
    await globalSearchButton.click();
    await this.waitForTimeout(1000);
    
    // Fill search box with username
    const globalSearchInput = this.page.locator("input.slds-input[placeholder='Search...'][type='search']").first();
    await globalSearchInput.waitFor({ state: "visible", timeout: 5000 });
    await globalSearchInput.fill(username);
    console.log(`Searching for: ${username}`);
    await this.waitForTimeout(3000);
    
    // Look specifically for User record (not Contact)
    // Salesforce search results show object type like "User • IXT Business Test User 1"
    let userResult;
    let isVisible = false;
    
    // Strategy 1: Look for result with "User" label (most specific)
    userResult = this.page.locator(`[role="option"]`).filter({ 
      has: this.page.locator('span:has-text("User")') 
    }).filter({ hasText: username }).first();
    isVisible = await userResult.isVisible().catch(() => false);
    
    if (!isVisible) {
      // Strategy 2: Look for lightning item that contains both "User" and the username
      userResult = this.page.locator(`lightning-base-combobox-item:has-text("User"):has-text("${username}")`).first();
      isVisible = await userResult.isVisible().catch(() => false);
    }
    
    if (!isVisible) {
      // Strategy 3: Get all search results and find the one with "User" object type
      const allResults = await this.page.locator('[role="option"]').all();
      for (const result of allResults) {
        const text = await result.textContent();
        if (text && text.includes('User') && text.includes(username)) {
          userResult = result;
          isVisible = true;
          console.log('Found User record in search results');
          break;
        }
      }
    }
    
    if (!isVisible) {
      // Strategy 4: Try mark tag with User context
      userResult = this.page.locator(`[role="option"]:has(mark.data-match:has-text("${username}"))`).filter({ hasText: 'User' }).first();
      isVisible = await userResult.isVisible().catch(() => false);
    }
    
    if (!isVisible) {
      await this.page.screenshot({ path: `reports/screenshots/user-search-failed-${username.replace(/\s/g, '_')}.png`, fullPage: true });
      const pageContent = await this.page.locator('body').textContent();
      console.log('Search results:', pageContent?.substring(0, 500));
      throw new Error(`User record for "${username}" not found in search results. Check screenshot for details.`);
    }
    
    await userResult.click();
    console.log(`Clicked on User record: ${username}`);
    
    // Wait for user page to load
    await this.page.waitForLoadState("domcontentloaded");
    await this.waitForTimeout(2000);
    
    // Prepare to handle new window for login
    const newPagePromise = this.page.context().waitForEvent('page', { timeout: 15000 });
    
    // Click the Login button
    const loginButton = this.page.locator("button:has-text('Login'), a:has-text('Login')").first();
    await loginButton.waitFor({ state: "visible", timeout: 8000 });
    await loginButton.click();
    console.log("Clicked Login button");
    
    // Handle new window
    let proxyPage;
    try {
      proxyPage = await newPagePromise;
      console.log("New window opened for proxy login");
      await proxyPage.waitForLoadState("domcontentloaded");
      await this.waitForTimeout(2000);
      
      // Close the original window
      await this.page.close();
      console.log("Closed original window");
    } catch {
      console.log("No new window, continuing in same window");
      proxyPage = this.page;
      await proxyPage.waitForLoadState("domcontentloaded");
      await this.waitForTimeout(2000);
    }
    
    console.log(`Proxy login completed. URL: ${proxyPage.url()}`);
    return new SalesforceHomePage(proxyPage);
  }
}
