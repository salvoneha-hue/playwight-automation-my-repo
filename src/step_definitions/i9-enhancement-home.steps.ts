import { When } from "@cucumber/cucumber";
import { CustomWorld } from "../support/custom-world";
import { I9EnhancementHomePage } from "@pages/i9-enhancement-home-page";

When(
	'the user clicks on the "App Launcher" button',
	async function (this: CustomWorld) {
		const homePage = this.getPageObject(I9EnhancementHomePage);
		await homePage.clickAppLauncher("App Launcher");
	},
);

When(
	"the user searches for {string} in the app search box",
	async function (this: CustomWorld, searchText: string) {
		const homePage = this.getPageObject(I9EnhancementHomePage);
		await homePage.searchInAppLauncher(searchText);
	},
);

When(
	"the user selects {string} from the search results",
	async function (this: CustomWorld, optionName: string) {
		const homePage = this.getPageObject(I9EnhancementHomePage);
		await homePage.selectFromAppSearchResults(optionName);
	},
);

When(
	"the user opens the list view dropdown {string}",
	async function (this: CustomWorld, dropdownName: string) {
		const homePage = this.getPageObject(I9EnhancementHomePage);
		await homePage.openListViewDropdown(dropdownName);
	},
);

When(
	"the user selects {string} from the list options",
	async function (this: CustomWorld, optionName: string) {
		const homePage = this.getPageObject(I9EnhancementHomePage);
		await homePage.selectListOption(optionName);
	},
);

When(
	"I navigate to I-9 Process object",
	async function (this: CustomWorld) {
		const homePage = this.getPageObject(I9EnhancementHomePage);
		await homePage.navigateToI9ReverificationObjectPage();
	},
);

When(
	"I select the I-9 Reverification List View {string}",
	async function (this: CustomWorld, listViewName: string) {
		const homePage = this.getPageObject(I9EnhancementHomePage);
		await homePage.selectI9ReverificationListView(listViewName);
	},
);

When(
	"I open any I-9 Reverification record",
	async function (this: CustomWorld) {
		const homePage = this.getPageObject(I9EnhancementHomePage);
		await homePage.openAnyI9ReverificationRecord();
	},
);
