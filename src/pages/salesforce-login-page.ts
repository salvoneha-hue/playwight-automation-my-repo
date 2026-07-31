import { BasePage } from "./basePage";
import { Locator, Page } from "@playwright/test";
import { SalesforceHomePage } from "./salesforce-home-page";

export class SalesforceLoginPage extends BasePage {
  private readonly usernameField: Locator;
  private readonly passwordField: Locator;
  private readonly loginButton: Locator;
  private readonly loginSso: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameField = this.page
      .locator("#username, input[name='username'], input[autocomplete='username']")
      .first();
    this.passwordField = this.page
      .locator("#password, input[name='pw'], input[type='password']")
      .first();
    this.loginButton = this.page
      .locator("#Login, input[name='Login'], input[value*='Log In'], button:has-text('Log In')")
      .first();
    this.loginSso = this.page.getByRole("button", {
      name: "Log in with Deloitte Azure Immigration",
    });
  }

  private async isAlreadyAuthenticated(): Promise<boolean> {
    const currentUrl = this.page.url();
    if (currentUrl.includes("/lightning/")) {
      return true;
    }

    const appLauncherVisible = await this.page
      .locator("button[title='App Launcher']")
      .first()
      .isVisible()
      .catch(() => false);

    return appLauncherVisible;
  }

  async login(userName: string, password: string): Promise<SalesforceHomePage> {
    try {
      if (await this.isAlreadyAuthenticated()) {
        this.logInfo("Already authenticated, skipping login form entry");
        return new SalesforceHomePage(this.page);
      }

      // Some orgs show classic username/password, others show SSO-first screens.
      const usernameVisible = await this.usernameField
        .waitFor({ state: "visible", timeout: 20_000 })
        .then(() => true)
        .catch(() => false);

      if (usernameVisible) {
        await this.usernameField.fill(userName);
        this.logInfo(`Entered username: ${userName}`);

        await this.passwordField.waitFor({ state: "visible", timeout: 15_000 });
        await this.passwordField.fill(password);
        this.logInfo(`Entered password (hidden for security)`);

        await this.loginButton.waitFor({ state: "visible", timeout: 15_000 });
        await this.loginButton.click();
        this.logInfo(`Clicked on Login button`);
      } else {
        const ssoVisible = await this.loginSso
          .waitFor({ state: "visible", timeout: 10_000 })
          .then(() => true)
          .catch(() => false);

        if (!ssoVisible) {
          throw new Error(
            `Neither username/password fields nor SSO login button were visible. Current URL: ${this.page.url()}`,
          );
        }

        await this.loginSso.click();
        this.logInfo("Clicked SSO login button");
      }

      await this.page.waitForURL("**/lightning/**", { timeout: 30_000 }).catch(() => {});
      await this.page.waitForLoadState("domcontentloaded").catch(() => {});

      if (!(await this.isAlreadyAuthenticated())) {
        throw new Error(
          `Login did not reach Lightning/app shell. Current URL: ${this.page.url()}`,
        );
      }

      this.logInfo("Login completed and Salesforce homepage loaded");
    } catch (error) {
      this.logError(`Login failed: ${error}`);
      throw error;
    }
    return new SalesforceHomePage(this.page);
  }

  async loginWithSso(): Promise<SalesforceHomePage> {
    try {
      await this.loginSso.click();
      this.logInfo(`Clicked on the SSO link`);
      await this.page.waitForLoadState("domcontentloaded").catch(() => {});
      await this.waitForTimeout(2000); //small buffer
      this.logInfo("Login completed and Salesforce homepage loaded");
    } catch (error) {
      this.logError(`Login failed: ${error}`);
      throw error;
    }
    return new SalesforceHomePage(this.page);
  }



}




