import { test, expect } from '../fixtures/index.fixtures';
import {addEmployeeData} from '../utils/data.json';
import assertion from '../utils/assertion.json';
import { secrets } from '../config/env.config';

    test('Navigate to PIM page and Add Employee', async ({ page,loginPage, dashboardPage, addEmployeePage }) => {

        //perform login
        await test.step('Perform Login', async () => {
            await loginPage.performLogin(secrets.URL!, secrets.VALID_USERNAME!, secrets.VALID_PASSWORD!);
        });

        //navigate to PIM and add employee
        await test.step('Navigate to PIM and Add Employee', async () => {
            await dashboardPage.navigateToPIMPage();
            await addEmployeePage.clickAddEmployeeLink();
            await addEmployeePage.addNewEmployee(addEmployeeData.firstName, addEmployeeData.lastName);
            await expect(addEmployeePage.toastMessage).toHaveText(assertion.successfullySaved);
        });
    })

