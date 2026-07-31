import { Page } from '@playwright/test';
 
export class OutlookWebPage {
  private readonly url: string;
  private readonly email: string;
  private readonly password: string;
 
  constructor(private readonly page: Page) {
    this.url = process.env.OUTLOOK_URL || 'https://outlook.office.com/mail';
    this.email = process.env.OUTLOOK_EMAIL || '';
    this.password = process.env.OUTLOOK_PASSWORD || '';
  }
 
  async goto() {
    await this.page.goto(this.url);
  }
 
  async login(email?: string, password?: string) {
    const user = email || this.email;
    const pass = password || this.password;
    await this.page.getByRole('textbox', { name: /Enter your email, phone, or/i }).click();
    await this.page.getByRole('textbox', { name: /Enter your email, phone, or/i }).fill(user);
    await this.page.getByRole('button', { name: /Next/i }).click();
    await this.page.waitForTimeout(300);
    await this.page.getByRole('textbox', { name: /Enter the password for/i }).fill(pass);
    await this.page.getByRole('button', { name: /Sign in/i }).click();

    await this.page.waitForTimeout(20000);
  }
 async searchAndOpenEmail(subject: string) {
    // Click Inbox
    await this.page.getByRole('treeitem', { name: /Inbox selected/i }).click();
    // Click search box
    await this.page.getByRole('textbox', { name: /Search for email, meetings,/i }).click();
    await this.page.waitForTimeout(20000);
    // Fill subject and search
    await this.page.getByRole('textbox', { name: /Search for email, meetings,/i }).fill(subject);
    await this.page.getByRole('textbox', { name: /Search for email, meetings,/i }).press('Enter');
    await this.page.waitForTimeout(20000);
    // Locate the first email using XPath
    const emailElement = this.page.locator("(//div[@class='customScrollBar jEpCF']//div//div[@data-convid])[1]");
    await emailElement.waitFor({ timeout: 10000 });
    await emailElement.click();
    // Scroll to bottom
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.page.waitForTimeout(1000);
  }
 
  async searchAndOpenEmailByTime(subject: string, sentTime: Date, maxRetries: number = 5, retryDelay: number = 5000) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      console.log(`🔍 Attempt ${attempt}/${maxRetries}: Searching for approval email...`);
     
      await this.prepareEmailSearch(attempt, subject);
      const emailItems = this.page.locator("[data-convid]");
      const count = await emailItems.count();
      console.log(`Found ${count} emails matching subject`);
     
      const matchFound = await this.findAndOpenMatchingEmail(emailItems, count, sentTime, attempt);
      if (matchFound) {
        return;
      }
     
      if (attempt < maxRetries) {
        console.log(`⏳ No match found. Waiting ${retryDelay/1000}s before retry...`);
        await this.page.waitForTimeout(retryDelay);
      }
    }
   
    throw new Error(`❌ Failed after ${maxRetries} attempts: No email found matching subject "${subject}" received 0-10 minutes AFTER ${sentTime.toLocaleTimeString()}`);
  }
 
  private async prepareEmailSearch(attempt: number, subject: string) {
    if (attempt > 1) {
      console.log('Reloading Outlook page...');
      await this.page.reload();
      await this.page.waitForTimeout(3000);
    }
   
    await this.page.getByRole('treeitem', { name: /Inbox selected/i }).click();
    await this.page.waitForTimeout(5000);
   
    const searchBox = this.page.locator('input[placeholder*="Search"]');
    await searchBox.waitFor({ state: 'visible', timeout: 10000 });
    await searchBox.click();
    await searchBox.fill(subject);
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
    await this.page.waitForTimeout(3000);
  }
 
  private async findAndOpenMatchingEmail(emailItems: any, count: number, sentTime: Date, attempt: number): Promise<boolean> {
    for (let i = 0; i < count; i++) {
      const emailItem = emailItems.nth(i);
      const displayedTime = await this.extractEmailTime(emailItem, i);
     
      if (!displayedTime) {
        continue;
      }
     
      console.log(`Email ${i + 1} time: ${displayedTime}`);
     
      if (this.isTimeMatch(displayedTime, sentTime)) {
        await this.openEmail(emailItem, displayedTime, attempt);
        return true;
      }
    }
    return false;
  }
 
  private async extractEmailTime(emailItem: any, index: number): Promise<string> {
    try {
      const displayedTime = await this.getTimeFromAriaLabel(emailItem) || await this.getTimeFromTextPattern(emailItem);
     
      if (!displayedTime) {
        console.log(`⏭️  Email ${index + 1}: No time format found, skipping...`);
      }
     
      return displayedTime;
    } catch (error) {
      console.log(`⏭️  Email ${index + 1}: Skipped - No AM/PM time format found (likely older email with date format like "Mon 3/2")`, error);
      return '';
    }
  }
 
  private async getTimeFromAriaLabel(emailItem: any): Promise<string> {
    const timeByAriaLabel = emailItem.locator('span[aria-label*=":"]').first();
    const ariaLabelCount = await timeByAriaLabel.count();
   
    if (ariaLabelCount > 0) {
      const ariaLabel = await timeByAriaLabel.getAttribute('aria-label');
      if (ariaLabel && (ariaLabel.includes('AM') || ariaLabel.includes('PM'))) {
        return ariaLabel.trim();
      }
    }
   
    return '';
  }
 
  private async getTimeFromTextPattern(emailItem: any): Promise<string> {
    const timePattern = emailItem.locator('span').filter({ hasText: /\d+:\d+\s*(AM|PM)/i });
    const timePatternCount = await timePattern.count();
   
    if (timePatternCount > 0) {
      return (await timePattern.first().textContent())?.trim() || '';
    }
   
    return '';
  }
 
  private async openEmail(emailItem: any, displayedTime: string, attempt: number) {
    console.log(`✓ Match found in attempt ${attempt}! Opening email with time: ${displayedTime}`);
    await emailItem.click();
    await this.page.waitForTimeout(1000);
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }
 
  private isTimeMatch(outlookTime: string, sentTime: Date, toleranceMinutes: number = 10): boolean {
    try {
      // Parse Outlook time format "1:00 PM" or "12:30 PM" or "Tue 2:33 PM"
      // Strip day-of-week prefix if present (Mon, Tue, Wed, etc.)
      const cleanedTime = outlookTime.replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+/i, '').trim();
     
      const today = new Date();
      const [time, period] = cleanedTime.split(' '); // ["1:00", "PM"]
     
      // Validate we have both time and period
      if (!time || !period || !time.includes(':')) {
        console.log(`  ⚠️  Invalid time format: "${outlookTime}" - skipping`);
        return false;
      }
     
      const [hours, minutes] = time.split(':').map(Number); // [1, 0]
     
      let hour24 = hours;
      if (period === 'PM' && hours !== 12) {
        hour24 = hours + 12;
      } else if (period === 'AM' && hours === 12) {
        hour24 = 0;
      }
     
      const outlookDateTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hour24, minutes);
     
      // Validate the created date
      if (Number.isNaN(outlookDateTime.getTime())) {
        console.log(`  ⚠️  Invalid date created from "${outlookTime}" - skipping`);
        return false;
      }
     
      // Calculate time difference in minutes (positive = email is AFTER contact creation)
      const diffMinutes = (outlookDateTime.getTime() - sentTime.getTime()) / 60000;
     
      // Validate diffMinutes is not NaN
      if (Number.isNaN(diffMinutes)) {
        console.log(`  ⚠️  Invalid time difference (NaN) - skipping`);
        return false;
      }
     
      console.log(`Comparing: Outlook=${outlookDateTime.toLocaleTimeString()}, Sent=${sentTime.toLocaleTimeString()}, Diff=${diffMinutes.toFixed(1)} min`);
     
      // Outlook rounds times to the minute, so allow -1 minute tolerance for rounding
      // (e.g., email sent at 10:25:30 shows as "10:25 AM" which is 10:25:00)
      // Match emails within -1 to +10 minutes of the sent time
      if (diffMinutes < -1) {
        console.log(`  ⏮️  Email is from BEFORE contact creation (${Math.abs(diffMinutes).toFixed(1)} min earlier) - skipping`);
        return false;
      }
     
      if (diffMinutes > toleranceMinutes) {
        console.log(`  ⏭️  Email is too far in the future (${diffMinutes.toFixed(1)} min after) - skipping`);
        return false;
      }
     
      console.log(`  ✅ Email is within valid range (${diffMinutes.toFixed(1)} min from contact creation)`);
      return true;
    } catch (error) {
      console.error('Error parsing time:', error);
      return false;
    }
  }
}
 