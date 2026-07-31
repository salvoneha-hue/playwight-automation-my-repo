import { Page, Locator } from "@playwright/test";
import { BasePage } from "./basePage";
import { I9EnhancementRecordPage } from "./i9-enhancement-record-page";

export class I9EnhancementHomePage extends BasePage {
	private readonly appLauncherButton: Locator;
	private readonly appLauncherSearchBox: Locator;
	private readonly i9ReverificationOption: Locator;
	private readonly listViewDropdownButton: Locator;

	constructor(page: Page) {
		super(page);

		this.appLauncherButton = this.page.getByRole("button", {
			name: "App Launcher",
		});
		this.appLauncherSearchBox = this.page.getByRole("combobox", {
			name: "Search apps and items...",
		});
		this.i9ReverificationOption = this.page.getByRole("option", {
			name: /I-?9 Process/i,
		});
		this.listViewDropdownButton = this.page.getByRole("button", {
			name: /Select a List View:/i,
		});
	}

	// ===== AUTO-GENERATED METHODS (REVIEW and MODIFY AS NEEDED) =====
	// NOTE: This code is auto-generated.
	// Please verify locators and update based on actual DOM.
	// =============================================================

	async navigateToI9ReverificationObjectPage(): Promise<this> {
		await this.appLauncherButton.click();
		await this.appLauncherSearchBox.fill("I-9 Process");
		await this.i9ReverificationOption.first().click();
		await this.page.waitForLoadState("domcontentloaded");
		return this;
	}

	async clickAppLauncher(buttonName: string): Promise<this> {
		await this.page.getByRole("button", { name: buttonName }).first().click();
		return this;
	}

	async searchInAppLauncher(searchText: string): Promise<this> {
		await this.appLauncherSearchBox.fill(searchText);
		return this;
	}

	async selectFromAppSearchResults(optionName: string): Promise<this> {
		await this.page.getByRole("option", { name: optionName }).first().click();
		await this.page.waitForLoadState("domcontentloaded");
		return this;
	}

	async openListViewDropdown(dropdownName: string): Promise<this> {
		await this.page.getByRole("button", { name: dropdownName }).first().click();
		return this;
	}

	async selectListOption(optionName: string): Promise<this> {
		await this.page.getByRole("listbox").getByRole("option", { name: optionName }).first().click();
		await this.page.waitForLoadState("domcontentloaded");
		return this;
	}

	async selectI9ReverificationListView(listViewName: string): Promise<this> {
		await this.listViewDropdownButton.click();
		await this.page.getByRole("option", { name: listViewName }).first().click();
		await this.page.waitForLoadState("domcontentloaded");
		return this;
	}

	async openAnyI9ReverificationRecord(): Promise<I9EnhancementRecordPage> {
		const firstRecordLink = this.page
			.locator('tbody tr[role="row"] th[scope="row"] a')
			.first();

		await firstRecordLink.click();
		await this.page.waitForLoadState("domcontentloaded");
		return new I9EnhancementRecordPage(this.page);
	}
}
