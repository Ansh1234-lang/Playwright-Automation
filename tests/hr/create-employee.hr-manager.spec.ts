import { test } from '@playwright/test';
import {
  CreateEmployeePage,
  type EmployeeScenario,
} from '../../pages/create-employee.page';
import {
  createEmployeeScenario,
  employeeDropdowns,
  missingEmployeeDropdownValues,
} from '../../test-data/hr/employee.data';

test.use({ storageState: '.auth/hr-manager.json' });

test('HR Manager creates an employee and verifies the generated Employee ID', async ({
  page,
}) => {
  test.setTimeout(30_000); // 60 seconds timeout for this test
  const missingDropdowns = missingEmployeeDropdownValues(employeeDropdowns);
  if (missingDropdowns.length > 0) {
    throw new Error(
      `Configure ${missingDropdowns.join(', ')} in employeeDropdowns before running this test.`,
    );
  }

  const scenario: EmployeeScenario = {
    ...createEmployeeScenario,
    dropdowns: employeeDropdowns,
  };
  const createEmployeePage = new CreateEmployeePage(page);

  await createEmployeePage.openCreateEmployee();
  await createEmployeePage.fillPersonalDetails(scenario.personal);
  await createEmployeePage.clickNext();
  await createEmployeePage.fillCompanyDetails(scenario.company, scenario.dropdowns);
  if (process.env.HR_BRANCH_DIAGNOSTIC_ONLY === '1') {
    console.log('Branch diagnostic complete; stopping before employee submission.');
    return;
  }
  await createEmployeePage.fillBankDetails(scenario.bank);
  await createEmployeePage.reviewForm(scenario.personal);

  const result = await createEmployeePage.submitOnce(scenario.dropdowns);
  console.log(
    `PASS: Employee created: ${result.employeeId} (${result.successMessage})`,
  );
});
