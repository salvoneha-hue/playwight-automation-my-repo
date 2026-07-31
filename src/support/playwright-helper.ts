import {
  chromium,
  firefox,
  webkit,
  Browser,
  BrowserContext,
  Page,
  LaunchOptions,
} from "@playwright/test";
import { config } from "../config/config";

class PlaywrightHelper {
  private static browser: Browser;
  private static context: BrowserContext;
  private static _page: Page | null = null;

  public static get page(): Page {
    if (!PlaywrightHelper._page) {
      throw new Error('Page not initialized');
    }
    return PlaywrightHelper._page;
  }

  public static set page(value: Page) {
    PlaywrightHelper._page = value;
  }

  static async launchBrowser(
    browserName: string = "chromium",
  ): Promise<Browser> {
    if (this.browser?.isConnected()) {
      return this.browser;
    }

    const options: LaunchOptions = {
      headless: config.browser.headless,
      slowMo: config.browser.slowMo,
      timeout: config.browser.timeout,
      args: ["--start-maximized"],
    };

    switch (browserName.toLowerCase()) {
      case "firefox":
        this.browser = await firefox.launch(options);
        break;
      case "webkit":
        this.browser = await webkit.launch(options);
        break;
      default:
        this.browser = await chromium.launch(options);
    }

    return this.browser;
  }

  static async createContext(browser: Browser): Promise<BrowserContext> {
    this.context = await browser.newContext({
      viewport: null,
      recordVideo: {
        dir: "reports/videos/",
        size: { width: 1920, height: 1080 },
      },
      acceptDownloads: true,
    });

    return this.context;
  }

  static async newPage(context: BrowserContext): Promise<Page> {
    this.page = await context.newPage();
    return this.page;
  }

  static async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

export { PlaywrightHelper };
