import { expect } from 'playwright/test';

const { I } = inject();

Then('I should see the text field labelled {string}', async (label: string) => {
  await I.usePlaywrightTo('check the labelled text field is visible', async ({ page }) => {
    await expect(page.getByText(label, { exact: true })).toBeVisible();
    await expect(page.getByRole('textbox', { name: label, exact: true })).toBeVisible();
  });
});

Then("the landlord's address page displays its expected content", async () => {
  await I.usePlaywrightTo('check the landlord address page content', async ({ page }) => {
    const heading = page.getByRole('heading', { level: 1, name: 'What is your landlord’s address?', exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('+ p')).toHaveText(
      'Enter the landlord’s address written on your notice proposing a new rent or tenancy agreement'
    );
    await expect(heading.locator('+ p')).toBeVisible();

    const labels = [
      'Address line 1',
      'Address line 2 (optional)',
      'Town or city',
      'County or region (optional)',
      'Postcode or area code (optional)',
      'Country',
    ];
    await expect(page.locator('form .govuk-form-group label')).toHaveText(labels);
    for (const label of labels) {
      await expect(page.getByRole('textbox', { name: label, exact: true })).toBeVisible();
    }

    const postcode = page.getByRole('textbox', { name: 'Postcode or area code (optional)', exact: true });
    await expect(postcode).toHaveAccessibleDescription('Leave blank if the address does not have one');
    await expect(page.getByText('Leave blank if the address does not have one', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save and continue', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save for later', exact: true })).toBeVisible();
  });
});

When('I reopen the saved landlord address from the dashboard', async () => {
  await I.usePlaywrightTo('reopen the saved landlord address', async ({ page }) => {
    const url = new URL(page.url());
    if (!url.pathname.endsWith('/task-list')) {
      throw new Error(`Expected the application dashboard, got ${url.pathname}`);
    }
    url.pathname = url.pathname.replace(/\/task-list$/, '/landlord-address');
    await page.goto(url.toString(), { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'What is your landlord’s address?', exact: true })).toBeVisible();
  });
});

When('I enter 101 characters in each landlord address field with a 100-character limit', async () => {
  await I.usePlaywrightTo('enter overlength address values', async ({ page }) => {
    const labels = [
      'Address line 1',
      'Address line 2 (optional)',
      'Town or city',
      'County or region (optional)',
      'Country',
    ];
    for (const label of labels) {
      const field = page.getByRole('textbox', { name: label, exact: true });
      await field.evaluate((input: Element) => input.removeAttribute('maxlength'));
      await field.fill('a'.repeat(101));
      await expect(field).toHaveValue('a'.repeat(101));
    }
  });
});
