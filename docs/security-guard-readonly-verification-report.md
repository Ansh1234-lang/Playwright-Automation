# Security Guard Read-Only Verification Report

## 1. Test Objective

Verify the Security Guard portion of the Purchase Order (PO) → vehicle-entry workflow in the ERP application without creating, submitting, approving, assigning, exiting, or otherwise modifying any ERP record. The review uses the uploaded **ERP Navigation Guide** as the primary source of truth and separates what was actually observed in the live application from what can only be proven by a mutation test.

Scope covered:

- Navigation to `Inward → Manage Vehicle → Manage Vehicle Entry`
- Read-only PO search using the existing PO `PO-20261201-001`
- Read-only opening and inspection of the vehicle-entry form
- Field, required-state, disabled-state, and item-row inspection
- Read-only inspection of `Inward → Manage Vehicle → Vehicle Items Details`
- Status/action and workflow-visibility checks for existing records
- UI, navigation, validation, and automation-risk findings

No PO, vehicle entry, invoice, approval, assignment, or exit was created or changed.

---

## 2. Source Workflow

### 2.1 Security Guard-related PO steps quoted from the ERP Navigation Guide

The guide's Purchase Order → Operations section states:

> **2. Search PO number (Inward \> Manage Vehicle \> Manage Vehicle Entry)**
>
> Loaded truck , carrying the purchased material, arrives at the mill gate. Security Guard searches the Purchase order number.
>
> **3. Add Vehicle Details (Inward \> Manage Vehicle \>Manage Vehicle Entry)**
>
> Afterwards, Security Guard does entry of no. of bags of particular varieties of paddy present in truck or trucks.
>
> **4. Assign sample to Lab Supervisor ( Inward \> Manage Vehicle \> Vehicle Items Details)**
>
> Once the Security Guard does the entry on software , vehicle details starts reflecting to Security Supervisor. Samples of the different / single variety are assigned to the Lab Supervisor by Security Supervisor for further testing and analysis.
>
> **9. Approve Truck Entry (Inward \> Manage Vehicle \> Vehicle Items Details)**
>
> Based on the approved laboratory results, the truck entry is approved, and the vehicle is permitted to proceed inside the mill premises by Security Supervisor. The Security Guard looks at the status updated by Security Supervisor and opens the gate.
>
> If the truck entry is rejected , the details of truck doesn't get reflected in "Add measured weight".
>
> **15. Click on green Exit button ( Inward\> Manage Vehicle\>Vehicle Items Details)**
>
> Exit button turns from grey colour to green colour indicating that the truck can be exited as invoice has been generated. Now, the Guard Supervisor clicks on the green coloured Exit button and lets the truck go out of the gate.

### 2.2 Other Security Guard-related steps documented in the guide

| Flow | Guide step (verbatim title) | Menu path (verbatim) | Role named in guide |
|---|---|---|---|
| Purchase Order (PO) | 2. Search PO number | Inward > Manage Vehicle > Manage Vehicle Entry | Security Guard |
| Purchase Order (PO) | 3. Add Vehicle Details | Inward > Manage Vehicle > Manage Vehicle Entry | Security Guard |
| Purchase Order (PO) | 4. Assign sample to Lab Supervisor | Inward > Manage Vehicle > Vehicle Items Details | Security Supervisor; Security Guard entry becomes visible |
| Purchase Order (PO) | 9. Approve Truck Entry | Inward > Manage Vehicle > Vehicle Items Details | Security Supervisor; Security Guard observes status |
| Purchase Order (PO) | 15. Click on green Exit button | Inward > Manage Vehicle > Vehicle Items Details | Guard Supervisor / Security Supervisor |
| Return Order (RO) > SRO | 2. Search Sales Invoice number | Return Order > Manage RO Vehicle > Manage RO Vehicle Entry | Security Guard |
| Return Order (RO) > SRO | 3. Add Vehicle Details | Return Order > Manage RO Vehicle > Manage RO Vehicle Entry | Security Guard |
| Return Order (RO) > SRO | 4. Assign sample to Lab Supervisor | Return Order > Manage RO Vehicle > RO Vehicle Items Details | Security Supervisor; Guard entry becomes visible |
| Return Order (RO) > SRO | 9. Approve Truck Entry | Return Order > Manage RO Vehicle > RO Vehicle Items Details | Security Supervisor |
| Return Order (RO) > SRO | 15. Click on green Exit button | Inward > Manage Vehicle > Vehicle Items Details | Security Supervisor |
| Return Order (RO) > PRO | 4. Approve Truck Entry IN | Return Order > Manage TO for RO > Return PO TO Vehicle details | Security Supervisor |
| Return Order (RO) > PRO | 11. Select 'Transferred' | Return Order > Manage TO for RO > Return PO TO Vehicle details | Security Supervisor |
| Sales Order (SO) | 4. Approve Truck Entry IN | Outward > Manage Vehicle > Vehicle details | Security Supervisor; Security Guard observes status |
| Sales Order (SO) | 11. Select 'Transferred' | Outward > Manage Vehicle > Vehicle details | Security Supervisor |
| W-W Transfer (grain) | 3. Click on Action button IN, Truck entry approved | Outward > Manage vehicle > ITO Vehicle Details | Security Supervisor |
| W-W Transfer (grain) | 13. Update Transfer status | Outward > Manage vehicle > ITO Vehicle Details | Security Supervisor |
| Non-Grain PO | 2. Search PO number | Inward > Manage Vehicle > Manage Vehicle Entry | Security Guard |
| Non-Grain PO | 3. Add Vehicle Details | Inward > Manage Vehicle > Manage Vehicle Entry | Security Guard |
| Non-Grain PO | 4. Approve Truck Entry | Inward > Manage Vehicle > Vehicle Items Details | Security Supervisor |
| Non-Grain PRO | 4. Approve Truck Entry IN | Outward > Manage Vehicle > Vehicle details | Security Supervisor |
| Non-Grain PRO | 10. Select 'Transferred' | Outward > Manage Vehicle > Vehicle details | Security Supervisor |
| Non-Grain SO | 4. Approve Truck Entry IN | Outward > Manage Vehicle > Vehicle details | Security Supervisor |
| Non-Grain SO | 10. Select 'Transferred' | Outward > Manage Vehicle > Vehicle details | Security Supervisor |
| Non-Grain SRO | 2. Search Sales Invoice number | Return Order > Manage SRO Vehicle > Manage SRO Vehicle Entry | Security Guard |
| Non-Grain SRO | 3. Add Vehicle Details | Return Order > Manage SRO Vehicle > Manage SRO Vehicle Entry | Security Guard |
| Non-Grain SRO | 4. Approve Truck Entry | Return Order > Manage SRO Vehicle > SRO Vehicle Item details | Security Supervisor |
| Non-Grain W-W Transfer | 3. Click on Action button IN, Truck entry approved | Outward > Manage vehicle > ITO Vehicle Details | Security Guard (text differs from grain W-W version) |
| Non-Grain W-W Transfer | 13. Update Transfer status | Outward > Manage vehicle > ITO Vehicle Details | Security Supervisor |

**Guide inconsistency noted:** The grain W-W Transfer section names the Security Supervisor for the IN action, while the non-grain W-W Transfer section names the Security Guard for the same action. The RO/SRO exit step also points to the inward `Vehicle Items Details` path rather than an RO-specific path. These are source-document ambiguities, not confirmed ERP defects.

**Verification scope:** This exercise verifies the PO → Security Guard flow (guide PO steps 2, 3, 4, 9, and 15) and the adjacent status/exit visibility in `Vehicle Items Details`. The other flows are listed for completeness but were not exercised.

---

## 3. Environment

| Item | Value |
|---|---|
| Base URL used | `https://agroexpress.online` |
| Browser / project | Playwright Chromium, headless, 1440 × 900. Equivalent to the repository's `security-guard` project (Desktop Chrome + ERP security-guard session). |
| Existing PO used | `PO-20261201-001` |
| PO observed data | Created `2026-12-01 10:27:00`; supplier `Malik Interprises`; item `ITM-20261201-0001`; product `paddy`; sub-product `paddy 30`; 1 bag; 50 kg; unit price 25; remark `Synthetic single-grain test item` |
| Date/time of verification | 2026-12-02, approximately 15:48–16:00 IST (UTC+05:30) |
| Cross-role read-only checks | Security Supervisor role (display name `rohan`) and Accountant role (display name `Mira`) were used only to inspect existing statuses/invoices. No actions were clicked. |
| Authentication note | The saved `.auth/security-guard.json` session was expired and redirected to `/login`. A fresh login was performed only to establish an authenticated read-only session. Temporary session files were stored outside the repository. No credentials or secrets are included in this report. |
| Repository configuration note | `playwright.config.ts` uses `https://agroexpress.online`, while `.env` contains a different `BASE_URL` host. The active Playwright config host and the saved session origins matched `agroexpress.online`, so verification used that host. |

Evidence is stored under `docs/evidence/security-guard-readonly/`:

| Evidence | Purpose |
|---|---|
| `01-manage-vehicle-entry.png`, `explore1.json` | Manage Vehicle Entry page load, search field and button |
| `02-po-search-result.png`, `search.json` | Existing PO search result and yellow PO link |
| `03-vehicle-entry-form.png`, `open-form.json` | Create Vehicle Details form fields, validation attributes, button states |
| `04-vehicle-items-details.png`, `items-details.json` | Vehicle Items Details page and existing records |
| `06-vehicle-items-view-modal.png`, `rows-details.json` | Read-only View modal, row actions, button attributes |
| `07-items-filter-target-po.png`, `08-items-filter-existing-po.png`, `filter-evidence.json` | Filter results proving target PO absence and existing PO presence |
| `09-items-supervisor-view.png`, `10-items-supervisor-view-modal.png`, `supervisor.json` | Security Supervisor view, statuses, green Exit control |
| `11-accountant-invoice-report.png`, `12-accountant-invoice-filter.png`, `accountant.json`, `accountant-filter.json` | Purchase invoice cross-check for Exit-stage correlation |

---

## 4. Step-by-Step Results

| ID | Security Guard Step | Expected Behavior | Actual Observation | Status | Evidence |
|---|---|---|---|---|---|
| SG-01 | Navigate to `Inward → Manage Vehicle → Manage Vehicle Entry` (guide PO step 2) | The documented menu path is reachable | Sidebar contains `Manage Vehicles`, `Manage Vehicle Entry`, and `Vehicle Items Details`; `Manage Vehicle Entry` opens `/po/vehicle`; page returns HTTP 200 | PASS | `01-manage-vehicle-entry.png`, `explore1.json` |
| SG-02 | Manage Vehicle Entry page loads correctly | Heading, PO search area, and PO Details area render without errors | Heading `Manage Vehicle Entry` visible; search area visible with prompt `Please enter a PO number to search.`; no console errors | PASS | `01-manage-vehicle-entry.png`, `explore1.json` |
| SG-03 | PO search field exists | A PO search input is present | Input with placeholder `Search PO Number`, name `search`, visible and enabled | PASS | `explore1.json` |
| SG-04 | Search button exists | A search action is present | Button labelled `🔍 Search`, visible and enabled | PASS | `explore1.json` |
| SG-05 | Search an existing PO only | `PO-20261201-001` is found without creating a PO | Result table shows `PO-20261201-001`, created `2026-12-01 10:27:00`, action `View Items`; PO number link is yellow; URL becomes `/po/vehicle?search=PO-20261201-001`; no business POST occurred | PASS | `02-po-search-result.png`, `search.json` |
| SG-06 | Open the existing PO and verify the PO number | Correct PO number displayed on the next page | Opens `/po/vehicleDetails/PO-20261201-001`; heading `Create Vehicle Details`; `PO Number` field displays `PO-20261201-001` and is disabled | PASS | `03-vehicle-entry-form.png`, `open-form.json` |
| SG-07 | Vehicle-entry page/form opens | The vehicle-detail form opens for the selected PO | The `Create Vehicle Details` form opens with sections for Samples Collected, PO/Supplier, vehicle details, image, items, collection basis, invoice number, remaining quantities, and remarks | PASS | `03-vehicle-entry-form.png` |
| SG-08 | Expected vehicle-detail fields are present | PO Number, Vehicle No., Driver Name, Driver Contact, Invoice Number, Remark, and item rows are present | All are present: `PO Number` (read-only), `Vehicle No.`, `Driver Name`, `Driver Contact`, item row `ITM-20261201-0001`, per-item `Invoice Number`, and global `Remarks`; supplier is a disabled dropdown showing `Malik Interprises` | PASS | `03-vehicle-entry-form.png`, `open-form.json` |
| SG-09 | Item rows / arrived bags or quantity are present | Item-level bags/quantity controls exist | Item row shows Product `paddy`, Sub Product `paddy 30`, Unit `Kilogram (kg)`, Bags `1`, Quantity `50`, and `Collect By` with `Bags` / `Quantity (kg)`; visible `Collected Bags` and `Collected Quantity` controls exist | PASS | `03-vehicle-entry-form.png`, `open-form.json` |
| SG-10 | Bags/quantity represents quantity actually arriving, not automatically the full PO quantity | The arrival field is an editable manual field; PO quantity is shown only as reference/remaining | Visible `Collected Bags` input is blank by default, editable, placeholder `Enter Collected Bags`, `min=0`, `max=999999`; page shows `Remaining Bags: 1` and `Remaining Quantity (kg): 50`; hidden `actual_bags=1` and `actual_qty=50` hold PO reference values. The UI does not auto-fill the visible arrival field | PASS (caveat: PO has only 1 bag, so partial-arrival arithmetic was not exercised) | `03-vehicle-entry-form.png`, `open-form.json` |
| SG-11 | Inspect required fields and disabled/enabled states without submitting | Required/disabled states are visible in the form | `Vehicle No.` required, max 50; `Driver Name` required, max 100, pattern `[A-Za-z\s]+`; `Driver Contact` required, max 16, pattern `[0-9+]+`; `Remarks` required, max 500; `PO Number` and supplier are disabled; `Collected Quantity` is disabled while collection basis is `Bags`; Submit is enabled even with required fields empty | PASS | `03-vehicle-entry-form.png`, `open-form.json` |
| SG-12 | Confirm required-asterisk fields are actually enforced | Fields marked `*` should be invalid when empty | `Collected Bags` and `Invoice Number` labels show `*`, but their HTML inputs are not `required` and report valid when empty. Enforcement can only be confirmed by submitting, which was prohibited | NOT VERIFIED | `03-vehicle-entry-form.png`, `open-form.json` |
| SG-13 | Do not submit or mutate ERP data | No business record is created or changed | No click on Submit, Save, Approve, Assign, Exit, Create, or Confirm. Form action is `POST /po/saveVehicleDetails` but was not triggered. Network log shows no business mutation POST; only Cloudflare RUM and click-activity telemetry | PASS | `search.json`, `open-form.json` |
| SG-14 | Vehicle entry is visible in the Security Supervisor area (`Vehicle Items Details`) | The documented area loads and lists entries | `/po/showVehicleDetails` loads with HTTP 200, heading `Vehicle Items Details`, and 3 existing vehicle records; no console errors | PASS | `04-vehicle-items-details.png`, `items-details.json` |
| SG-15 | Target PO `PO-20261201-001` vehicle entry is visible to the Security Supervisor | A vehicle entry for the target PO should appear after entry is recorded | The target PO is absent from `Vehicle Items Details`; read-only filter returns `No results match your search query`. Creating the entry is prohibited, so the specific PO transition cannot be observed | NOT VERIFIED | `07-items-filter-target-po.png`, `filter-evidence.json` |
| SG-16 | An existing vehicle entry can be identified in `Vehicle Items Details` | Existing entries can be found and identified | Filter for `PO-20261201-002` returns exactly one matching row with driver `satyam`, vehicle `po-1201`, entry status `Approved`, and remarks `vehicle entry done by aditya security guard` | PASS | `08-items-filter-existing-po.png`, `filter-evidence.json` |
| SG-17 | Status/actions correspond to the documented workflow | Security Guard entry becomes visible; Security Supervisor approval/exit statuses are shown; Guard view is read-only | Existing record `PO-20261201-002`: created by `aditya` (Security Guard) at `01-12-2026 03:45 PM`, approved by `rohan` (Security Supervisor) at `03:48 PM`, sample status `Complete`, exit status `Not Exited`. Security Guard's View modal has only a close control; Security Supervisor sees an Exit action. This matches the documented role handoff | PASS | `04-vehicle-items-details.png`, `06-vehicle-items-view-modal.png`, `09-items-supervisor-view.png`, `rows-details.json`, `supervisor.json` |
| SG-18 | Exit control appears only after invoice generation | Green Exit control should correlate with an existing invoice | `PO-20261201-002` has invoice `inv-12001` in the Purchase Invoices Report and the Security Supervisor view shows a green `Exit` button. `PO-20261202-001` has no invoice and no Exit button. `PO-20261201-001` has no invoice and no vehicle entry | PASS | `09-items-supervisor-view.png`, `11-accountant-invoice-report.png`, `12-accountant-invoice-filter.png`, `supervisor.json`, `accountant-filter.json` |
| SG-19 | Approve Truck Entry action is available for a pending entry | Security Supervisor should be able to approve a pending vehicle entry | All existing records are already `Approved`; no pending entry exists. The Approve action for a pending entry was not observed. Creating a pending entry is prohibited | NOT VERIFIED | `supervisor.json`, `09-items-supervisor-view.png` |
| SG-20 | Sample assignment action is available for a pending sample | Security Supervisor should be able to assign a sample to the Lab Supervisor in `Vehicle Items Details` | All existing records show sample status `Complete` and approved items; no assignment control was visible on completed records. A pending sample cannot be created safely | NOT VERIFIED | `rows-details.json`, `supervisor.json` |
| SG-21 | UI/navigation defect scan | No missing menu, broken page, missing field, incorrect label, broken link, or wrong-stage button | Pages load without console errors and the menu path is navigable. Minor findings: `Showing 1 to 6 of 6 entries` is displayed while only 3 vehicle records exist (nested item rows are counted); the icon-only View button has no accessible name; menu label is `Manage Vehicles` while the guide says `Manage Vehicle` | FAIL (minor UI/navigation findings only; no workflow-blocking defect) | `04-vehicle-items-details.png`, `09-items-supervisor-view.png`, `rows-details.json` |

### Summary of step counts

| Status | Count |
|---|---:|
| PASS | 16 |
| FAIL | 1 |
| BLOCKED | 0 |
| NOT VERIFIED | 4 |
| **Total** | **21** |

---

## 5. UI / Navigation Findings

1. **Menu path is usable.** `Manage Vehicles → Manage Vehicle Entry` opens `/po/vehicle`, and `Vehicle Items Details` opens `/po/showVehicleDetails`. Both pages returned HTTP 200 and produced no console errors.
2. **Minor label variance.** The live sidebar labels the group `Manage Vehicles` (plural), while the guide says `Manage Vehicle` (singular). This did not prevent navigation.
3. **PO search result is clear.** The existing PO is displayed as a yellow PO-number link with a `View Items` action. The search result also exposes item-level details (product, bags, quantity).
4. **Vehicle-entry form is complete.** The form contains PO Number, Supplier, Vehicle No., Driver Name, Driver Contact, Image, item rows, Collect By, Collected Bags / Collected Quantity, Invoice Number, Remaining Bags / Remaining Quantity, and Remarks.
5. **Security Guard role is read-only in the View modal.** Opening the View modal for an existing record shows vehicle and item details plus a close button only. No Approve, Reject, Assign, or Exit control was exposed to the Security Guard account.
6. **Security Supervisor role shows the Exit control.** For `PO-20261201-002`, the supervisor view shows a green `Exit` button in the Exit Status column. For `PO-20261202-001`, no Exit button is shown.
7. **Entry-count anomaly.** The page displays `Showing 1 to 6 of 6 entries` while there are 3 vehicle records. The nested PO-item rows appear to be counted as entries. This is a minor UI/counting defect.
8. **Accessible-name gap.** The `View` control is an icon-only button with class `view-stock-btn`; it has no visible text, `aria-label`, or `title`. This is an accessibility/testability defect.
9. **Invoice correlation.** Purchase Invoices Report shows invoice `inv-12001` for `PO-20261201-002`; no invoice was found for `PO-20261202-001` or `PO-20261201-001`. This is consistent with the observed Exit-button visibility.

---

## 6. Validation Findings

Observed on `Create Vehicle Details` for `PO-20261201-001`:

| Field / control | Observed validation state | Notes |
|---|---|---|
| PO Number | Disabled | Correctly read-only for the selected PO |
| Supplier | Disabled dropdown | Displays `Malik Interprises` |
| Vehicle No. | Required; max 50 characters | Empty field reports `Please fill out this field.` |
| Driver Name | Required; max 100; pattern `[A-Za-z\s]+` | Empty field invalid |
| Driver Contact | Required; max 16; pattern `[0-9+]+` | Empty field invalid |
| Remarks | Required; max 500 | Empty textarea invalid |
| Collected Bags | Label shows `*`; input not HTML-required; `min=0`, `max=999999`; empty and valid | Enforcement not proven without submission |
| Collected Quantity | Disabled while Collect By = Bags | Correctly switches role with collection basis |
| Invoice Number | Label shows `*`; input not HTML-required; maxlength 50; empty and valid | Enforcement not proven without submission |
| Submit | Enabled even though required fields are empty | The form action is `POST /po/saveVehicleDetails`; it was not clicked |
| Samples Collected | Toggle defaults off; hidden value `0` | No mutation performed |

Important: The visible `Collected Bags` field is blank and editable. It is not prefilled with the full PO quantity. The PO quantity is shown as `Remaining Bags: 1` and `Remaining Quantity (kg): 50`, and hidden fields carry the PO reference values. This supports the intended actual-arrival entry behavior, but the PO has only 1 bag, so the partial-consignment case cannot be proven read-only.

---

## 7. Workflow Findings

1. **Security Guard search and form opening work for an existing PO.** `PO-20261201-001` is searchable and opens a usable `Create Vehicle Details` form.
2. **The target PO has no vehicle entry yet.** `Vehicle Items Details` returns no result for `PO-20261201-001`. Therefore, the PO-specific transition from Security Guard entry to Security Supervisor visibility cannot be verified without creating a vehicle entry.
3. **The handoff is visible on existing records.** `PO-20261201-002` was created by `aditya` (Security Guard) and approved by `rohan` (Security Supervisor). Its sample status is `Complete` and its exit status is `Not Exited`.
4. **Approval and exit are supervisor-controlled.** The Security Guard view exposes no Approve or Exit action. The Security Supervisor view exposes a green `Exit` action for an approved, invoiced, not-exited record.
5. **Exit control correlates with invoice existence.** Invoice `inv-12001` exists for `PO-20261201-002`, which has the green Exit button. No invoice exists for `PO-20261202-001`, which has no Exit button. This matches the guide's statement that Exit becomes available after invoice generation.
6. **An additional approved record exists.** `PO-20261130-001` is approved by `deepak`, exited by `rohan`, and has invoice `INV-555`.
7. **One synthetic/system record exists.** `PO-20261202-001` was created and approved by `ERP FARM`; it has no invoice and no Exit button. This appears to be synthetic/system test data rather than a workflow defect.
8. **Pending-stage actions remain unverified.** All existing records are already approved and have completed sample status, so the Approve action for a pending entry and the Assign Sample action for a pending sample could not be observed safely.
9. **Role separation matches the guide.** The Security Guard records/observes; the Security Supervisor approves and exits. No Guard-view action appeared at the wrong workflow stage.

---

## 8. Defects Found

### Defect 1 — Vehicle Items Details entry count includes nested item rows

- **Step:** SG-21 (UI/navigation defect scan)
- **Expected:** The table should report the number of vehicle entries. With 3 visible vehicle records, the summary should be `Showing 1 to 3 of 3 entries`.
- **Actual:** The page displays `Showing 1 to 6 of 6 entries` while only 3 vehicle records are visible. The nested PO-item rows appear to be counted as entries.
- **Severity:** Low
- **Reproduction:** Sign in with the Security Guard or Security Supervisor role; open `/po/showVehicleDetails`; observe the 3 PO rows and the pagination text `Showing 1 to 6 of 6 entries`.
- **Evidence:** `04-vehicle-items-details.png`, `09-items-supervisor-view.png`, `items-details.json`

### Defect 2 — Icon-only View button has no accessible name

- **Step:** SG-21 (UI/navigation defect scan)
- **Expected:** The View control should expose a text label or accessible name such as `View vehicle details`.
- **Actual:** The `view-stock-btn` button contains no visible text and has no `aria-label` or `title` attribute. Its purpose is only inferable from the icon and surrounding column.
- **Severity:** Low (accessibility/testability)
- **Reproduction:** Open `/po/showVehicleDetails`; inspect the button with class `view-stock-btn`; its text content is empty and its attributes contain only `type`, `class`, `data-bs-toggle`, `data-bs-target`, `data-stock`, and `data-srno`.
- **Evidence:** `rows-details.json`, `06-vehicle-items-view-modal.png`

### Potential Defect 3 — Required asterisk on Collected Bags / Invoice Number without HTML required

- **Step:** SG-12 (validation inspection)
- **Expected:** If a field is marked with `*` as required, the input should be non-empty and the form should reject an empty value.
- **Actual:** `Collected Bags` and `Invoice Number` labels show `*`, but the corresponding inputs are not HTML-required and report valid when empty. The Submit button is enabled with required fields empty. Server-side enforcement may still exist, but it was not verified.
- **Severity:** Low to Medium if server-side validation is also absent; unconfirmed read-only.
- **Reproduction:** Open `/po/vehicleDetails/PO-20261201-001`; inspect the `items[4][collected_bags]` and `items[4][invoice_no]` inputs; both are empty and valid, while the labels include `*`. Do not submit.
- **Evidence:** `03-vehicle-entry-form.png`, `open-form.json`

### Defect 4 — Existing Security Guard page object asserts the wrong bags field (automation defect)

- **Step:** Existing automation review (not an ERP UI step)
- **Expected:** A test that opens an existing PO and checks the arrival quantity should assert the visible `Collected Bags` field (`items[..][collected_bags]`), not the hidden full-PO reference field.
- **Actual:** `pages/manage-vehicle-entry.page.ts` lines 50–52 assert `input[name$="[actual_bags]"]` against `expectedCollectedBags`. `actual_bags` is the hidden PO ordered-bag value (1 for this PO). The scenario's `collectedBags` is also 1, so the assertion passes accidentally. For a partial delivery (for example, 1 bag arriving against a 5-bag PO), the assertion would fail even if the visible arrival field was filled correctly.
- **Severity:** Medium (automation correctness; could produce false confidence and block valid partial-arrival scenarios)
- **Reproduction:** Inspect `pages/manage-vehicle-entry.page.ts:39-53` and `tests/security-guard/vehicle-entry.security-guard.spec.ts:5-15`. Do not execute the mutation test.
- **Evidence:** Source inspection; `open-form.json` shows visible `collected_bags` empty and hidden `actual_bags=1`.

**No workflow-blocking ERP defect was found in the read-only checks.** Defects 1 and 2 are minor UI/accessibility issues. Defect 3 is unconfirmed without a mutation test. Defect 4 is an automation defect, not an ERP data defect.

---

## 9. Steps Requiring Mutation Testing

The following could not be verified safely because they require creating, submitting, approving, assigning, or otherwise changing ERP data:

1. Creating a vehicle entry for `PO-20261201-001` to verify the submit result, success feedback, and the new entry appearing in `Vehicle Items Details`.
2. Entering a partial/actual arrival quantity and verifying the system accepts the arrived bags rather than forcing the full PO quantity.
3. Testing multiple consignments against the same PO and verifying remaining bags/quantity behavior.
4. Submitting empty or invalid `Collected Bags`, `Invoice Number`, `Vehicle No.`, `Driver Name`, `Driver Contact`, or `Remarks` values to confirm server-side validation and any validation messages.
5. Verifying the `Collected Bags` vs `Quantity (kg)` collection-basis switch after entering values.
6. Assigning a sample to a Lab Supervisor from a newly created pending entry in `Vehicle Items Details`.
7. Approving a pending truck entry as the Security Supervisor and verifying the entry status changes to `Approved`.
8. Verifying the rejection path: rejecting a truck entry and confirming the truck does not appear in `Add measured weight`.
9. Verifying the full Exit transition: grey/absent Exit before invoice, green Exit after invoice, and the resulting `Exited` status.
10. Verifying role-based access and handoff for the other guide flows: RO/SRO, PRO, SO, ITO, and non-grain variants.
11. Running the existing mutation-based test `tests/security-guard/vehicle-entry.security-guard.spec.ts`, which fills and submits the vehicle-entry form. It was inspected only and was **not** executed.

A safe mutation test must use an approved non-production environment, approved test data, and a cleanup/rollback strategy.

---

## 10. Final Summary

| Metric | Result |
|---|---:|
| Total steps checked | 21 |
| PASS | 16 |
| FAIL | 1 |
| BLOCKED | 0 |
| NOT VERIFIED | 4 |

**Overall conclusion:** The read-only verification successfully confirmed that the Manage Vehicle Entry page loads, the PO search works for the existing PO `PO-20261201-001`, the vehicle-entry form opens with the expected fields, the visible arrival-bags field is blank/editable rather than auto-filled with the full PO quantity, and existing records demonstrate the documented Security Guard → Security Supervisor → Exit handoff. No ERP data was created or changed.

The main limitation is that `PO-20261201-001` has no vehicle entry in `Vehicle Items Details`, so the target PO's post-entry transition and pending-stage actions could not be verified without a mutation. The existing mutation-based Security Guard test must not be run in a read-only exercise, and its page object currently asserts the wrong bags field.

### Required final statements

1. **What was verified successfully:** Navigation to `Manage Vehicle Entry` and `Vehicle Items Details`; PO search field/button; search for existing `PO-20261201-001`; opening the existing PO; correct PO display; presence of PO Number, Vehicle No., Driver Name, Driver Contact, Invoice Number, Remarks, item rows, and arrived bags/quantity; blank/editable collected-bags field; required/disabled states; read-only Security Guard view; Security Supervisor approval/exit statuses on existing records; and the invoice-correlated green Exit control.
2. **What failed:** One minor UI/navigation consistency check (SG-21) failed due to the entry-count anomaly and the icon-only View button lacking an accessible name. There was no workflow-blocking ERP failure. A separate automation defect exists in `pages/manage-vehicle-entry.page.ts` (wrong field assertion).
3. **What could not be verified safely:** Server-side validation of empty `Collected Bags`/`Invoice Number`; the target PO's visibility in `Vehicle Items Details` after a vehicle entry; the pending-entry Approve action; the pending-sample Assign action; partial-arrival and multi-consignment behavior; rejection behavior; and the full grey-to-green Exit transition.
4. **Whether the current Security Guard automation is ready for a real mutation test:** Not yet. The mutation test is correctly separated from read-only checks, but the page object's `actual_bags` assertion is wrong for arrival-quantity verification and the suite lacks validation/partial-arrival coverage. Fix the collector assertion to target the visible `collected_bags` field, add read-only assertions for the form/status handoff, then run the mutation test only in an approved environment with rollback.
5. **Recommended next test scenarios:** Partial arrival against a multi-bag PO; multiple consignments against the same PO; required/empty/invalid field validation; collection-basis switching; sample assignment to the Lab Supervisor; pending-entry approval; rejection and its effect on `Add measured weight`; invoice-driven Exit transition; duplicate/over-quantity checks; and role-based checks for the RO/SRO, PRO, SO, ITO, and non-grain flows.

---

**Verification method note:** This report is based on live read-only navigation, page/DOM inspection, read-only table filters, and cross-role read-only status/invoice checks. No existing Playwright test or application source file was modified, and no existing mutation-based test was executed. Apart from the authentication login (needed to establish a session), no form was submitted. On the workflow pages, the only POST requests observed were Cloudflare RUM and click-activity telemetry; no business mutation endpoint was called.
