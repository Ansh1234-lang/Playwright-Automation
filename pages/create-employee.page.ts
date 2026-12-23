import { expect, type Locator, type Page } from "@playwright/test";
import { acceptCookiesIfPresent } from "../utils/cookie-consent.helper";

export interface EmployeeDropdownValues {
  branch: string;
  department: string;
  designation: string;
  reportingManager: string;
}

export interface EmployeePersonalDetails {
  name: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  password: string;
  passportCountry: string;
  passport: string;
  locationType: string;
  country: string;
  state: string;
  stateCode: string;
  district: string;
  city: string;
  zipCode: string;
  address: string;
  aadharCard: string;
  aadharCardBack?: string;
}

export interface EmployeeCompanyDetails {
  employmentType: string;
  dateOfJoining: string;
  hoursPerDay: string;
  daysPerWeek: string;
  hoursPerMonth: string;
  daysPerMonth: string;
  annualSalary: string;
  fixedSalary: string;
  ratePerDay: string;
  ratePerHour: string;
}

export interface EmployeeBankDetails {
  accountHolderName: string;
  accountNumber: string;
  bankName: string;
  bankIdentifierCode: string;
  branchLocation: string;
  taxPayerId: string;
}

export interface EmployeeScenario {
  personal: EmployeePersonalDetails;
  company: EmployeeCompanyDetails;
  bank: EmployeeBankDetails;
  dropdowns: EmployeeDropdownValues;
}

export interface CreateEmployeeResult {
  successMessage: string;
  employeeId: string;
}

export class CreateEmployeePage {
  private readonly successPattern =
    /employee[^\n]*(created|registered|added|saved)|(created|registered|added|saved)[^\n]*employee|successfully[^\n]*(created|registered|added|saved)/i;
  private generatedEmployeeId: string | undefined;

  constructor(private readonly page: Page) {
    page.on("request", (request) => {
      if (
        process.env.HR_BRANCH_DIAGNOSTIC_ONLY === "1" &&
        ["fetch", "xhr"].includes(request.resourceType())
      ) {
        console.log(
          `[HR data request] ${request.method()} ${request.resourceType()} ${request.url()}`,
        );
      }
      if (/branch/i.test(request.url())) {
        console.log(`[branch request] ${request.method()} ${request.url()}`);
      }
    });
    page.on("response", (response) => {
      if (
        process.env.HR_BRANCH_DIAGNOSTIC_ONLY === "1" &&
        ["fetch", "xhr"].includes(response.request().resourceType())
      ) {
        console.log(
          `[HR data response] ${response.status()} ${response.request().resourceType()} ${response.url()} (${response.headers()["content-type"] ?? "unknown content type"})`,
        );
      }
      if (!/branch/i.test(response.url())) {
        return;
      }

      console.log(`[branch response] ${response.status()} ${response.url()}`);
      void response.text().then(
        (body) => console.log(`[branch response body] ${body}`),
        (error: unknown) =>
          console.error(
            `[branch response body unavailable] ${response.url()}`,
            error,
          ),
      );
    });
  }

  async openCreateEmployee(): Promise<void> {
    await this.page.goto("/employee/create");
    await expect(this.page).toHaveURL(/\/employee\/create/);
    await acceptCookiesIfPresent(this.page);
  }

  async fillPersonalDetails(details: EmployeePersonalDetails): Promise<void> {
    await this.fillOrSelect(
      this.labeled(/^(Employee\s+)?Name\s*\*?$/i),
      details.name,
    );
    await this.fillOrSelect(
      this.labeled(/^Phone(?:\s+Number)?\s*\*?$/i),
      details.phone,
    );
    await this.fillOrSelect(
      this.labeled(/^Date of Birth\s*\*?$/i),
      details.dateOfBirth,
    );
    await this.page.getByRole("radio", { name: details.gender }).check();
    await this.fillOrSelect(
      this.labeled(/^Email(?:\s+Address)?\s*\*?$/i),
      details.email,
    );
    await this.fillOrSelect(
      this.labeled(/^Password\s*\*?$/i),
      details.password,
    );
    await this.fillOrSelect(
      this.labeled(/^Passport Country\s*\*?$/i),
      details.passportCountry,
    );
    await this.fillOrSelect(
      this.labeled(/^Passport\s*\*?$/i),
      details.passport,
    );
    await this.fillOrSelect(
      this.labeled(/^Location Type\s*\*?$/i),
      details.locationType,
    );
    await this.fillOrSelect(this.labeled(/^Country\s*\*?$/i), details.country);
    await this.fillOrSelect(this.labeled(/^State\s*\*?$/i), details.state);
    await this.fillOrSelect(
      this.labeled(/^State Code\s*\*?$/i),
      details.stateCode,
    );
    await this.fillOrSelect(
      this.labeled(/^District\s*\*?$/i),
      details.district,
    );
    await this.fillOrSelect(
      this.labeled(/^City(?:\s*\/\s*Town\s*\/\s*Village)?\s*\*?$/i),
      details.city,
    );
    await this.fillOrSelect(this.labeled(/^Zip Code\s*\*?$/i), details.zipCode);
    await this.fillOrSelect(this.labeled(/^Address\s*\*?$/i), details.address);
    const uploadInputs = this.page.locator('input[type="file"]');
    await expect(uploadInputs).toHaveCount(2);

    if (details.aadharCard) {
      await this.setFile(uploadInputs.nth(0), details.aadharCard);
    }
    if (details.aadharCardBack) {
      await this.setFile(uploadInputs.nth(1), details.aadharCardBack);
    }
  }

  async clickNext(): Promise<void> {
    const next = this.page.getByRole("button", { name: /^Next\b/i });
    await expect(next).toBeVisible();
    await expect(next).toBeEnabled();
    await next.click();
  }

  async fillCompanyDetails(
    details: EmployeeCompanyDetails,
    dropdowns: EmployeeDropdownValues,
  ): Promise<void> {
    this.assertDropdownsConfigured(dropdowns);

    const branch = this.labeled(/^Branch\s*\*?$/i);
    console.log(`Branch dropdown enabled: ${await branch.isEnabled()}`);
    await branch.click();
    const branchOptions = await branch.locator("option").evaluateAll((options) =>
      options.map((option) => {
        const htmlOption = option as HTMLOptionElement;
        return {
          text: htmlOption.textContent?.trim() ?? "",
          value: htmlOption.value,
        };
      }),
    );
    console.log(`Branch dropdown options: ${JSON.stringify(branchOptions)}`);
    await expect(
      branch.locator("option").filter({ hasText: dropdowns.branch }),
      `Branch "${dropdowns.branch}" did not load in the Branch dropdown.`,
    ).toHaveCount(1);
    await this.fillOrSelect(branch, dropdowns.branch);
    await this.fillOrSelect(
      this.labeled(/^Department\s*\*?$/i),
      dropdowns.department,
    );
    await this.fillOrSelect(
      this.labeled(/^Designation\s*\*?$/i),
      dropdowns.designation,
    );
    await this.fillOrSelect(
      this.labeled(/^Reporting Manager\s*\*?$/i),
      dropdowns.reportingManager,
    );
    await this.fillOrSelect(
      this.labeled(/^Employment Type\s*\*?$/i),
      details.employmentType,
    );
    await this.fillOrSelect(
      this.labeled(/^Company Date of Joining\s*\*?$/i),
      details.dateOfJoining,
    );
    await this.fillOrSelect(
      this.labeled(/^Hours Per Day\s*\*?$/i),
      details.hoursPerDay,
    );
    await this.fillOrSelect(
      this.labeled(/^Days Per Week\s*\*?$/i),
      details.daysPerWeek,
    );
    await this.fillOrSelect(
      this.labeled(/^Hours Per Month\s*\*?$/i),
      details.hoursPerMonth,
    );
    await this.fillOrSelect(
      this.labeled(/^Days Per Month\s*\*?$/i),
      details.daysPerMonth,
    );
    await this.fillOrSelect(
      this.labeled(/^Annual Salary\s*\*?$/i),
      details.annualSalary,
    );
    await this.fillOrSelect(
      this.labeled(/^Fixed Salary\s*\*?$/i),
      details.fixedSalary,
    );
    await this.fillOrSelect(
      this.labeled(/^Rate Per Day\s*\*?$/i),
      details.ratePerDay,
    );
    await this.fillOrSelect(
      this.labeled(/^Rate Per Hour\s*\*?$/i),
      details.ratePerHour,
    );

    this.generatedEmployeeId = await this.readEmployeeId();
  }

  async fillBankDetails(details: EmployeeBankDetails): Promise<void> {
    await this.fillVisibleField(
      /^Account Holder Name\s*\*?$/i,
      details.accountHolderName,
    );
    await this.fillVisibleField(
      /^Account Number\s*\*?$/i,
      details.accountNumber,
    );
    await this.fillVisibleField(/^Bank Name\s*\*?$/i, details.bankName);
    await this.fillVisibleField(
      /^Bank Identifier Code\s*\*?$/i,
      details.bankIdentifierCode,
    );
    await this.fillVisibleField(
      /^Branch Location\s*\*?$/i,
      details.branchLocation,
    );
    await this.fillVisibleField(/^Tax Payer ID\s*\*?$/i, details.taxPayerId);
  }

  async reviewForm(details: EmployeePersonalDetails): Promise<void> {
    const review = this.page.getByRole("button", { name: /Review/i }).first();
    await expect(review).toBeVisible();
    await expect(review).toBeEnabled();
    await review.click();

    for (const value of [details.name, details.email, details.phone]) {
      const textCandidate = this.page.getByText(value, { exact: true }).first();
      if (await textCandidate.isVisible().catch(() => false)) {
        continue;
      }

      const matchingControlCount = await this.page
        .locator("input, textarea, select")
        .evaluateAll(
          (elements, expected) =>
            elements.filter((element) => {
              const control = element as
                | HTMLInputElement
                | HTMLTextAreaElement
                | HTMLSelectElement;
              return (
                control.value === expected &&
                control.getClientRects().length > 0
              );
            }).length,
          value,
        );
      expect(
        matchingControlCount,
        `Review did not display ${value}`,
      ).toBeGreaterThan(0);
    }
  }

  async submitOnce(
    dropdowns: EmployeeDropdownValues,
  ): Promise<CreateEmployeeResult> {
    this.assertDropdownsConfigured(dropdowns);

    const submit = this.page
      .getByRole("button", { name: /^(Create|Submit)(?:\s+Employee)?$/i })
      .first();
    await expect(submit).toBeVisible();
    await expect(submit).toBeEnabled();
    await submit.click();

    const body = this.page.locator("body");
    await expect(body).toContainText(this.successPattern);
    const bodyText = await body.innerText();
    const successMessage = this.extractSuccessMessage(bodyText);
    const submittedEmployeeId =
      this.extractEmployeeId(bodyText) ?? (await this.readEmployeeId());

    if (!submittedEmployeeId) {
      throw new Error(
        "Employee creation succeeded but no generated Employee ID was displayed.",
      );
    }
    if (
      this.generatedEmployeeId &&
      this.generatedEmployeeId !== submittedEmployeeId
    ) {
      throw new Error(
        `Generated Employee ID changed from ${this.generatedEmployeeId} to ${submittedEmployeeId}.`,
      );
    }

    return { successMessage, employeeId: submittedEmployeeId };
  }

  private labeled(name: RegExp): Locator {
    return this.page.getByLabel(name).first();
  }

  private async fillVisibleField(name: RegExp, value: string): Promise<void> {
    const field = this.labeled(name);
    if ((await field.count()) === 0 || !(await field.isVisible())) {
      return;
    }
    await this.fillOrSelect(field, value);
  }

  private async fillOrSelect(field: Locator, value: string): Promise<void> {
    await expect(field).toHaveCount(1);
    await expect(field).toBeVisible();
    const tagName = (
      await field.evaluate((element) => element.tagName)
    ).toLowerCase();

    if (tagName === "select") {
      console.log(
        "Select options:",
        await field.locator("option").allTextContents(),
      );
      await field.selectOption({ label: value });
      await expect(field.locator("option:checked")).toHaveText(value);
      return;
    }

    await field.fill(value);
    await expect(field).toHaveValue(value);
  }

  private async setFile(field: Locator, filePath: string): Promise<void> {
    await expect(field).toHaveCount(1);
    await field.setInputFiles(filePath);
  }

  private async readEmployeeId(): Promise<string | undefined> {
    const field = this.labeled(/^Employee ID\s*\*?$/i);
    if ((await field.count()) === 0 || !(await field.isVisible())) {
      return undefined;
    }
    const value = await field.inputValue().catch(() => "");
    return value.trim() || undefined;
  }

  private extractSuccessMessage(bodyText: string): string {
    const matchingLine = bodyText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => this.successPattern.test(line));
    return matchingLine ?? bodyText.match(this.successPattern)?.[0] ?? "";
  }

  private extractEmployeeId(bodyText: string): string | undefined {
    const labelled = bodyText.match(
      /Employee\s*ID\s*[:#=-]?\s*([A-Za-z0-9][A-Za-z0-9_-]{2,})/i,
    );
    if (labelled) {
      return labelled[1];
    }
    return bodyText.match(/\b(?:EMP|EMPLOYEE)[-_]?\d+\b/i)?.[0];
  }

  private assertDropdownsConfigured(dropdowns: EmployeeDropdownValues): void {
    const missing = (
      Object.entries(dropdowns) as Array<[keyof EmployeeDropdownValues, string]>
    )
      .filter(([, value]) => !value.trim())
      .map(([key]) => key);
    if (missing.length > 0) {
      throw new Error(
        `Configure ${missing.join(", ")} in employeeDropdowns before running Create Employee.`,
      );
    }
  }
}
