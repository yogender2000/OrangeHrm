import { test, Page } from "@playwright/test";

export class AddEmployeePage {

    // Define selectors
    readonly page;
    readonly firstNameInput;
    readonly lastNameInput;
    readonly saveButton;
    readonly toastMessage;

    // Initialize selectors using constructor
    constructor(page: Page) {
        this.page = page
        this.firstNameInput = page.locator('input[name="firstName"]');
        this.lastNameInput = page.locator('input[name="lastName"]');
        this.saveButton = page.getByRole('button', { name: 'Save' });   
        this.toastMessage = page.locator("//p[contains(@class,'toast-message')]");
    }

    //click on Add Employee link
    async clickAddEmployeeLink() {
        await test.step('Click on Add Employee Link', async () => {
            const addEmployeeLink = this.page.getByRole('link', { name: 'Add Employee' });
            await addEmployeeLink.click();
            await this.page.waitForURL(/addEmployee/);
        }); 
    }

    // Add new employee
    async addNewEmployee(firstName: string, lastName: string) {
        await test.step(`Add New Employee: ${firstName} ${lastName}`, async () => {
            await this.firstNameInput.fill(firstName);
            await this.lastNameInput.fill(lastName);
            await this.saveButton.click();
        });
    }

}