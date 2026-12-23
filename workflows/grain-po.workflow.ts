import { CreatePOPage, type GrainPOScenarioData } from '../pages/create-po.page';
import type { Page } from '@playwright/test';

export interface CreatedGrainPO {
  poNumber: string;
  products: string[];
}

export class GrainPOWorkflow {
  private readonly createPOPage: CreatePOPage;

  constructor(page: Page) {
    this.createPOPage = new CreatePOPage(page);
  }

  async createGrainPO(
    scenario: GrainPOScenarioData,
    options: { verifySavedProducts?: boolean } = {},
  ): Promise<CreatedGrainPO> {
    if (scenario.products.length === 0) {
      throw new Error('A Grain PO scenario must contain at least one product.');
    }

    await this.createPOPage.openCreatePO();
    await this.createPOPage.selectAgent(scenario.header.agent);
    await this.createPOPage.selectSupplier(scenario.header.supplier);
    await this.createPOPage.selectCategory(scenario.header.category);
    await this.createPOPage.selectPaymentStatus(scenario.header.paymentStatus);
    await this.createPOPage.selectPaymentTerm(scenario.header.paymentTerm);
    await this.createPOPage.fillFinalRemark(scenario.header.finalRemark);
    await this.createPOPage.expectDefaultDateTime();

    for (const [index, product] of scenario.products.entries()) {
      const rowIndex = index + 1;
      if (index > 0) {
        await this.createPOPage.addProductRow(rowIndex);
      }
      await this.createPOPage.fillProduct(product, rowIndex);
      await this.createPOPage.submitProduct(product, rowIndex, rowIndex);
    }

    await this.createPOPage.validateProductsReadyForPO(scenario.products);
    const poNumber = await this.createPOPage.confirmCreatePO(scenario.products);
    if (options.verifySavedProducts !== false) {
      try {
        await this.createPOPage.verifyPOCreated(poNumber, scenario.products);
      } catch (error) {
        const cause = error instanceof Error ? error.message : String(error);
        const message =
          `PO ${poNumber} was submitted, but verification failed. Check this PO before rerunning. ${cause}`;
        console.error(message);
        throw new Error(message);
      }
    }

    return {
      poNumber,
      products: scenario.products.map(
        (product) => `${product.product} / ${product.subProduct}`,
      ),
    };
  }
}
