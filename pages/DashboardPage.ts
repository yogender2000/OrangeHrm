import { test, Page } from "@playwright/test";

export class DashboardPage {

    readonly page: Page;

    constructor(page: Page) {
        this.page = page
    }

    //verify Dashboard Heading
    async verifyDashboardHeading() {
        await test.step('Verify Dashboard Heading', async () => {
            const dashboardHeading = this.page.locator('h6:has-text("Dashboard")');
            await dashboardHeading.waitFor({ state: 'visible', timeout: 5000 });
        });

    }

    //Navigate to admin page
    async navigateToAdminPage() {
        await test.step('Navigate to Admin Page', async () => {
            const adminLink = this.page.getByRole('link', { name: 'Admin' });
            await adminLink.click();
            await this.page.waitForURL(/viewSystemUsers/);
        });
    }

    //verify admin page
    async verifyAdminPage() {
        await test.step('Verify Admin Page', async () => {
            const systemUsersHeading = this.page.locator('h6:has-text("User Management")');
            await systemUsersHeading.waitFor({ state: 'visible', timeout: 5000 });
        });
    }

    //navigate to pim page
    async navigateToPIMPage() {
        await test.step('Navigate to PIM Page', async () => {
            const pimLink = this.page.getByRole('link', { name: 'PIM' });
            await pimLink.click();
            await this.page.waitForURL(/viewEmployeeList/);
        });
    }


}