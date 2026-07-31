import { When } from "@cucumber/cucumber";
import {UsInboundHomePage} from "@pages/us-inbound-home-page";
import expectedData from "../test-data/ixtWebFormExpectedData.json";
type MailboxCasekey = keyof typeof expectedData;



When('I navigate to contact object page', async function () {
  const home = new UsInboundHomePage(this.page);
  await home.contactObject();
});


When ('I select the contact List View {string}', async function (listViewName: string) {
  const homePage = new UsInboundHomePage(this.page);
  await homePage.selectListView(listViewName);
});



When('I navigate to US inbound queries object page', async function () {
  const homePage = new UsInboundHomePage(this.page);
  await homePage.inboundobject();
});


When('I select the US inbound queries List View {string}', async function (listViewName: string) {
  const homePage = new UsInboundHomePage(this.page);
  await homePage.listviewusinbound(listViewName);
});
