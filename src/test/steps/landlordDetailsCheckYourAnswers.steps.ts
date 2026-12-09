import type { Page } from 'playwright';
import { expect } from 'playwright/test';

import { landlordDetailsCya as cya } from '../functional/page-data/landlordDetailsCheckYourAnswers.page.data';
import { summaryAnswer } from '../functional/utils/commonLocators';

const { I } = inject();

type DataTable = { raw(): string[][] };

const firstColumn = (table: DataTable): string[] => table.raw().map(row => row[0].trim());

async function fill(page: Page, label: string, value: string): Promise<void> {
  const field = cya.locators.textbox(page, label);
  await field.fill(value);
}

async function saveAndContinueTo(page: Page, nextUrl: string): Promise<void> {
  await cya.locators.button(page, cya.buttons.saveAndContinue).click();
  await page.waitForURL(url => url.pathname.endsWith(`/${nextUrl}`));
}

// ---------- Journey helpers ----------

When('I enter the {string} landlord details up to the representative question', async (landlordType: string) => {
  const data = cya.testData.landlord;
  await I.usePlaywrightTo(`enter ${landlordType} landlord details`, async ({ page }) => {
    await page.waitForURL(url => url.pathname.endsWith(`/${cya.urls.individualOrOrganisation}`));

    if (landlordType === 'individual') {
      await cya.locators.radio(page, cya.questions.individualOrOrganisation, cya.options.individual).check();
      await fill(page, cya.labels.firstName, data.firstName);
      await fill(page, cya.labels.lastName, data.lastName);
    } else if (landlordType === 'organisation') {
      await cya.locators.radio(page, cya.questions.individualOrOrganisation, cya.options.organisation).check();
      await fill(page, cya.labels.organisationName, data.organisationName);
    } else {
      throw new Error(`Unknown landlord type "${landlordType}". Use "individual" or "organisation".`);
    }
    await saveAndContinueTo(page, cya.urls.address);

    await fill(page, cya.labels.addressLine1, data.addressLine1);
    await fill(page, cya.labels.town, data.town);
    await fill(page, cya.labels.country, data.country);
    await saveAndContinueTo(page, cya.urls.email);

    // The landlord email page is currently mandatory, although the CYA AC treats it as optional.
    await fill(page, cya.labels.email, data.email);
    await saveAndContinueTo(page, cya.urls.phone);

    await saveAndContinueTo(page, cya.urls.hasRepresentative);
  });
});

When('I enter the {string} representative details', async (scope: string) => {
  if (scope !== 'mandatory' && scope !== 'all') {
    throw new Error(`Unknown representative details scope "${scope}". Use "mandatory" or "all".`);
  }
  const data = cya.testData.representative;
  const all = scope === 'all';

  await I.usePlaywrightTo(`enter ${scope} representative details`, async ({ page }) => {
    await page.waitForURL(url => url.pathname.endsWith(`/${cya.urls.representativeDetails}`));
    await fill(page, cya.labels.representativeFirstName, data.firstName);
    await fill(page, cya.labels.representativeLastName, data.lastName);
    if (all) {
      await fill(page, cya.labels.representativeCompanyName, data.companyName);
    }
    await saveAndContinueTo(page, cya.urls.representativeAddress);

    await fill(page, cya.labels.addressLine1, data.addressLine1);
    await fill(page, cya.labels.town, data.town);
    if (all) {
      await fill(page, cya.labels.addressLine2, data.addressLine2);
      await fill(page, cya.labels.county, data.county);
      await fill(page, cya.labels.postcode, data.postcode);
    }
    await saveAndContinueTo(page, cya.urls.representativeEmail);

    if (all) {
      await fill(page, cya.labels.representativeEmail, data.email);
    }
    await saveAndContinueTo(page, cya.urls.representativePhone);

    if (all) {
      await fill(page, cya.labels.representativePhone, data.phone);
    }
    await saveAndContinueTo(page, cya.urls.checkYourAnswers);
  });
});

// ---------- Check your answers assertions ----------

Then('I should see the caption {string}', async (caption: string) => {
  await I.usePlaywrightTo('check the page caption', async ({ page }) => {
    await expect(cya.locators.caption(page, caption)).toBeVisible();
  });
});

Then('the summary list rows should be displayed in order:', async (table: DataTable) => {
  const expected = firstColumn(table);
  await I.usePlaywrightTo('check the summary list row order', async ({ page }) => {
    await expect(cya.locators.summaryKeys(page)).toHaveText(expected);
  });
});

Then('every summary list row should have a {string} link', async (linkText: string) => {
  await I.usePlaywrightTo(`check every summary row has a "${linkText}" link`, async ({ page }) => {
    const rows = cya.locators.summaryRows(page);
    const count = await rows.count();
    if (count === 0) {
      throw new Error('No summary list rows were found');
    }
    for (let index = 0; index < count; index++) {
      await expect(cya.locators.rowLink(rows.nth(index), linkText)).toBeVisible();
    }
  });
});

Then('the field {string} should display the lines:', async (field: string, table: DataTable) => {
  const expected = firstColumn(table);
  await I.usePlaywrightTo(`check the lines shown for "${field}"`, async ({ page }) => {
    const answer = summaryAnswer(page, field);
    await expect(answer).toBeVisible();
    const lines = (await answer.innerText())
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);
    expect(lines, `Lines shown for "${field}"`).toEqual(expected);
  });
});

Then('the task list section {string} should have the status {string}', async (section: string, status: string) => {
  await I.usePlaywrightTo(`check the "${section}" task status`, async ({ page }) => {
    await expect(cya.locators.taskListItem(page, section)).toContainText(status);
  });
});
