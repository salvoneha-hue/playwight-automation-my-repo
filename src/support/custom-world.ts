import { setWorldConstructor, World, IWorldOptions } from "@cucumber/cucumber";
import { Browser, BrowserContext, Page } from "@playwright/test";
import { PlaywrightHelper } from "./playwright-helper";
import { MailboxSyncRecordPage } from "@pages/immi-mailbox-sync-record-page";
import { SalesforceHomePage } from "@pages/salesforce-home-page";
import { MailboxSyncHomePage } from "@pages/immi-mailbox-sync-home-page";
import { UsInboundHomePage } from "@pages/us-inbound-home-page";
import { UsInboundRecordPage } from "@pages/us-inbound-record-page";
import { IxtWebFormHomePage } from "@pages/ixt-webform-page";
import { OutlookWebPage } from "@pages/outlook-page";

export interface CucumberWorldConstructorParams extends IWorldOptions {
  parameters: { [key: string]: string };
}

/**
 * Global singletons reused across scenarios (if you choose reuse).
 */
let globalBrowser: Browser | undefined;
let globalContext: BrowserContext | undefined;
let globalPage: Page | undefined;
//const globalPageObjects = new Map<string, unknown>(); // POM cache
// Page-based POM cache
const globalPageObjects = new Map<Page, Map<string, unknown>>();

export class CustomWorld extends World {
  // existing browser/context/page properties...
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  // Add optional page-object holders (values only)
  mailboxSyncHomePage?: MailboxSyncHomePage;
  ixtWebFormHomePage?: IxtWebFormHomePage;
  page1?: Page;
  proxyPage?: Page;
  proxySfHomePage?: SalesforceHomePage;
  proxyMailBoxSyncHomePage?: MailboxSyncHomePage;
  proxyMailBoxSyncRecordPage?: MailboxSyncRecordPage;
  proxyUsInboundHomePage?: UsInboundHomePage;
  proxyUsInboundRecordPage?: UsInboundRecordPage;
  outlookWebPage?: OutlookWebPage;
  testCaseId?: number;
  userStoryId?: string | null;
  testCaseKey?: string | null;
  runId?: number;
  // optional: store primitive shared values
  currentIxtnumber?: string;
  ixtId?: string;
  currentCaseKey?: string;
  currentTestCaseId!: string;
    // Email notification tracking
  //contactCreationTime?: Date;
  //interviewCreationTime?: Date;
  IXTCreationTime?: Date;
  emailNotificationFound?: boolean;
  currentTestData?: unknown;
  public runtimeData: {
    submitterEmail?: string;
    practitionerEmail?: string;
    sourceCase?: string;
    targetCase?: string;
    ixtCases?: string[];
  } = {
    ixtCases: [], // initialize once
  };
  constructor(options: CucumberWorldConstructorParams) {
    super(options);
    // If globals already exist, adopt them; otherwise setup() will assign fresh ones.
    if (globalBrowser && globalContext && globalPage) {
      this.browser = globalBrowser;
      this.context = globalContext;
      this.page = globalPage;
      this.setPageTimeouts();
    }
    // If any are missing, we leave them unassigned here; setup() will set them.
  }

  setPageTimeouts() {
    this.page.setDefaultTimeout(30000); // For click, fill, locators
    this.page.setDefaultNavigationTimeout(60000); // For page loads
  }
  setActivePage(page: Page) {
    this.page = page;
    globalPage = page;
    this.setPageTimeouts();
  }

  logCurrentUrl(context: string) {
    console.log(`[${context}] URL:`, this.page.url());
  }
  /**
   * Generic Page Object factory with caching across scenarios.
   * Creates once per class name and reuses.
   */
  getPageObject<T>(PageClass: new (page: Page) => T): T;
  getPageObject<T>(PageClass: new (page: Page) => T, page: Page): T;

  // Implementation
  getPageObject<T>(PageClass: new (page: Page) => T, page?: Page): T {
    const resolvedPage = page ?? this.page;

    if (!resolvedPage) {
      throw new Error("Page not initialized. Call setup() first.");
    }

    const classKey = PageClass.name;

    // Create page-level cache if missing
    if (!globalPageObjects.has(resolvedPage)) {
      globalPageObjects.set(resolvedPage, new Map());
    }

    const pageCache = globalPageObjects.get(resolvedPage)!;

    // Create page object if missing
    if (!pageCache.has(classKey)) {
      pageCache.set(classKey, new PageClass(resolvedPage));
    }

    return pageCache.get(classKey) as T;
  }

  getFlowObject<T>(FlowClass: new (world: CustomWorld) => T): T {
    return new FlowClass(this);
  }
  /**
   * Setup browser/context/page. Reuse globals if present; otherwise create.
   */
  //this setup method is not being used anywhere because it used to support
  //sequential run only, not for parallel execution
  // async setup(
  //   browserName: string = process.env.BROWSER || "chromium",
  // ): Promise<void> {
  //   if (!globalBrowser || !globalContext || !globalPage) {
  //     // Create fresh
  //     this.browser = await PlaywrightHelper.launchBrowser(browserName);
  //     this.context = await PlaywrightHelper.createContext(this.browser);
  //     this.page = await PlaywrightHelper.newPage(this.context);

  //     // Publish to globals for reuse
  //     globalBrowser = this.browser;
  //     globalContext = this.context;
  //     globalPage = this.page;
  //   } else {
  //     // Reuse
  //     this.browser = globalBrowser;
  //     this.context = globalContext;
  //     this.page = globalPage;
  //   }
  // }

  /**
   * Per-scenario teardown if you want a clean slate each time.
   * (If you prefer reuse across scenarios, skip calling this in After.)
   */
  async teardown(): Promise<void> {
    await PlaywrightHelper.closeBrowser(); // closes browser/context/page safely
    globalBrowser = undefined;
    globalContext = undefined;
    globalPage = undefined;
    globalPageObjects.clear();
  }

  /**
   * Suite-end cleanup (call from AfterAll).
   */
  static async cleanupGlobalState(): Promise<void> {
    console.log("[AfterAll] Cleaning up global browser state.");
    await PlaywrightHelper.closeBrowser();
    globalBrowser = undefined;
    globalContext = undefined;
    globalPage = undefined;
    globalPageObjects.clear();
  }
}

setWorldConstructor(CustomWorld);
