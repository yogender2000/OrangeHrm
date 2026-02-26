import { log } from 'console';
import { test, expect } from '../fixtures/index.fixtures';
import { secrets } from '../config/env.config';
  
  test('should login successfully and navigate to dashboard', async ({ page, loginPage, dashboardPage }) => {

    // Use the loginPage fixture to perform login
    await test.step('Perform Login and Verify Dashboard', async () => {
      await loginPage.performLogin(secrets.URL!, secrets.VALID_USERNAME!, secrets.VALID_PASSWORD!);
      await dashboardPage.verifyDashboardHeading();
    });

    //navigate to admin user
    await test.step('Navigate to Admin Page', async () => {
      await dashboardPage.navigateToAdminPage();
      await dashboardPage.verifyAdminPage();
    });
  });

  test('Verify new page opens on clicking on orange HRM link', async ({ page, loginPage, orangeHRM }) => {

    //Navigate to login page
    await test.step('Navigate to Login Page', async () => {
      await loginPage.gotoLoginPage(secrets.URL!);
    });
    // click on orange HRM inc link
    await test.step('Click on OrangeHRM Inc Link', async () => {
      let orangeHrm = await loginPage.clickOrangeHRMIncLinkAndOpenNewPage();
      await orangeHrm.verifyOrangeHRM_url();
    });


  });

