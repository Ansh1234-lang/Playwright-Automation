import type { Page } from '@playwright/test';
import {
  ManageVehicleEntryPage,
  type VehicleEntryDetails,
} from '../pages/manage-vehicle-entry.page';

export interface SecurityGuardVehicleEntryScenario {
  poNumber: string;
  vehicleDetails: VehicleEntryDetails;
}

export class SecurityGuardVehicleEntryWorkflow {
  private readonly vehicleEntryPage: ManageVehicleEntryPage;

  constructor(page: Page) {
    this.vehicleEntryPage = new ManageVehicleEntryPage(page);
  }

  async verifyPOEntry(poNumber: string): Promise<void> {
    await this.openPOEntry(poNumber);
  }

  async recordVehicleEntry(
    scenario: SecurityGuardVehicleEntryScenario,
  ): Promise<void> {
    await this.openPOEntry(scenario.poNumber);
    await this.vehicleEntryPage.fillVehicleDetails(scenario.vehicleDetails);
    await this.vehicleEntryPage.submitVehicleDetails(
      scenario.poNumber,
      scenario.vehicleDetails,
    );
  }

  private async openPOEntry(poNumber: string): Promise<void> {
    await this.vehicleEntryPage.open();
    await this.vehicleEntryPage.searchForPO(poNumber);
    await this.vehicleEntryPage.openPOEntry(poNumber);
  }
}
