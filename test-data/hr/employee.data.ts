import path from 'node:path';
import type {
  EmployeeBankDetails,
  EmployeeCompanyDetails,
  EmployeeDropdownValues,
  EmployeePersonalDetails,
} from '../../pages/create-employee.page';

/** Synthetic candidates for HR form validation planning. None are real identities. */
export const employeeData = {
  validCandidates: {
    name: 'Alex Sample',
    phone: '9876543210',
    email: 'alex.sample+hr@example.test',
    password: 'Synthetic!Pass123',
    city: 'Sample City',
    zipCode: '123456',
    address: '100 Example Road',
  },
  empty: '',
  invalidPhoneCandidates: ['letters', '12abc34', '+()-!?', '१२३४५६७८९०'],
  invalidEmailCandidates: ['not-an-email', 'sample.example.test', 'sample@', '@example.test'],
  boundaries: {
    name: { below: 'N'.repeat(254), at: 'N'.repeat(255), above: 'N'.repeat(256) },
    phone: { below: '1'.repeat(15), at: '1'.repeat(16), above: '1'.repeat(17) },
    email: { belowLength: 254, atLength: 255, aboveLength: 256 },
    passportCountry: { at: 'C'.repeat(255), above: 'C'.repeat(256) },
    passport: { at: 'P'.repeat(255), above: 'P'.repeat(256) },
    stateCode: { at: 'S'.repeat(10), above: 'S'.repeat(11) },
    city: { at: 'C'.repeat(255), above: 'C'.repeat(256) },
    zipCode: { at: '1'.repeat(20), above: '1'.repeat(21) },
    address: { at: 'A'.repeat(500), above: 'A'.repeat(501) },
    bankAccountHolder: { at: 'H'.repeat(255), above: 'H'.repeat(256) },
    bankAccountNumber: { at: '1'.repeat(50), above: '1'.repeat(51) },
    bankName: { at: 'B'.repeat(255), above: 'B'.repeat(256) },
    bankIdentifierCode: { at: 'X'.repeat(11), above: 'X'.repeat(12) },
    bankBranchLocation: { at: 'L'.repeat(255), above: 'L'.repeat(256) },
    taxPayerId: { at: 'T'.repeat(50), above: 'T'.repeat(51) },
  },
  dateCandidates: {
    invalid: 'not-a-date',
    future: '2099-12-31',
    beforeEighteen: '2010-01-01',
    exactlyEighteenCandidate: '2008-12-20',
  },
  numericCandidates: {
    zero: '0',
    negative: '-1',
    decimal: '1.5',
    alphabetic: 'abc',
    special: '!@#',
    positive: '1',
  },
  syntheticBank: {
    accountHolderName: 'Taylor Sample',
    accountNumber: '00012345678901234567',
    bankName: 'Example Test Bank',
    bankIdentifierCode: 'SAMP0000001',
    branchLocation: 'Synthetic Branch',
    taxPayerId: 'ABCDE1234F',
  },
} as const;

/** Build an email with the requested total length; local-part sizing is synthetic. */
export function emailAtLength(totalLength: number): string {
  const suffix = '@example.test';
  if (totalLength < suffix.length + 1) throw new Error('Requested email length is too short.');
  return `${'e'.repeat(totalLength - suffix.length)}${suffix}`;
}

export const employeeDropdowns: EmployeeDropdownValues = {
  branch: 'karnaal rice mill',
  department: 'Security',
  designation: 'Security Guard',
  reportingManager: 'rohan (Security Supervisor)',
};

export function missingEmployeeDropdownValues(
  values: EmployeeDropdownValues,
): Array<keyof EmployeeDropdownValues> {
  return (Object.entries(values) as Array<[keyof EmployeeDropdownValues, string]>)
    .filter(([, value]) => !value.trim())
    .map(([key]) => key);
}

const personalDetails: EmployeePersonalDetails = {
  name: 'Security Guard Test Employee',
  phone: '9876543210',
  dateOfBirth: '1992-04-18',
  gender: 'Female',
  email: 'securityguardtestemployee@mail.com',
  password: 'Synthetic!Pass123',
  passportCountry: 'India',
  passport: 'SyntheticPassport123',
  locationType: 'Residential',
  country: 'India',
  state: 'Uttar  Pradesh',
  stateCode: '09',
  district: 'Gautam Buddha Nagar',
  city: 'Noida',
  zipCode: '201301',
  address: '100 Example Road, Synthetic Colony',
  aadharCard: path.resolve(__dirname, 'synthetic-aadhar-card.svg'),
};

const companyDetails: EmployeeCompanyDetails = {
  employmentType: 'On-site',
  dateOfJoining: '2024-07-01',
  hoursPerDay: '8',
  daysPerWeek: '5',
  hoursPerMonth: '160',
  daysPerMonth: '22',
  annualSalary: '600000',
  fixedSalary: '500000',
  ratePerDay: '2500',
  ratePerHour: '350',
};

const bankDetails: EmployeeBankDetails = {
  accountHolderName: 'Avery Synthetic',
  accountNumber: '00012345678901234567',
  bankName: 'Example Test Bank',
  bankIdentifierCode: 'SAMP0000001',
  branchLocation: 'Synthetic Branch',
  taxPayerId: 'ABCDE1234F',
};

export const createEmployeeScenario = {
  personal: personalDetails,
  company: companyDetails,
  bank: bankDetails,
};
