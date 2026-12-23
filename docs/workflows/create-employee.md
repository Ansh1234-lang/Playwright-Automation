# HR Manager — Create Employee form test plan

## Evidence status

Live inspection is blocked: navigation to `https://agroexpress.online/` returned `net::ERR_NETWORK_ACCESS_DENIED`. The screenshots provide visual hints only. No form submission, record creation, or authentication setup was performed. The current Playwright config has no HR Manager project and defaults to Purchase Executive state. Do not run this suite against the ERP until a dedicated authorized project/state selection and live DOM evidence are available.

## Navigation

**PENDING EVIDENCE.** Exact route and menu path are unknown. Do not infer either from other ERP routes.

## Screenshot-observed fields

### Personal Details

Name (255), Phone (16), Date of Birth (18+ hint), Gender, Email (255), Password, Passport Country (255), Passport (255).

### Location Details

Location Type, Country, State, State Code (10), District, City (255), Zip Code (20), Address (500).

### Documents

Aadhar Card is visibly marked required; Aadhar Card Back is visibly marked optional. Visible accepted formats are JPEG, JPG, PNG, PDF, GIF, SVG and JSON, with a 2 MB maximum. Video files are visibly excluded. HTML `accept`, size enforcement and empty/corrupt-file behavior are **PENDING EVIDENCE**. Use synthetic files only.

### Bank Account Details

Account Holder Name (255), Account Number (50), Bank Name (255), Bank Identifier Code (11), Branch Location (255), Tax Payer ID (50). Requiredness and validation behavior are **PENDING EVIDENCE**.

### Company Details and Hours/Rates

Employee ID, Branch, Department, Designation, Reporting Manager, Employment Type, Company Date of Joining (18+ hint), Hours Per Day, Days Per Week, Hours Per Month, Days Per Month, Annual Salary, Fixed Salary, Rate Per Day and Rate Per Hour. All eight numeric fields are visibly marked required. Other requiredness, numeric ranges, precision and date behavior are **PENDING EVIDENCE**.

An optional checkbox is screenshot-observed with text: “This Employee Must Not Be Paid Unless Hours Or Days Worked Are Advised”. Its behavior is **PENDING EVIDENCE**.

## Evidence not yet captured

- Exact URL, menu navigation, page headings and accessible names.
- Input/select types and `required`, `maxlength`, `min`, `max`, `step` and `accept` attributes.
- Actual dropdown options and dependent dropdown behavior.
- Exact field validation messages, whitespace handling and accepted formats.
- Date boundaries, joining-date age rule and future-date handling.
- Numeric bounds and decimal precision.
- Employee ID generation/display behavior and checkbox effect.
- Upload behavior for accepted/unsupported types, size boundary and empty/corrupt files.
- Optional bank/PAN/identifier validation rules.

## Test files and scenario IDs

- `tests/hr/create-employee.hr-manager.spec.ts`: EMP-PAGE-001–006; page identity, sections, Employee ID, required indicators, dropdowns and checkbox.
- `tests/hr/employee-personal-validation.hr-manager.spec.ts`: EMP-PER-001, EMP-PH-001, EMP-DOB-001, EMP-GEN-001, EMP-EMAIL-001, EMP-PASS-001, EMP-PASSPORT-001, EMP-LOC-001–005, EMP-DOC-001–003.
- `tests/hr/employee-company-validation.hr-manager.spec.ts`: EMP-COMP-001–006, EMP-NUM-001–008, EMP-CHECK-001.
- `tests/hr/employee-bank-validation.hr-manager.spec.ts`: EMP-BANK-001–006.

All cases are currently skipped and contain no ERP navigation or mutation. They are planning placeholders pending live evidence; no test currently asserts that screenshot hints are enforced by the application.

## Safe next inspection

Restore network access and inspect the existing HR Manager session without regenerating it. Open the verified form, capture the DOM/accessibility snapshot and attributes, inspect actual dropdowns, and exercise only non-submitting invalid field inputs and synthetic upload candidates. Never click Create as part of validation inspection.
