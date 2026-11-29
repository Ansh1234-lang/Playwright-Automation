import { expect, type Locator, type Page } from '@playwright/test';

export type GrainGST = '0' | '5' | '18' | '28';

export interface GrainPOHeaderData {
  agent: string;
  supplier: string;
  category: string;
  paymentStatus: 'Prepaid' | 'Postpaid';
  paymentTerm: 'FOR' | 'LOAD';
  finalRemark: string;
}

export interface GrainLabSampleRange {
  foreignMatter: string;
  grainSize: string;
  lengthToWidthRatio: string;
  moisture: string;
}

export interface GrainProductData {
  product: string;
  subProduct: string;
  bags: number;
  quantity: number;
  gst: GrainGST;
  unitPrice: number;
  remark: string;
  unit: string;
  labSamplingRange: GrainLabSampleRange;
}

export interface GrainPOScenarioData {
  header: GrainPOHeaderData;
  products: readonly GrainProductData[];
}

export class CreatePOPage {
  constructor(private readonly page: Page) {}

  async openCreatePO(): Promise<void> {
    await this.page.goto('/po/create');
    await expect(this.page.locator('#po-create-form')).toBeVisible();
    await expect(this.page.locator('#submitted-items-table')).toBeVisible();
  }

  async selectAgent(agent: string): Promise<void> {
    await this.selectLiveOption(
      this.page.getByRole('combobox', { name: 'Agent *', exact: true }),
      agent,
    );
  }

  async selectSupplier(supplier: string): Promise<void> {
    await this.selectLiveOption(
      this.page.getByRole('combobox', { name: 'Supplier *', exact: true }),
      supplier,
    );
  }

  async selectCategory(category: string): Promise<void> {
    await this.selectLiveOption(
      this.page.getByRole('combobox', { name: 'Category *', exact: true }),
      category,
    );
  }

  async selectPaymentStatus(paymentStatus: GrainPOHeaderData['paymentStatus']): Promise<void> {
    await this.selectLiveOption(
      this.page.getByRole('combobox', { name: 'Payment Status *', exact: true }),
      paymentStatus,
    );
  }

  async selectPaymentTerm(paymentTerm: GrainPOHeaderData['paymentTerm']): Promise<void> {
    await this.selectLiveOption(
      this.page.getByRole('combobox', { name: 'Payment Term *', exact: true }),
      paymentTerm,
    );
  }

  async fillFinalRemark(finalRemark: string): Promise<void> {
    const remarks = this.page.getByRole('textbox', { name: 'Remarks *', exact: true });
    await remarks.fill(finalRemark);
    await expect(remarks).toHaveValue(finalRemark);
  }

  async expectDefaultDateTime(): Promise<void> {
    const dateTime = this.page.getByRole('textbox', { name: 'Date & Time *', exact: true });
    await expect(dateTime).toBeVisible();
    await expect(dateTime).not.toHaveValue('');
  }

  async addProductRow(rowIndex: number): Promise<void> {
    await this.page.getByRole('button', { name: 'Add Product', exact: true }).click();
    await expect(this.page.locator(`#item-row-${rowIndex}`)).toBeVisible();
  }

  async fillProduct(product: GrainProductData, rowIndex: number): Promise<void> {
    const row = this.page.locator(`#item-row-${rowIndex}`);
    await expect(row).toBeVisible();

    await this.selectLiveOption(
      row.locator(`#product-dropdown-${rowIndex}`),
      product.product,
    );
    await this.selectLiveOption(
      row.locator(`#sub-product-dropdown-${rowIndex}`),
      product.subProduct,
    );
    await this.fillField(
      row.locator(`input[name="category_fields[${rowIndex}][bags]"]`),
      String(product.bags),
    );
    await this.selectLiveOption(
      row.locator(`select[name="category_fields[${rowIndex}][gst]"]`),
      product.gst,
    );
    await this.fillField(
      row.locator(`input[name="category_fields[${rowIndex}][quantity]"]`),
      String(product.quantity),
    );
    await this.fillField(
      row.locator(`input[name="category_fields[${rowIndex}][unit_price]"]`),
      String(product.unitPrice),
    );
    await this.fillField(
      row.locator(`input[name="category_fields[${rowIndex}][remark]"]`),
      product.remark,
    );
    await this.selectLiveOption(
      row.locator(`#unit-dropdown-${rowIndex}`),
      product.unit,
    );
    await this.fillField(
      row.locator(`input[name="product_fields[${rowIndex}][foreign_matter]"]`),
      product.labSamplingRange.foreignMatter,
    );
    await this.fillField(
      row.locator(`input[name="product_fields[${rowIndex}][grain_size]"]`),
      product.labSamplingRange.grainSize,
    );
    await this.fillField(
      row.locator(`input[name="product_fields[${rowIndex}][length_to_width_ratio]"]`),
      product.labSamplingRange.lengthToWidthRatio,
    );
    await this.fillField(
      row.locator(`input[name="product_fields[${rowIndex}][moisture]"]`),
      product.labSamplingRange.moisture,
    );
  }

  async submitProduct(
    product: GrainProductData,
    rowIndex: number,
    expectedSubmittedCount: number,
  ): Promise<void> {
    const row = this.page.locator(`#item-row-${rowIndex}`);
    await row.getByRole('button', { name: 'Submit', exact: true }).click();

    const submittedRows = this.page.locator('#submitted-items-table tbody tr');
    await expect(submittedRows).toHaveCount(expectedSubmittedCount);
    const submittedRow = submittedRows.nth(expectedSubmittedCount - 1);
    await expect(submittedRow).toContainText(product.product);
    await expect(submittedRow).toContainText(product.subProduct);
  }

  async validateProductsReadyForPO(
    products: readonly GrainProductData[],
  ): Promise<void> {
    const submittedRows = this.page.locator('#submitted-items-table tbody tr');
    await expect(submittedRows).toHaveCount(products.length);

    for (const [index, product] of products.entries()) {
      const submittedRow = submittedRows.nth(index);
      await expect(submittedRow).toContainText(product.product);
      await expect(submittedRow).toContainText(product.subProduct);
    }

    const createButton = this.page.locator('#create-po-button');
    await expect(createButton).toBeVisible();
  }

  async confirmCreatePO(
    products: readonly GrainProductData[],
  ): Promise<string> {
    const createButton = this.page.locator('#create-po-button');
    await expect(createButton).toBeVisible();
    await createButton.click();

    const preview = this.page.locator('#poPreviewModal');
    await expect(preview).toBeVisible();
    await expect(preview).toContainText('Preview Purchase Order');
    for (const product of products) {
      await expect(preview).toContainText(product.product);
      await expect(preview).toContainText(product.subProduct);
    }

    const generatedPONumber = await this.getPONumber();
    const submitButton = this.page.locator('#previewSubmitBtn');
    await expect(submitButton).toBeVisible();
    await expect(submitButton).toBeEnabled();
    await this.acceptCookiesIfPresent();

    const navigation = this.page
      .waitForNavigation({ waitUntil: 'domcontentloaded' })
      .then(
        () => ({ ok: true as const }),
        (error) => ({ ok: false as const, error }),
      );
    const submission = await Promise.all([
      this.page.waitForResponse((candidate) => {
        const requestUrl = new URL(candidate.url());
        return (
          candidate.request().method() === 'POST' &&
          requestUrl.pathname === '/po/store'
        );
      }),
      submitButton.click(),
    ])
      .then(
        ([response]) => ({ ok: true as const, response }),
        (error) => ({ ok: false as const, error }),
      );

    if (!submission.ok) {
      const cause =
        submission.error instanceof Error
          ? submission.error.message
          : String(submission.error);
      throw new Error(
        `Could not confirm the PO creation response for ${generatedPONumber}. Check PO Details before retrying. ${cause}`,
      );
    }

    const postResponse = submission.response;
    if (postResponse.status() >= 400) {
      throw new Error(
        `PO creation returned HTTP ${postResponse.status()} for ${generatedPONumber}. Check PO Details before retrying.`,
      );
    }

    const createdPONumber = generatedPONumber;
    const navigationResult = await navigation;
    if (!navigationResult.ok) {
      const cause =
        navigationResult.error instanceof Error
          ? navigationResult.error.message
          : String(navigationResult.error);
      throw new Error(
        `PO ${createdPONumber} received a successful creation response, but the result page did not load. Check PO Details before retrying. ${cause}`,
      );
    }

    return createdPONumber;
  }

  async acceptCookiesIfPresent(): Promise<void> {
    const acceptAllButton = this.page.getByRole('button', {
      name: 'Accept all',
      exact: true,
    });
    if (await acceptAllButton.isVisible()) {
      await acceptAllButton.click();
      await expect(acceptAllButton).toBeHidden();
    }
  }

  async getPONumber(): Promise<string> {
    const formNumber = await this.page
      .locator('#po-create-form input[name="po_number"]')
      .inputValue();
    if (!formNumber.trim()) {
      throw new Error('The current PO form did not contain a generated PO number.');
    }

    const preview = this.page.locator('#poPreviewModal');
    if (await preview.isVisible()) {
      const previewText = await preview.innerText();
      const match = previewText.match(/PO Number:\s*([^\s]+)/);
      if (!match) {
        throw new Error('The PO preview did not display a generated PO number.');
      }
      if (formNumber !== match[1]) {
        throw new Error(
          'The PO preview number did not match the number generated for the current form.',
        );
      }
    }

    return formNumber;
  }

  async verifyPOCreated(
    poNumber: string,
    products: readonly GrainProductData[],
  ): Promise<void> {
    await this.page.goto('/po');
    await expect(
      this.page.getByRole('heading', { name: 'PO Details', exact: true }),
    ).toBeVisible();
    await this.page.locator('#search').fill(poNumber);
    await this.page.getByRole('button', { name: /Filter$/ }).click();

    const poLink = this.page
      .locator('table')
      .first()
      .getByRole('link', { name: poNumber, exact: true });
    await expect(poLink).toHaveCount(1);
    await expect(poLink).toBeVisible();
    await expect(poLink).toHaveAttribute('href', /\/po\/\d+$/);

    const poRow = poLink.locator('xpath=ancestor::tr');
    await poRow.getByRole('link', { name: /View Items$/ }).click();
    const itemsRow = poRow.locator('xpath=following-sibling::tr[1]');
    await expect(itemsRow).toBeVisible();
    for (const product of products) {
      await expect(itemsRow).toContainText(product.product);
      await expect(itemsRow).toContainText(product.subProduct);
    }
  }

  private async fillField(field: Locator, value: string): Promise<void> {
    await field.fill(value);
    await expect(field).toHaveValue(value);
  }

  private async selectLiveOption(locator: Locator, label: string): Promise<void> {
    await expect(locator).toBeVisible();
    const option = locator.getByRole('option', { name: label, exact: true });
    await expect(option).toHaveCount(1);
    await locator.selectOption({ label });
    await expect(locator.locator('option:checked')).toHaveText(label);
  }
}
