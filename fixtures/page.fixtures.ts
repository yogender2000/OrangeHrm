import {test as base} from '@playwright/test';
import {LoginPage} from '../pages/LoginPage';
import { OrangeHRM } from '../pages/OrangeHRM';
import {DashboardPage} from '../pages/DashboardPage';
import { AddEmployeePage } from '../pages/PIM/AddEmployeePage';

type pageFixtures = {
    loginPage: LoginPage;
    dashboardPage: DashboardPage;
    orangeHRM: OrangeHRM
    addEmployeePage: AddEmployeePage
};

export const pageFixtures = base.extend<pageFixtures>({
    loginPage: async ({page}, use) => {
         await use(new LoginPage(page));
    },

     dashboardPage: async ({page}, use) => {
         await use(new DashboardPage(page));
    },

     orangeHRM: async ({page}, use) => {
         await use(new OrangeHRM(page));
    },

    addEmployeePage: async ({page}, use) => {
        await use (new AddEmployeePage(page));
    }
});


