
import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import {acceptCookiesIfPresent} from '../utils/cookie-consent.helper';

const workspaceError =
  'Undefined property: App\\Events\\DefaultData::$workspace_id';
const restartMarker = path.resolve(__dirname, '..', '.playwright-server-restart');

function stopLaravelServer(): void {
  const command = [
    '$listener = Get-NetTCPConnection -LocalPort 8000 -State Listen | Select-Object -First 1',
    "if (-not $listener) { throw 'No Laravel server is listening on port 8000.' }",
    '$processes = @(Get-CimInstance Win32_Process)',
    '$target = $processes | Where-Object { $_.ProcessId -eq $listener.OwningProcess } | Select-Object -First 1',
    "while ($target -and $target.CommandLine -notmatch 'artisan\\s+serve') { $parentId = [int]$target.ParentProcessId; $target = $processes | Where-Object { $_.ProcessId -eq $parentId } | Select-Object -First 1 }",
    "if (-not $target) { throw 'Could not identify the Playwright-managed artisan serve process; refusing to stop an unrelated process.' }",
    '$processIds = @([int]$target.ProcessId)',
    'do { $children = @($processes | Where-Object { $processIds -contains [int]$_.ParentProcessId -and $processIds -notcontains [int]$_.ProcessId } | ForEach-Object { [int]$_.ProcessId }); if ($children.Count -gt 0) { $processIds += $children } } while ($children.Count -gt 0)',
    '[array]::Reverse($processIds)',
    'foreach ($processId in $processIds) { Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue }',
  ].join('; ');

  execFileSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', command],
    { stdio: 'inherit' },
  );
}

function isLaravelReady(): Promise<boolean> {
  return new Promise((resolve) => {
    const request = http.get(
      { hostname: '127.0.0.1', port: 8000, path: '/login', timeout: 1_000 },
      (response) => {
        response.resume();
        resolve(response.statusCode !== undefined && response.statusCode < 500);
      },
    );

    request.on('timeout', () => request.destroy());
    request.on('error', () => resolve(false));
  });
}

async function restartLaravelServer(): Promise<void> {
  await fs.writeFile(restartMarker, 'restart');
  stopLaravelServer();

  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (await isLaravelReady()) {
      await fs.rm(restartMarker, { force: true });
      console.log('Laravel cache cleared and local server restarted.');
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  await fs.rm(restartMarker, { force: true });
  throw new Error('Laravel server did not restart on 127.0.0.1:8000.');
}

const roles = [
  {
    name: 'ERP Admin',
    emailEnv: 'ERP_ADMIN_EMAIL',  
    passwordEnv: 'ERP_ADMIN_PASSWORD',
    stateFile: '.auth/erp-admin.json',
  },
  // {
  //   name: 'Purchase Executive 1',
  //   emailEnv: 'ERP_ARJUN_PURCHASE_EXECUTIVE_EMAIL',
  //   passwordEnv: 'ERP_ARJUN_PURCHASE_EXECUTIVE_PASSWORD',
  //   stateFile: '.auth/purchase-executive-arjun.json',
  // },
  // {
  //   name:'Purchase Executive 2',
  //   emailEnv: 'ERP_VIKRAM_PURCHASE_EXECUTIVE_EMAIL',
  //   passwordEnv: 'ERP_VIKRAM_PURCHASE_EXECUTIVE_PASSWORD',
  //   stateFile: '.auth/purchase-executive.json',
  // },
  // {
  //   name: 'Purchase Executive 3',
  //   emailEnv: 'ERP_PRIYA_PURCHASE_EXECUTIVE_EMAIL',
  //   passwordEnv: 'ERP_PRIYA_PURCHASE_EXECUTIVE_PASSWORD',
  //   stateFile: '.auth/purchase-executive-priya.json',
  // },
  // {
  //   name: 'Security Guard',
  //   emailEnv: 'ERP_ADITYA_SECURITY_GUARD_EMAIL',
  //   passwordEnv: 'ERP_ADITYA_SECURITY_GUARD_PASSWORD',
  //   stateFile: '.auth/security-guard.json',
  // },
  // {
  //   name:'Security Supervisor',
  //   emailEnv:'ERP_ROHAN_SECURITY_SUPERVISOR_EMAIL',
  //   passwordEnv:'ERP_ROHAN_SECURITY_SUPERVISOR_PASSWORD',
  //   stateFile:'.auth/security-supervisor.json',
  // },
  // {
  //   name:'Lab Supevisor',
  //   emailEnv:'ERP_SATYA_LAB_SUPERVISOR_EMAIL',
  //   passwordEnv:'ERP_SATYA_LAB_SUPERVISOR_PASSWORD',
  //   stateFile:'.auth/lab-supervisor.json',
  // },
  // {
  //   name:'Lab Executive',
  //   emailEnv:'ERP_MAMTA_LAB_EXECUTIVE_EMAIL',
  //   passwordEnv:'ERP_MAMTA_LAB_EXECUTIVE_PASSWORD',
  //   stateFile:'.auth/lab-executive.json',
  // },
  // {
  //   name: 'Weight Executive',
  // emailEnv: 'ERP_ARJUN_WEIGHT_EXECUTIVE_EMAIL',
  // passwordEnv: 'ERP_ARJUN_WEIGHT_EXECUTIVE_PASSWORD',
  // stateFile: '.auth/weight-executive.json',
  // },
  // {
  //   name:'Warehouse Manager',
  //   emailEnv:'ERP_ASHOK_WAREHOUSE_MANAGER_EMAIL',
  //   passwordEnv:'ERP_ASHOK_WAREHOUSE_MANAGER_PASSWORD',
  //   stateFile:'.auth/warehouse-manager.json',
  // },
  // {
  //   name:'Store manager',
  //   emailEnv:'ERP_MOHAN_STORE_MANAGER_EMAIL',
  //   passwordEnv:'ERP_MOHAN_STORE_MANAGER_PASSWORD',
  //   stateFile:'.auth/store-manager.json',
  // },
  // {
  //   name:'Store Keeper',
  //   emailEnv:'ERP_AMIT_STORE_KEEPER_EMAIL',
  //   passwordEnv:'ERP_AMIT_STORE_KEEPER_PASSWORD',
  //   stateFile:'.auth/store-keeper-amit.json',
  // },
  // {
  //   name: 'Accounts Executive',
  //   emailEnv: 'ERP_MIRA_ACCOUNTANT_EMAIL',
  //   passwordEnv: 'ERP_MIRA_ACCOUNTANT_PASSWORD',
  //   stateFile: '.auth/accounts-executive.json',
  // },
  // {
  //   name:'Hr Manager',
  //   emailEnv:'ERP_HR_MANAGER_EMAIL',
  //   passwordEnv:'ERP_HR_MANAGER_PASSWORD',
  //   stateFile:'.auth/hr-manager.json',
  // },
  // {
  //   name:'Hr Executive',
  //   emailEnv:'ERP_AASTHA_HR_EXECUTIVE_EMAIL',
  //   passwordEnv:'ERP_AASTHA_HR_EXECUTIVE_PASSWORD',
  //   stateFile:'.auth/hr-executive.json',
  // }
];

for (const role of roles) {
  test(`save authenticated session: ${role.name}`, async ({
    page,
    context,
  }) => {
    test.setTimeout(120_000);

    const email = process.env[role.emailEnv];
    const password = process.env[role.passwordEnv];

    if (!email || !password) {
      throw new Error(
        `Missing ${role.emailEnv} or ${role.passwordEnv} for ${role.name}`,
      );
    }

    const attemptLogin = async (): Promise<boolean> => {
      await page.goto('/login', { waitUntil: 'domcontentloaded' });

      if ((await page.locator('body').innerText()).includes(workspaceError)) {
        return false;
      }

      await acceptCookiesIfPresent(page);
      await page.locator('input[name="email"]').fill(email);
      await page.locator('input[name="password"]').fill(password);
      await page.getByRole('button', { name: 'Login' }).click();

      await page.waitForFunction(
        (errorText) =>
          document.body.innerText.includes(errorText) ||
          /^\/(?:select-financial-year|dashboard|home(?:\/task)?)(?:\/|$)/.test(
            window.location.pathname,
          ),
        workspaceError,
        { timeout: 10_000 },
      );

      if ((await page.locator('body').innerText()).includes(workspaceError)) {
        return false;
      }

      if (new URL(page.url()).pathname === '/select-financial-year') {
        if (!/(admin|hr)/i.test(role.name)) {
          throw new Error(
            `${role.name} was redirected to the financial-year selection page, but only Admin/HR roles are configured to select a year.`,
          );
        }

        const yearSelect = page.locator('select[name="financial_year"]');
        await expect(yearSelect).toBeVisible();

        const options = await yearSelect.locator('option').evaluateAll((elements) =>
          elements.map((element) => ({
            value: (element as HTMLOptionElement).value,
            disabled: (element as HTMLOptionElement).disabled,
          })),
        );
        const availableOption = options.find(
          (option) => option.value.trim() !== '' && !option.disabled,
        );

        if (!availableOption) {
          throw new Error('No enabled financial-year option is available to select.');
        }

        await yearSelect.selectOption(availableOption.value);
        const form = yearSelect.locator('xpath=ancestor::form');
        const submitButton = form.getByRole('button', { name: /continue/i });
        await expect(submitButton).toBeVisible();
        await submitButton.click();
      }

      await expect(
        page.getByText('All tasks assigned to you that are yet to be completed.'),
      ).toBeVisible({ timeout: 15_000 });
      return true;
    };

    let loginSucceeded = await attemptLogin();

    if (!loginSucceeded) {
      console.log(
        `Detected "${workspaceError}". Restarting the local Laravel server before retrying login.`,
      );
      await restartLaravelServer();
      await context.clearCookies();
      await page.goto('/login', { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });

      loginSucceeded = await attemptLogin();
      if (!loginSucceeded) {
        throw new Error(
          `Login still shows "${workspaceError}" after clearing Laravel's cache and restarting the server.`,
        );
      }
    }

    await fs.mkdir('.auth', { recursive: true });
    await context.storageState({ path: role.stateFile });
  });
}
