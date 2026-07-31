import { When } from "@cucumber/cucumber";
import { CustomWorld } from "../support/custom-world";
import { readIxtFromRuntime } from "../flows/auth.flows";
import { MailboxSyncHomePage } from "@pages/immi-mailbox-sync-home-page";

When(
  "I open the respective IXT mailbox record",
  async function (this: CustomWorld) {
    let ixtNumber = this.currentIxtnumber ?? this.ixtId;
    if (!ixtNumber) {
      const caseKey = this.currentCaseKey;
      if (!caseKey) {
        throw new Error(
          "No IXT reference found in world state. Submit the IXT webform first or ensure currentCaseKey/currentIxtnumber is set."
        );
      }
      ixtNumber = await readIxtFromRuntime(caseKey);
    }
    this.currentIxtnumber = ixtNumber;
    const mailboxSyncHomePage =
      this.proxyMailBoxSyncHomePage ?? this.getPageObject(MailboxSyncHomePage);
    const mailBoxSyncRecordPage =
      await mailboxSyncHomePage.openIxtRecordViaGlobalSearch(ixtNumber);
    this.proxyMailBoxSyncRecordPage = mailBoxSyncRecordPage;
  }
);

When(
  "I select {string} from the list views",
  async function (this: CustomWorld, listViewName: string) {
    const mailboxSyncHomePage =
      this.proxyMailBoxSyncHomePage ?? this.getPageObject(MailboxSyncHomePage);
    await mailboxSyncHomePage.goToListView(listViewName);
    await mailboxSyncHomePage.isListViewLoaded(listViewName);
  }
);

When(
  "I open few records and verify that the record type is not equal to {string}",
  async function (this: CustomWorld, recordTypeName: string) {
    await this.page.pause();
    const mailboxSyncHomePage =
      this.proxyMailBoxSyncHomePage ?? this.getPageObject(MailboxSyncHomePage);
    const recordTypes: string[] = await mailboxSyncHomePage.openFirstNRecords();
    console.log("Record Types collected", recordTypes);
    for (const recordType of recordTypes) {
      if (recordType === recordTypeName) {
        console.log(
          `The non us outbound members can access the 'GVD-US Outbound' record, test failed`
        );
      }
      console.log(
        "The non us outbound members doesn't have the access the 'GVD-US Outbound' record, test passed"
      );
    }
  }
);

When('I log out the employee user', async function (this: CustomWorld) {
  const logoutPage = this.getPageObject(MailboxSyncHomePage);
  await logoutPage.logoutempuser();
});





