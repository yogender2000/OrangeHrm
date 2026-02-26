import { Locator, Page } from "@playwright/test";
import {test,expect} from "../fixtures/index.fixtures";

export class OrangeHRM {

    readonly page: Page;    
    constructor(page: Page) {
        this.page = page     
    }   
   
    // verify url upgrade-to-advanced
    async verifyOrangeHRM_url() {
        await test.step('Verify Upgrade URL', async () => {
            await expect(this.page).toHaveURL("https://www.orangehrm.com/");
        })
    }
}