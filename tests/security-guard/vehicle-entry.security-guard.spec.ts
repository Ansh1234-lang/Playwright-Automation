import { test } from '@playwright/test';
import type { GrainPOScenarioData } from '../../pages/create-po.page';
import type { VehicleEntryDetails } from '../../pages/manage-vehicle-entry.page';
import { GrainPOWorkflow } from '../../workflows/grain-po.workflow';
import { SecurityGuardVehicleEntryWorkflow } from '../../workflows/security-guard-vehicle-entry.workflow';

const testRunId = Date.now().toString(36);

const vehicleDetails: VehicleEntryDetails = {
  vehicleNumber: `TEST-SEC-${testRunId}`,
  driverName: 'Playwright Test Driver',
  driverContact: '9000000001',
  collectedBags: 1,
  invoiceNumber: `TEST-INV-${testRunId}`,
  remarks: 'Synthetic Playwright vehicle-entry test data.',
};

const poScenario: GrainPOScenarioData = {
  header: {
    agent: 'Rice mill firm',
    supplier: 'Malik Interprises',
    category: 'RAW MATERIAL PADDY',
    paymentStatus: 'Prepaid',
    paymentTerm: 'LOAD',
    finalRemark: 'Synthetic single-grain positive automation scenario',
  },
  products: [
    {
      product: 'paddy',
      subProduct: 'paddy 30',
      bags: 1,
      quantity: 50,
      gst: '0',
      unitPrice: 25,
      remark: 'Synthetic single-grain test item',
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

test('Security Guard records vehicle details for a newly created PO', async ({
  browser,
  page,
}, testInfo) => {
  const baseURL = testInfo.project.use.baseURL;
  if (typeof baseURL !== 'string') {
    throw new Error('The Security Guard project must provide a baseURL.');
  }

  const purchaseContext = await browser.newContext({
    baseURL,
    storageState: '.auth/purchase-executive.json',
  });
  try {
    const purchasePage = await purchaseContext.newPage();
    const createdPO = await new GrainPOWorkflow(purchasePage).createGrainPO(
      poScenario,
      { verifySavedProducts: false },
    );
    await new SecurityGuardVehicleEntryWorkflow(page).recordVehicleEntry({
      poNumber: createdPO.poNumber,
      vehicleDetails,
    });
  } finally {
    await purchaseContext.close();
  }
});
