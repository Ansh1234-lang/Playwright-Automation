import { expect, type Locator, type Page } from '@playwright/test';
import { acceptCookiesIfPresent } from '../utils/cookie-consent.helper';

export interface VehicleEntryDetails {
  vehicleNumber: string;
  driverName: string;
  driverContact: string;
  collectedBags: number;
  invoiceNumber: string;
  remarks: string;
}

export class ManageVehicleEntryPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/po/vehicle');
    await acceptCookiesIfPresent(this.page);
    await expect(
      this.page.getByRole('heading', {
        name: 'Manage Vehicle Entry',
        exact: true,
      }),
    ).toBeVisible();
  }

  async searchForPO(poNumber: string): Promise<void> {
    await this.page
      .getByPlaceholder('Search PO Number', { exact: true })
      .fill(poNumber);
    await this.page.getByRole('button', { name: /Search/ }).click();
    await expect(this.yellowPOEntryLink(poNumber)).toBeVisible();
    await expect(this.yellowPOEntryLink(poNumber)).toHaveCSS(
      'background-color',
      'rgb(255, 255, 0)',
    );
  }

  async openPOEntry(poNumber: string): Promise<void> {
    await this.yellowPOEntryLink(poNumber).click();
    await expect(
      this.page.getByRole('heading', {
        name: 'Create Vehicle Details',
        exact: true,
      }),
    ).toBeVisible();
    await expect(this.page.getByLabel('PO Number', { exact: true })).toHaveValue(
      poNumber,
    );
    await expect(
      this.page.getByLabel('Vehicle No.', { exact: true }),
    ).toBeVisible();
    await expect(
      this.page.getByLabel('Driver Name', { exact: true }),
    ).toBeVisible();
    await expect(
      this.page.getByLabel('Driver Contact', { exact: true }),
    ).toBeVisible();
    await expect(
      this.page.locator('select[name$="[collection_basis]"]'),
    ).toBeVisible();
    await expect(
      this.page.getByPlaceholder('Enter Collected Bags', { exact: true }),
    ).toBeVisible();
    await expect(
      this.page.getByPlaceholder('Enter Invoice Number', { exact: true }),
    ).toBeVisible();
    await expect(
      this.page.getByPlaceholder('Enter Remarks', { exact: true }),
    ).toBeVisible();
  }

  async fillVehicleDetails(details: VehicleEntryDetails): Promise<void> {
    await this.fillAndVerify(
      this.page.getByLabel('Vehicle No.', { exact: true }),
      details.vehicleNumber,
    );
    await this.fillAndVerify(
      this.page.getByLabel('Driver Name', { exact: true }),
      details.driverName,
    );
    await this.fillAndVerify(
      this.page.getByLabel('Driver Contact', { exact: true }),
      details.driverContact,
    );

    const collectBy = this.page.locator(
      'select[name$="[collection_basis]"]',
    );
    await expect(collectBy).toBeVisible();
    if ((await collectBy.inputValue()) !== 'bags') {
      await collectBy.selectOption('bags');
    }
    await expect(collectBy).toHaveValue('bags');

    await this.fillAndVerify(
      this.page.getByPlaceholder('Enter Collected Bags', { exact: true }),
      String(details.collectedBags),
    );
    await this.fillAndVerify(
      this.page.getByPlaceholder('Enter Invoice Number', { exact: true }),
      details.invoiceNumber,
    );
    await this.fillAndVerify(
      this.page.getByPlaceholder('Enter Remarks', { exact: true }),
      details.remarks,
    );
  }

  async submitVehicleDetails(
    poNumber: string,
    details: VehicleEntryDetails,
  ): Promise<void> {
    const submission = this.page.waitForResponse((response) => {
      const url = new URL(response.url());
      return (
        response.request().method() === 'POST' &&
        url.pathname === '/po/saveVehicleDetails'
      );
    });
    const successNavigation = this.page.waitForURL(
      (url) => url.pathname === '/po/showVehicleDetails',
    );

    await this.page.getByRole('button', { name: 'Submit', exact: true }).click();

    const response = await submission;
    expect(response.status()).toBeGreaterThanOrEqual(200);
    expect(response.status()).toBeLessThan(400);
    const successDialog = this.page.getByRole('dialog');
    await expect(successDialog).toContainText('Entry updated successfully.');
    await successDialog.getByRole('button', { name: 'OK', exact: true }).click();
    await successNavigation;
    await expect(
      this.page.getByRole('heading', {
        name: 'Vehicle Items Details',
        exact: true,
      }),
    ).toBeVisible();

    const savedEntry = this.page
      .getByRole('row')
      .filter({ hasText: details.vehicleNumber });
    await expect(savedEntry).toHaveCount(1);
    await expect(savedEntry).toContainText(poNumber);
    await expect(savedEntry).toContainText(details.driverName);
    await expect(savedEntry).toContainText(details.driverContact);
  }

  private yellowPOEntryLink(poNumber: string): Locator {
    return this.page.getByRole('link', { name: poNumber, exact: true });
  }

  private async fillAndVerify(field: Locator, value: string): Promise<void> {
    await field.fill(value);
    await expect(field).toHaveValue(value);
  }
}
