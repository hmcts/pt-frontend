import type { Locator, Page } from 'playwright';

// Labels on the question pages come from src/main/assets/locales/en/application/landlord*.json.
// Summary row labels come from the HDPD Landlord details CYA acceptance criteria — the CYA page
// (check-your-answers-landlord-details) is still a placeholder, so confirm them once it is built.
export const landlordDetailsCya = {
  taskListLink: 'Landlord details including any representatives',

  urls: {
    individualOrOrganisation: 'landlord-individual-or-organisation',
    address: 'landlord-address',
    email: 'landlord-email-address',
    phone: 'landlord-phone-number',
    hasRepresentative: 'landlord-has-representative',
    representativeDetails: 'landlord-representative-details',
    representativeAddress: 'landlord-representative-address',
    representativeEmail: 'landlord-representative-email-address',
    representativePhone: 'landlord-representative-phone-number',
    checkYourAnswers: 'check-your-answers-landlord-details',
  },

  page: {
    caption: 'Landlord details',
    heading: 'Check your answers',
    guidance: 'You can review and change your answers before you submit your application.',
  },

  buttons: {
    saveAndContinue: 'Save and continue',
    saveForLater: 'Save for later',
    completeSection: 'Complete this section',
  },

  taskStatus: {
    done: 'Done',
    inProgress: 'In progress',
  },

  questions: {
    individualOrOrganisation: 'Is your landlord an individual or an organisation?',
    hasRepresentative: 'Does your landlord have a representative?',
  },

  options: {
    individual: 'Individual or private landlord',
    organisation: 'Organisation',
    yes: 'Yes',
    no: 'No',
    notSure: "I'm not sure",
  },

  labels: {
    firstName: 'What is the landlord’s first name?',
    lastName: 'What is the landlord’s last name?',
    organisationName: 'What is the organisation’s name?',
    addressLine1: 'Address line 1',
    addressLine2: 'Address line 2 (optional)',
    town: 'Town or city',
    county: 'County or region (optional)',
    postcode: 'Postcode or area code (optional)',
    country: 'Country',
    email: "What is your landlord's email address?",
    phone: "What is your landlord's phone number? (optional)",
    representativeFirstName: 'First name',
    representativeLastName: 'Last name',
    representativeCompanyName: 'Company name (optional)',
    representativeEmail: "The landlord's representative’s email address (optional)",
    representativePhone: "The landlord's representative’s contact phone number (optional)",
  },

  rows: {
    individualOrOrganisation: 'Is your landlord an individual or an organisation?',
    firstName: 'What is your landlord’s first name?',
    lastName: 'What is your landlord’s last name',
    organisationName: 'What is the organisation’s name?',
    address: 'What is your landlord’s address?',
    email: 'What is your landlord’s email address? (optional)',
    phone: 'What is your landlord’s phone number (optional)',
    hasRepresentative: 'Does your landlord have a representative?',
    representativeFirstName: 'Representative’s first name',
    representativeLastName: 'Representative’s last name',
    representativeCompanyName: 'Company name (optional)',
    representativeAddress: 'Representative’s address',
    representativeEmail: 'Representative’s email address',
    representativePhone: 'Representative’s contact phone number',
  },

  testData: {
    landlord: {
      firstName: 'Test',
      lastName: 'Landlord',
      organisationName: 'Acme Property Ltd',
      addressLine1: '10 High Street',
      town: 'London',
      country: 'United Kingdom',
      email: 'landlord@example.com',
    },
    representative: {
      firstName: 'Rep',
      lastName: 'Agent',
      companyName: 'ABC Lettings',
      addressLine1: '20 Market Road',
      addressLine2: 'Suite 4',
      town: 'Leeds',
      county: 'West Yorkshire',
      postcode: 'LS1 4AP',
      email: 'rep@example.com',
      phone: '07700900456',
    },
  },

  locators: {
    caption: (page: Page, text: string): Locator =>
      page.locator('.govuk-caption-xl, .govuk-caption-l, .govuk-caption-m').getByText(text, { exact: true }),
    summaryKeys: (page: Page): Locator => page.locator('.govuk-summary-list__key'),
    summaryRows: (page: Page): Locator => page.locator('.govuk-summary-list__row'),
    rowLink: (row: Locator, linkText: string): Locator =>
      row.getByRole('link', { name: new RegExp(`^${linkText}\\b`) }),
    textbox: (page: Page, label: string): Locator => page.getByLabel(label, { exact: true }),
    radio: (page: Page, question: string, option: string): Locator =>
      page
        .locator('fieldset')
        .filter({ has: page.locator('legend').getByText(question, { exact: true }) })
        .getByLabel(option, { exact: true }),
    button: (page: Page, name: string): Locator => page.getByRole('button', { name, exact: true }),
    taskListItem: (page: Page, sectionLink: string): Locator =>
      page
        .locator('.govuk-task-list__item, li')
        .filter({ has: page.getByRole('link', { name: sectionLink, exact: true }) })
        .last(),
  },
};
