import axios from "axios";
import dotenv from "dotenv";
 
dotenv.config({ path: ".env.qa" });
 
// ================== CONFIG ==================
const ORG = process.env.ADO_ORG || "apps-its-us-deloitte";
const PROJECT = process.env.ADO_PROJECT || "Salesforce-Immigration";
const TEST_PLAN_ID = process.env.ADO_TEST_PLAN_ID || "6738158";
if (!process.env.ADO_PAT) {
  throw new Error("ADO_PAT is missing in environment variables");
}
const PAT = process.env.ADO_PAT;
 
const auth = {
  username: "",
  password: PAT,
};
 
// ================== CLASS ==================
export class ADOClient {
  // ================== UTILITY ==================
 
  // Retry logic (ESLint safe)
  async retryRequest<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
    for (let i = 0; i < retries; i++) {
      try {
        return await fn();
      } catch (err) {
        if (i === retries - 1) throw err;
      }
    }
    throw new Error("Retry failed");
  }
 
  async getWorkItem(id: number) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${id}?$expand=relations&api-version=7.0`;
 
    const response = await this.retryRequest(() => axios.get(url, { auth }));
 
    return response.data;
  }
 
  // ================== TEST CASE ==================
 
  async createTestCase(title: string, stepsXml: string, testCaseKey: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/$Test%20Case?api-version=7.0`;
 
    const response = await this.retryRequest(() =>
      axios.post(
        url,
        [
          { op: "add", path: "/fields/System.Title", value: title },
          {
            op: "add",
            path: "/fields/Microsoft.VSTS.TCM.Steps",
            value: stepsXml,
          },
          {
            op: "add",
            path: "/fields/System.Tags",
            value: `Automation; ${testCaseKey}`,
          },
        ],
        {
          auth,
          headers: { "Content-Type": "application/json-patch+json" },
        },
      ),
    );
 
    return response.data.id;
  }
 
  async findTestCaseByTag(testCaseKey: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/wiql?api-version=7.0`;
 
    const normalizedTag = testCaseKey.trim();
 
    const query = {
      query: `
      SELECT [System.Id]
      FROM WorkItems
      WHERE [System.WorkItemType] = 'Test Case'
      AND [System.TeamProject] = '${PROJECT}'
      AND [System.State] <> 'Removed'
      AND [System.Tags] CONTAINS '${normalizedTag}'
    `,
    };
 
    console.log("ADO → Searching Test Case with tag:", normalizedTag);
 
    const response = await this.retryRequest(() =>
      axios.post(url, query, { auth }),
    );
 
    const workItems = response.data.workItems;
 
    console.log(
      "ADO → Matching Test Cases:",
      workItems?.map((w: any) => w.id),
    );
 
    return workItems?.length ? workItems[0].id : null;
  }
  async findOrCreateTestCase(
    title: string,
    stepsXml: string,
    testCaseKey: string,
  ) {
    const existing = await this.findTestCaseByTag(testCaseKey);
    return existing || this.createTestCase(title, stepsXml, testCaseKey);
  }
 
  async getTestCaseByTitle(title: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/wiql?api-version=7.0`;
 
    const query = {
      query: `
      SELECT [System.Id]
      FROM WorkItems
      WHERE [System.WorkItemType] = 'Test Case'
      AND [System.Title] CONTAINS '${title}'
    `,
    };
 
    const response = await this.retryRequest(() =>
      axios.post(url, query, { auth }),
    );
 
    const workItems = response.data.workItems;
 
    return workItems.length > 0 ? workItems[0].id : null;
  }
 
  async closeTestCase(testCaseId: number) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${testCaseId}?api-version=7.0`;
 
    const body = [{ op: "add", path: "/fields/System.State", value: "Closed" }];
 
    await this.retryRequest(() =>
      axios.patch(url, body, {
        auth,
        headers: { "Content-Type": "application/json-patch+json" },
      }),
    );
  }
 
  async updateTestCaseState(testCaseId: number, state: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${testCaseId}?api-version=7.0`;
 
    const body = [{ op: "add", path: "/fields/System.State", value: state }];
 
    await this.retryRequest(() =>
      axios.patch(url, body, {
        auth,
        headers: { "Content-Type": "application/json-patch+json" },
      }),
    );
  }
 
  async addTagToTestCase(testCaseId: number, tag: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${testCaseId}?api-version=7.0`;
 
    const body = [{ op: "add", path: "/fields/System.Tags", value: tag }];
 
    await this.retryRequest(() =>
      axios.patch(url, body, {
        auth,
        headers: { "Content-Type": "application/json-patch+json" },
      }),
    );
  }
 
  // ================== LINKING ==================
 
  async linkTestCaseToUserStory(testCaseId: number, userStoryId: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${testCaseId}?api-version=7.0`;
 
    const response = await this.retryRequest(() =>
      axios.patch(
        url,
        [
          {
            op: "add",
            path: "/relations/-",
            value: {
              //rel: "System.LinkTypes.Hierarchy-Reverse", - to link under child
              rel: "Microsoft.VSTS.Common.TestedBy-Reverse",
              url: `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${userStoryId}`,
              attributes: { comment: "Linking Test Case to User Story" },
            },
          },
        ],
        {
          auth,
          headers: { "Content-Type": "application/json-patch+json" },
        },
      ),
    );
 
    return response.data;
  }
 
  async linkBugToTestCase(testCaseId: number, bugId: number) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${testCaseId}?api-version=7.0`;
 
    const body = [
      {
        op: "add",
        path: "/relations/-",
        value: {
          rel: "System.LinkTypes.Related",
          url: `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${bugId}`,
          attributes: { comment: "Bug linked from automation" },
        },
      },
    ];
 
    await this.retryRequest(() =>
      axios.patch(url, body, {
        auth,
        headers: { "Content-Type": "application/json-patch+json" },
      }),
    );
  }
 
  // ================== EXECUTION ==================
 
  async createTestRun(testCaseId: number) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/test/runs?api-version=7.0`;
 
    const response = await this.retryRequest(() =>
      axios.post(
        url,
        {
          name: `Playwright Run - ${new Date().toISOString()}`,
          automated: true,
          plan: { id: TEST_PLAN_ID },
          pointIds: [],
          testCaseIds: [testCaseId],
        },
        { auth },
      ),
    );
 
    return response.data.id;
  }
 
  async updateTestResult(runId: number, testCaseId: number, outcome: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/test/Runs/${runId}/results?api-version=7.0`;
 
    const response = await this.retryRequest(() =>
      axios.patch(
        url,
        [
          {
            testCase: { id: testCaseId },
            outcome,
          },
        ],
        { auth },
      ),
    );
 
    return response.data;
  }
 
  async completeTestRun(runId: number) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/test/runs/${runId}?api-version=7.0`;
 
    const response = await this.retryRequest(() =>
      axios.patch(url, { state: "Completed" }, { auth }),
    );
 
    return response.data;
  }
 
  // ================== BUG ==================
 
  async findBugByTag(tag: string): Promise<number | undefined> {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/wiql?api-version=7.0`;
 
    const query = {
      query: `
      SELECT [System.Id]
      FROM WorkItems
      WHERE [System.WorkItemType] = 'Bug'
      AND [System.Tags] CONTAINS '${tag}'
      AND [System.State] <> 'Closed'
    `,
    };
 
    const response = await this.retryRequest(() =>
      axios.post(url, query, { auth }),
    );
 
    const workItems = response.data.workItems;
 
    return workItems?.length ? workItems[0].id : undefined;
  }
 
  async createBug(
    title: string,
    description: string,
    userStoryId?: string,
    steps?: string[],
    testCaseKey?: string,
    errorMessage?: string,
  ) {
    if (!testCaseKey) {
      console.warn("testCaseKey is missing → skipping bug creation");
      return;
    }
 
    const bugTag = `${testCaseKey}_BUG`;
 
    // Check Duplicate
    const existingBugId = await this.findBugByTag(bugTag);
 
    if (existingBugId) {
      console.log(`Bug already exists: ${existingBugId}, skipping creation`);
      return { id: existingBugId, isNew: false }; // Existing
    }
 
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/$Bug?api-version=7.0`;
 
    const body: any[] = [
      { op: "add", path: "/fields/System.Title", value: title },
      { op: "add", path: "/fields/System.Description", value: description },
      {
        op: "add",
        path: "/fields/System.Tags",
        value: `Automation; ${bugTag}`,
      },
      {
        op: "add",
        path: "/fields/Microsoft.VSTS.Common.Severity",
        value: "2 - High",
      },
      { op: "add", path: "/fields/Microsoft.VSTS.Common.Priority", value: 1 },
    ];
 
    // CLEAN REPRO STEPS
 
    if (steps?.length) {
      const reproSteps = `
${steps.map((s, i) => `${i + 1}. ${s}`).join("<br/>")}
 
<br/><br/>
<b>Expected Result:</b><br/>
All steps should execute successfully as per defined validations.<br/><br/>
 
<b>Actual Result:</b><br/>
<b>Status:</b> FAILED<br/>
<b>Time:</b> ${new Date().toISOString()}<br/>
<b>Error:</b> ${errorMessage || "Test failed due to unexpected error"}
`;
 
      body.push({
        op: "add",
        path: "/fields/Microsoft.VSTS.TCM.ReproSteps",
        value: reproSteps,
      });
    }
 
    // Link the bug to User Story
    if (userStoryId) {
      body.push({
        op: "add",
        path: "/relations/-",
        value: {
          rel: "System.LinkTypes.Related",
          url: `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${userStoryId}`,
          attributes: { comment: "Bug linked to User Story" },
        },
      });
    }
 
    const response = await this.retryRequest(() =>
      axios.post(url, body, {
        auth,
        headers: { "Content-Type": "application/json-patch+json" },
      }),
    );
 
    return { id: response.data.id, isNew: true }; // New bug
  }
 
  async uploadAttachment(filePath: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/attachments?fileName=screenshot.png&api-version=7.0`;
 
    const fs = await import("fs");
    const fileContent = fs.readFileSync(filePath);
 
    const response = await this.retryRequest(() =>
      axios.post(url, fileContent, {
        auth,
        headers: { "Content-Type": "application/octet-stream" },
      }),
    );
 
    return response.data.url;
  }
 
  async attachFileToBug(bugId: number, attachmentUrl: string) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${bugId}?api-version=7.0`;
 
    const response = await this.retryRequest(() =>
      axios.patch(
        url,
        [
          {
            op: "add",
            path: "/relations/-",
            value: {
              rel: "AttachedFile",
              url: attachmentUrl,
              attributes: { comment: "Failure Screenshot" },
            },
          },
        ],
        {
          auth,
          headers: { "Content-Type": "application/json-patch+json" },
        },
      ),
    );
 
    return response.data;
  }
 
  async updateAutomationStatus(testCaseId: number) {
    const url = `https://dev.azure.com/${ORG}/${PROJECT}/_apis/wit/workitems/${testCaseId}?api-version=7.0`;
    const body = [
      {
        op: "add",
        path: "/fields/Microsoft.VSTS.TCM.AutomatedTestName",
        value: `Playwright_${testCaseId}`,
      },
      {
        op: "add",
        path: "/fields/Microsoft.VSTS.TCM.AutomatedTestStorage",
        value: "PlaywrightFramework",
      },
      {
        op: "add",
        path: "/fields/Microsoft.VSTS.TCM.AutomatedTestId",
        value: `${testCaseId}`,
      },
    ];
    await this.retryRequest(() =>
      axios.patch(url, body, {
        auth,
        headers: { "Content-Type": "application/json-patch+json" },
      }),
    );
  }
}