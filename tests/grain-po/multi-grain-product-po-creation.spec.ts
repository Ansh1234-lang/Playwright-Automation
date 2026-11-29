import { test } from '@playwright/test';
import type { GrainPOScenarioData } from '../../pages/create-po.page';
import { GrainPOWorkflow } from '../../workflows/grain-po.workflow';

const scenario: GrainPOScenarioData = {
  // Live ERP dropdown values; finalRemark is a transaction value.
  header: {
    agent: 'Rice mill firm',
    supplier: 'Malik Interprises',
    category: 'RAW MATERIAL PADDY',
    paymentStatus: 'Prepaid',
    paymentTerm: 'LOAD',
    finalRemark: 'Synthetic multi-grain positive automation scenario',
  },
  // Live master data: Product, Sub Product, and Unit. GST is a transaction value selected from live options.
  // Transaction inputs, unchanged: Bags, Quantity, Unit Price, Remark, Foreign Matter, Grain Size,
  // Length-to-Width Ratio, and Moisture.
  products: [
    {
      product: 'paddy',
      subProduct: 'paddy 30',
      bags: 1,
      quantity: 50,
      gst: '0',
      unitPrice: 25,
      remark: 'Synthetic first grain test item',
      unit: 'Kilogram',
      labSamplingRange: {
        foreignMatter: '1',
        grainSize: '6',
        lengthToWidthRatio: '3',
        moisture: '12',
      },
    },
    {
      product: 'paddy',
      subProduct: 'paddy 1121',
      bags: 1,
      quantity: 55,
      gst: '0',
      unitPrice: 26,
      remark: 'Synthetic second grain test item',
      unit: 'Kilogram',
      labSamplingRange: {
        foreignMatter: '1',
        grainSize: '6',
        lengthToWidthRatio: '3',
        moisture: '12',
      },
    },
  ],
};

test('creates a Grain PO with two submitted products and verifies both', async ({ page }) => {
  const result = await new GrainPOWorkflow(page).createGrainPO(scenario);
  console.log(
    `PASS: Grain PO ${result.poNumber} created with products: ${result.products.join(', ')}`,
  );
});