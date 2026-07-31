import { Then, When } from "@cucumber/cucumber";
import { CustomWorld } from "../support/custom-world";
import { OutlookWebPage } from "@pages/outlook-page";
 

 




Then('I should receive email notification {string}', { timeout: 180000 }, async function (this: CustomWorld, emailSubject: string) {
const creationTime = this.IXTCreationTime;
const outlookWebPage = this.getPageObject(OutlookWebPage);
 

if (!creationTime) {
   throw new Error('Creation time not captured. Make sure timestamp is stored during contact/interview creation.');
}

console.log(`🔍 Validating email notification sent at ${creationTime.toLocaleTimeString()}`);

// Navigate to Outlook and login
await outlookWebPage.goto();
await outlookWebPage.login();

// Email SHOULD be received - verify it exists and open it
try {
   await outlookWebPage.searchAndOpenEmailByTime(emailSubject, creationTime);
   this.emailNotificationFound = true;
   console.log(`✅ Email notification "${emailSubject}" was received as expected`);
} catch (error) {
   this.emailNotificationFound = false;
   throw new Error(`❌ Expected email notification "${emailSubject}" but it was NOT received. Error: ${error}`);
}
});

When('I should receive email notification matching subject {string}', { timeout: 180000 }, async function (this: CustomWorld, emailSubjectPattern: string) {
const outlookWebPage = this.getPageObject(OutlookWebPage);
const ixtId = this.ixtId || this.currentIxtnumber;
const creationTime = this.IXTCreationTime || new Date(Date.now() - 5 * 60 * 1000);

const staticPrefix = emailSubjectPattern.includes("[")
   ? emailSubjectPattern.slice(0, emailSubjectPattern.indexOf("[")).trim()
   : emailSubjectPattern;

const subjectSearchTerm = ixtId
   ? `${staticPrefix} ${ixtId}`.trim()
   : staticPrefix;

console.log(`🔍 Validating email notification with subject pattern: ${emailSubjectPattern}`);
console.log(`🔎 Search term used in Outlook: ${subjectSearchTerm}`);

await outlookWebPage.goto();
await outlookWebPage.login();

try {
    await outlookWebPage.searchAndOpenEmailByTime(subjectSearchTerm, creationTime);
    this.emailNotificationFound = true;
    console.log(`✅ Email notification matching pattern was received`);
} catch (error) {
    this.emailNotificationFound = false;
    throw new Error(`❌ Expected email notification matching "${emailSubjectPattern}" but none was found. Error: ${error}`);
}
});
