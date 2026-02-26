import { Locator,test, Page } from "@playwright/test";
import { OrangeHRM } from "./OrangeHRM";
export class LoginPage {

    // Define selectors
    readonly page: Page;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;

    // Initialize selectors using constructor
    constructor(page: Page) {
        this.page = page
        this.usernameInput = page.locator('input[name="username"]');
        this.passwordInput = page.locator('input[name="password"]');
        this.loginButton = page.getByRole('button', { name: 'Login' });
    }

    //perform Login
    async performLogin(url: string, username: string, password: string) {
        await test.step(`Login with username: ${username}`, async () => {
            await this.gotoLoginPage(url)
            await this.usernameInput.fill(username);
            await this.passwordInput.fill(password);
            await this.loginButton.click();
            await this.waitForLoad();
            await this.verifyDashboardURL();
        });

    }
    // Navigate to Login Page
    async gotoLoginPage(url: string) {
        await test.step(`Navigate to Login Page: ${url}`, async () => {
            await this.page.goto(url);
            await this.waitForLoad();
        });
    }

    // Wait for page load
    async waitForLoad() {
        await test.step('Wait for page to load', async () => {
            await this.page.waitForLoadState('load');
        });
    }

    //verify Dashboard URL
    async verifyDashboardURL() {
        await test.step('Verify Dashboard URL', async () => {
            await this.page.waitForURL(/dashboard/);
        })
    }


    //click on orange hrm inc link and it opens new tab
    async clickOrangeHRMIncLinkAndOpenNewPage() {
        const orangeHRMIncLink = this.page.locator('a:has-text("OrangeHRM, Inc")');
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page'),
            orangeHRMIncLink.click()
        ]);
        await newPage.waitForLoadState();
        return new OrangeHRM(newPage);
    }   
}