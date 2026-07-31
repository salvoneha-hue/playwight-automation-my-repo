import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/custom-world";
import { I9EnhancementRecordPage } from "@pages/i9-enhancement-record-page";

When("Navigate to Related Tab", async function (this: CustomWorld) {
	const recordPage = this.getPageObject(I9EnhancementRecordPage);
	await recordPage.navigateToRelatedTab();
});




Then(
    'Validate that the field {string} is visible on the record',
    async function (this: CustomWorld, fieldName: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        const field = await recordPage.getFieldLocator(fieldName);

        await expect(field).toBeVisible();
    }
);




Then(
	"Create a new I-9 Reverification record",
	async function (this: CustomWorld) {
		const recordPage = this.getPageObject(I9EnhancementRecordPage);
		await recordPage.revrecordcreation();
	},
);



Then(
    'Change Reverification Status to {string} and validate that Case Closure Date field auto-populates with today\'s date',
    async function (this: CustomWorld, status: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Step 1: Use updated reusable method
        await recordPage.setReverificationStatus(status);

        // ✅ Step 2: Generate today's date
        const today = new Date();
        const expectedDate = `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;

        // ✅ Step 3: Validate Case Closure Date using polling
        await expect
            .poll(async () => await recordPage.getFieldValue("Case Closure Date"), {
                timeout: 15000,
                message: `Case Closure Date should auto-populate when status is set to ${status}`,
            })
            .toBe(expectedDate);
    }

	
);


Then(
    'Change Reverification Status to any value other than {string}',
    async function (this: CustomWorld, excludedStatus: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Define a reusable alternative status
        const fallbackStatuses = ["New", "Open", "Pending"];

        // ✅ Pick first value not equal to excludedStatus
        const newStatus = fallbackStatuses.find(status => status !== excludedStatus);

        if (!newStatus) {
            throw new Error(`No valid status found other than "${excludedStatus}"`);
        }

        // ✅ Use reusable page method
        await recordPage.setReverificationStatus(newStatus);


    }
);


Then(
    'Change Reverification Status to {string}',
    async function (this: CustomWorld, status: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Step 1: Use updated reusable method
        await recordPage.setReverificationStatus(status);
	}
);


Then(
    'update values for the field Appointment Type, Documents Uploaded, and Documents Uploaded Date',
    async function (this: CustomWorld) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Call reusable page method
        await recordPage.updatefieldvalue();
    }
);

Then(
    'Change {string} field value to {string}',
    async function (this: CustomWorld, fieldName: string, value: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Use reusable method
        await recordPage.updateFieldValue(fieldName, value);
    }
);



Then(
	'the field {string}, {string}, {string} should have blank value',
	async function (this: CustomWorld, field1: string, field2: string, field3: string) {
		const recordPage = this.getPageObject(I9EnhancementRecordPage);
		for (const field of [field1, field2, field3]) {
			const value = await recordPage.getFieldValue(field);
			expect(value, `Expected "${field}" to be blank`).toBe("");
		}
	},
);



Then(
    'Verify {string} field is read-only',
    async function (this: CustomWorld, fieldName: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Get the locator from page method
        const editButton = await recordPage.readonlybutton(fieldName);

        // ✅ Perform validation here (as required)
        await expect(editButton).toHaveCount(0);
    }
);


Then(
    'Validate that Case Closure Date field change history is available',
    async function (this: CustomWorld) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        const row = await recordPage.validateFieldChangeHistory(
            'Reverification Status',
            'New'
        );

        await expect(row).toBeVisible();
    }
);



Then(
    'Validate {string} field not visible on the record page layout',
    async function (this: CustomWorld, fieldName: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        const field = await recordPage.isFieldNotVisible(fieldName);

        await expect(field).toHaveCount(0);
    }
);


When(
    "I open any I-9 GR record",
    async function (this: CustomWorld) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        await recordPage.openAnyI9GRRecord();
    }
);



Then(
    'Validate that the {string} has {string} {string} {string} {string} values available',
    async function (
        this: CustomWorld,
        fieldName: string,
        val1: string,
        val2: string,
        val3: string,
        val4: string
    ) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Get actual values from UI
        const actualValues = await recordPage.getPicklistOptions(fieldName);

        // ✅ Expected values from feature
        const expectedValues = [val1, val2, val3, val4];

        // ✅ Strict validation
        const sortedActual = [...actualValues].sort((a: string, b: string) => a.localeCompare(b));
        const sortedExpected = [...expectedValues].sort((a: string, b: string) => a.localeCompare(b));
        expect(sortedActual).toEqual(sortedExpected);
    }
);





Then(
    'Validate that the {string} field is editable on the record page layout having value {string}',
    async function (this: CustomWorld, fieldName: string, value: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Try editing with dynamic value
        await recordPage.editField(fieldName, value);

        // ✅ Validate save action completed (edit succeeded)
        const count = await recordPage.isSaveButtonHidden();

        expect(count).toBe(0);
    }
);






When(
    'I create a new I-9 GR record',
    async function (this: CustomWorld) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        // ✅ Call reusable method with employee name
        await recordPage.createGRRecord("Neha Kumari");
    }
);



Then(
    'Validate that {string} field change history is available with value {string}',
    async function (this: CustomWorld, fieldName: string, value: string) {

        const recordPage = this.getPageObject(I9EnhancementRecordPage);

        const row = await recordPage.validateFieldChangeHistory(fieldName, value);

        await expect(row).toBeVisible();
    }
);







