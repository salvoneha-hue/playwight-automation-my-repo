import { Page, Locator } from "@playwright/test";
import { BasePage } from "./basePage";

export class I9EnhancementRecordPage extends BasePage {
	private readonly relatedTab: Locator;

	constructor(page: Page) {
		super(page);

		this.relatedTab = this.page.getByRole("tab", { name: "Related" });
	}

    private async waitForBlockingOverlaysToDisappear(timeout = 30000): Promise<void> {
        const blockers = [
            'text="New I-9 Process: I9 - Reverification"',
            'div[role="dialog"][aria-label*="New I-9 Process"]',
            'div.modal-glass.visible',
            'div.forceModalSpinner',
        ];

        for (const selector of blockers) {
            await this.page
                .locator(selector)
                .first()
                .waitFor({ state: 'hidden', timeout })
                .catch(() => {});
        }
    }

	// ===== AUTO-GENERATED METHODS (REVIEW and MODIFY AS NEEDED) =====
	// NOTE: This code is auto-generated.
	// Please verify locators and update based on actual DOM.
	// =============================================================

	async navigateToRelatedTab(): Promise<this> {
		await this.relatedTab.click();
		return this;
	}

	async getFieldValue(fieldLabel: string): Promise<string> {
		const fieldContainer = this.page
			.locator(`records-record-layout-item[field-label="${fieldLabel}"]`)
			.first();
		await fieldContainer.waitFor({ state: "visible", timeout: 100 });

		// In edit mode, Salesforce often renders an input with the real value.
		const editableInput = fieldContainer
			.locator('input:not([type="hidden"]), textarea')
			.first();
		if (
			(await editableInput.count()) > 0 &&
			(await editableInput.isVisible().catch(() => false))
		) {
			const inputValue = (await editableInput.inputValue().catch(() => "")).trim();
			if (inputValue) {
				return inputValue;
			}
		}

		const outputLocators = fieldContainer.locator(
			[
				'slot[name="outputField"] lightning-formatted-text',
				'slot[name="outputField"] lightning-formatted-date-time',
				'.test-id__field-value lightning-formatted-text',
				'.test-id__field-value lightning-formatted-date-time',
				'.test-id__field-value .slds-truncate',
			].join(", "),
		);

		const outputCount = await outputLocators.count();
		for (let i = 0; i < outputCount; i++) {
			const candidate = ((await outputLocators.nth(i).textContent()) || "").trim();
			if (candidate && !/select a date|format:/i.test(candidate)) {
				return candidate;
			}
		}

		const fallbackText = ((await fieldContainer.textContent()) || "").trim();
		const dateMatch = /\b\d{1,2}\/\d{1,2}\/\d{4}\b/.exec(fallbackText);
		if (dateMatch) {
			return dateMatch[0];
		}

		return fallbackText;
	}

    
async revrecordcreation() {
    // Scope to the exact "New" action to avoid matching "Reverification - New | I-9".
    await this.page.getByRole('button', { name: 'New', exact: true }).click();

    await this.page.getByText('I9 - Reverification').click();

    await this.page.getByRole('button', { name: 'Next' }).click();

    const employeeField = this.page.getByRole('combobox', { name: 'Employee Name' });
    await employeeField.click();
    await employeeField.fill('neha');

    await this.page
        .getByRole('option', { name: 'Neha Kumari Employee' })
        .locator('svg')
        .click();

    await this.page.getByRole('button', { name: 'Save', exact: true }).click();

    // Salesforce can keep a modal/spinner active briefly after save.
    await this.waitForBlockingOverlaysToDisappear();

    // Prefer record detail context after save, but do not fail hard if URL transition is delayed.
    await this.page.waitForURL('**/lightning/r/**', { timeout: 30000 }).catch(() => {});
}



	


async getFieldLocator(fieldName: string) {
    return this.page.locator(`text=${fieldName}`).first();
}






async setReverificationStatus(status: string) {
    await this.waitForBlockingOverlaysToDisappear();

    // If we're still on object list view, open the first record first.
    if (this.page.url().includes('/lightning/o/')) {
        await this.openAnyI9GRRecord();
    }

    const recordFieldSection = this.page
        .locator('records-record-layout-item[field-label="Reverification Status"]')
        .first();

    if ((await recordFieldSection.count()) > 0) {
        await recordFieldSection
            .getByRole('button', { name: 'Edit Reverification Status', exact: true })
            .click();
    } else {
        await this.page
            .getByRole('button', { name: 'Edit Reverification Status', exact: true })
            .first()
            .click();
    }

    const statusDropdown = this.page.getByRole('combobox', { name: 'Reverification Status' });
    await statusDropdown.click();

    await this.page.getByRole('option', { name: status }).click();

    await this.page.getByRole('button', { name: 'Save' }).click();
}


async updatefieldvalue() {
    // ✅ Edit Appointment Type
    await this.page.getByRole('button', { name: 'Edit Appointment Type' }).click();

    const appointmentDropdown = this.page.getByRole('combobox', { name: 'Appointment Type' });
    await appointmentDropdown.click();
    await this.page.getByRole('option', { name: 'Undecided' }).click();

    // ✅ Set Documents Uploaded = Yes
    const docsDropdown = this.page.getByRole('combobox', { name: 'Documents Uploaded' });
    await docsDropdown.click();
    await this.page.getByRole('option', { name: 'Yes' }).click();

    // ✅ Set today's date dynamically
    const today = new Date();
    const day = today.getDate().toString(); // e.g., "18"

    const dateField = this.page.getByRole('textbox', { name: 'Documents Uploaded Date' });
    await dateField.click();

    // ✅ Click today's date in picker
    await this.page.getByRole('button', { name: day, exact: true }).click();

    // ✅ Save
    await this.page.getByRole('button', { name: 'Save' }).click();
}

async updateFieldValue(fieldName: string, value: string) {
    // Click Edit button dynamically
    await this.page.getByRole('button', { name: `Edit ${fieldName}`, exact: true }).click();

    // Open dropdown
    const dropdown = this.page.getByRole('combobox', { name: fieldName, exact: true });
    await dropdown.click();

    // Select value
    await this.page.getByRole('option', { name: value }).click();

    // Save
    await this.page.getByRole('button', { name: 'Save' }).click();
}



async readonlybutton(fieldName: string) {
    return this.page.getByRole('button', { name: `Edit ${fieldName}` });
}



async validateFieldChangeHistory(fieldName: string, newValue: string) {
    // Wait a moment for activity history section to render
    await this.waitForTimeout(1000);

    // Look for field name text in activity history (handles both tables and divs)
    const fieldNameLocator = this.page.getByText(fieldName, { exact: true });
    
    // Look for the new value text
    const newValueLocator = this.page.getByText(newValue, { exact: true });

    // Try to find a row/container that has both texts
    // Works with tables (tr), divs, or other Salesforce components
    const rowWithBoth = this.page.locator(
        `table tbody tr, div[role="row"], div[class*="row"], li, [class*="activity-item"]`,
        {
            has: fieldNameLocator
        }
    ).filter({
        has: newValueLocator
    }).first();

    // If not found in rows, just check if both values are visible on the page
    const fieldCount = await fieldNameLocator.count();
    const valueCount = await newValueLocator.count();
    
    if (fieldCount === 0 || valueCount === 0) {
        throw new Error(`Activity history for "${fieldName}" = "${newValue}" not found on page`);
    }

    // Return the row if found, otherwise return the field locator
    const rowCount = await rowWithBoth.count();
    return rowCount > 0 ? rowWithBoth : fieldNameLocator;
}






async isFieldNotVisible(fieldName: string) {
    return this.page.locator('records-record-layout, flexipage-record-home')
        .locator(`span:has-text("${fieldName}")`);
}



async openAnyI9GRRecord(): Promise<I9EnhancementRecordPage> {
    await this.waitForBlockingOverlaysToDisappear();

    // ✅ Locate first record from GR list
    const firstRecordLink = this.page
        .locator('tbody tr[role="row"] th[scope="row"] a')
        .first();

    await firstRecordLink.waitFor({ state: 'visible', timeout: 30000 });

    await firstRecordLink.click();

    // ✅ Wait for record page to load
    await this.page.waitForLoadState("domcontentloaded");
    await this.page.waitForURL('**/lightning/r/**', { timeout: 30000 }).catch(() => {});

    return new I9EnhancementRecordPage(this.page);
}




async getPicklistOptions(fieldName: string): Promise<string[]> {
    return await this.getPicklistOptionsByLabel(fieldName);
}




async editField(fieldName: string, value: string) {

    // ✅ Click Edit button
    await this.page.getByRole('button', { name: `Edit ${fieldName}`, exact: true }).click();

    // ✅ Open dropdown
    const dropdown = this.page.getByRole('combobox', { name: fieldName, exact: true });
    await dropdown.click();

    // ✅ Select value
    await this.page.getByRole('option', { name: value }).click();

    // ✅ Save
    const saveButton = this.page.getByRole('button', { name: 'Save' });
    await saveButton.click();

    // ✅ Wait for save to complete (button disappears after successful save)
    await saveButton.waitFor({ state: 'hidden', timeout: 5000 });
}


getSaveButton(): Locator {
    return this.page.getByRole('button', { name: 'Save' });
}


async isSaveButtonHidden() {
    const saveButton = this.page.getByRole('button', { name: 'Save' });

    return await saveButton.count();
}


async validateFieldChangeHistoryByFieldName(fieldName: string): Promise<Locator> {
    // Wait a moment for activity history section to render
    await this.waitForTimeout(1000);

    // Look for field name text in activity history
    const fieldNameLocator = this.page.getByText(fieldName, { exact: true });

    // Try to find a row/container that has the field name
    const rowWithField = this.page.locator(
        `table tbody tr, div[role="row"], div[class*="row"], li, [class*="activity-item"]`,
        {
            has: fieldNameLocator
        }
    ).first();

    const fieldCount = await fieldNameLocator.count();
    if (fieldCount === 0) {
        throw new Error(`Activity history for field "${fieldName}" not found on page`);
    }

    // Return the row if found, otherwise return the field locator
    const rowCount = await rowWithField.count();
    return rowCount > 0 ? rowWithField : fieldNameLocator;
}



async createGRRecord(employeeName: string) {

    // ✅ Click New
    await this.page.getByRole('button', { name: 'New' }).click();

    // ✅ Select record type
    await this.page.getByText('CIP_I9_GlobalRotators').click();

    // ✅ Go to next step
    await this.page.getByRole('button', { name: 'Next' }).click();

    // ✅ Enter employee name
    const employeeField = this.page.getByRole('combobox', { name: 'Employee Name' });
    await employeeField.click();
    await employeeField.fill(employeeName);

    // ✅ Select employee from dropdown
    await this.page
        .getByRole('option', { name: 'Neha Kumari Employee' })
        .locator('svg')
        .click();

    // ✅ Save record
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
}




}
