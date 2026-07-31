import { Page, Locator, FrameLocator } from "@playwright/test";
import { BasePage } from "./basePage";
import { SalesforceHomePage } from "./salesforce-home-page";
import users from '../test-data/users.json'


export class SalesforceAdminPage extends BasePage {
  private readonly userSearchBox: Locator;
  private readonly userResultByTitle = (username: string) =>
    this.page.locator(`span[title='${username}']`).first();
  private readonly userFrame: FrameLocator;
  private readonly loginButtonInFrame: Locator;
  private readonly sessionEndedText: Locator;
  private readonly sessionEndedLoginButton: Locator;

  constructor(page: Page) {
    super(page);

    this.userSearchBox = this.page.locator("input[title='Search Setup']");
    this.userFrame = this.page.frameLocator("iframe[title*='User:']");
    this.loginButtonInFrame = this.userFrame
      .locator("input[title='Login']")
      .first();

    this.sessionEndedText = this.page.locator("text=Your session has ended");
    this.sessionEndedLoginButton = this.page.locator(
      "button:has-text('Log In')"
    );
  }

  // tiny helper: ensure the input has the expected value (retries very briefly)
  private async ensureInputValue(
    locator: Locator,
    expected: string,
    tries = 3
  ): Promise<void> {
    for (let i = 0; i < tries; i++) {
      await locator.fill(expected).catch(() => {});
      const val = (await locator.inputValue().catch(() => "")).toString();
      if (val === expected) return;
      // small delay to allow Salesforce re-render/autocomplete to settle
      await this.waitForTimeout(200);
    }
    // final best-effort: leave what we have (no throw to keep minimal)
  }

  /** Minimal, robust proxy login (replace your existing method) */
  async proxyLogin(username: string): Promise<SalesforceHomePage> {
    this.logInfo?.(`Proxy logging in as ${username}`);

    // Wait for the page and search box
    await this.page.waitForLoadState("domcontentloaded").catch(() => {});
    await this.userSearchBox.waitFor({ state: "visible", timeout: 12000 });

    // Clear and fill username (simple + stable)
    await this.userSearchBox.click().catch(() => {});
    await this.userSearchBox.fill("").catch(() => {});
    await this.userSearchBox.fill(username).catch(() => {});
    await this.waitForTimeout(500); // small delay for Salesforce re-render

    // Select the matching user
    const hit = this.userResultByTitle(username).first();
    await hit.waitFor({ state: "visible", timeout: 12000 });
    await hit.click();

    // Wait for iframe to load
    await this.waitForTimeout(1000);

    // Prepare to handle new window/tab
    const newPagePromise = this.page.context().waitForEvent('page', { timeout: 15000 });

    // --- RELIABLE LOGIN CLICK (iframe or fallback) ---
    const frameLogin = this.page
      .frameLocator("iframe[title*='User:']")
      .locator("input[title='Login']")
      .first();

    try {
      await frameLogin.waitFor({ state: "visible", timeout: 10000 });
      await frameLogin.click({ timeout: 10000 });
      console.log("Clicked login inside iframe.");
    } catch (error) {
      console.warn("Iframe login not found, falling back:", error);

      const pageLogin = this.page.locator("input[title='Login']").first();
      await pageLogin
        .waitFor({ state: "visible", timeout: 8000 })
        .catch(() => {});
      await pageLogin.click().catch(async () => {
        await this.page
          .locator("button:has-text('Log In')")
          .first()
          .click()
          .catch(() => {});
      });

      console.log("Clicked fallback login on page.");
    }

    // Wait for and capture the new window
    let newPage;
    try {
      newPage = await newPagePromise;
      console.log("New window opened for proxy login");
      
      // Wait for the new page to load
      await newPage.waitForLoadState("domcontentloaded").catch(() => {});
      await this.waitForTimeout(2000);
      
      // Close the old page to maintain single window experience
      await this.page.close();
      console.log("Closed original window, continuing in proxy window");
      
      // Update the page reference
      this.page = newPage;
      
    } catch {
      console.log("No new window detected, continuing in same window");
      newPage = this.page;
      await this.page.waitForLoadState("domcontentloaded").catch(() => {});
      await this.waitForTimeout(2000);
    }

    // Handle "Your session has ended" in the active page
    const activePage = newPage || this.page;
    const sessionPopup = activePage.locator("text=Your session has ended");
    if (await sessionPopup.isVisible().catch(() => false)) {
      await activePage
        .locator("button:has-text('Log In')")
        .first()
        .click()
        .catch(() => {});
      await activePage.waitForLoadState("domcontentloaded").catch(() => {});
    }

    console.log(`Proxy login completed. URL: ${activePage.url()}`);
    return new SalesforceHomePage(activePage);
  }

  async proxyloginempuser(emptestuser: string) {
    await this.page.getByRole('button', { name: 'Search' }).click();
    emptestuser = users.users.emptestuser;
    await this.page.getByRole('searchbox', { name: 'Search...' }).fill(emptestuser);
    await this.page.getByRole('searchbox', { name: 'Search...' }).press('Enter');
    await this.waitForTimeout(5000);
    await this.page.getByRole('rowheader', { name: emptestuser }).getByRole('link').click();
    await this.waitForTimeout(5000);
    await this.page.getByRole('button', { name: 'User Detail' }).click();
    await this.waitForTimeout(4000);
    const frame = this.page.frameLocator('xpath=//iframe[@title="User: Immigration Employee Test User ~ Salesforce - Unlimited Edition"]');
    await this.waitForTimeout(3000);
    const loginInput = frame.getByRole('row', { name: 'User Detail Edit Sharing' }).locator('input[name="login"]');
    await this.waitForTimeout(3000);
    await loginInput.click();
  }

  /*async proxyloginbusinessuser(businessUser1: string): Promise<void> {
     await this.page.getByRole('button', { name: 'Search' }).click();
    businessUser1 = users.users.businessUser1;
    await this.page.getByRole('searchbox', { name: 'Search...' }).fill(businessUser1);
    await this.waitForTimeout(5000);
    await this.page.getByRole('searchbox', { name: 'Search...' }).press('Enter');
    await this.waitForTimeout(5000);
    await this.page.getByRole('link', { name: businessUser1 }).first().click();
    await this.waitForTimeout(2000);
    await this.page.getByRole('button', { name: 'User Detail' }).click();
    await this.waitForTimeout(4000);
    const frame = this.page.frameLocator('xpath=//iframe[@title="User: Immigration Test Business User1 ~ Salesforce - Unlimited Edition"]');
    await this.waitForTimeout(5000);
    const loginButton = frame.getByRole('row', { name: 'User Detail Edit Sharing' }).locator('input[name="login"]');
    await this.waitForTimeout(5000);
    await loginButton.click();
    await this.waitForTimeout(3000);
  }*/

    
async proxyloginbusinessuser(userKey: string): Promise<void> {

    // ✅ Get actual username from JSON using key
    const businessUser = (users.users as Record<string, string>)[userKey];

    if (!businessUser) {
        throw new Error(`User key "${userKey}" not found in users.json`);
    }

    // ✅ Click Search
    await this.page.getByRole('button', { name: 'Search' }).click();

    // ✅ Search user
    const searchBox = this.page.getByRole('searchbox', { name: 'Search...' });
    await searchBox.fill(businessUser);
    await searchBox.press('Enter');

    // ✅ Select user from results
    await this.page.getByRole('link', { name: businessUser }).first().click();

    // ✅ Open User Detail
    await this.page.getByRole('button', { name: 'User Detail' }).click();

    // ✅ Dynamic iframe (no hardcoding user name)
    const frame = this.page.frameLocator('iframe[title^="User:"]');

    // ✅ Click Login button
    const loginButton = frame
        .getByRole('row', { name: /User Detail/ })
        .locator('input[name="login"]');

    await loginButton.click();
}


}
