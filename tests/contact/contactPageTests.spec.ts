import { test, expect } from '../fixtures';
import { ContactPage } from '../../src/pages/ContactPage';
import { blockFormSubmissions, expectSeoBasics } from '../../src/pages/components';

/**
 * Contact creates a real sales lead and is protected by Cloudflare Turnstile.
 * Every test runs behind blockFormSubmissions() and never submits valid data.
 */
test.describe('Contact page (/contact/)', () => {
  test('form fields, stats and employer logos are present', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();

    await contact.verifyAllWithHighlight({
      hero: contact.heroHeading,
      ...contact.stats,
      name: contact.nameInput,
      company: contact.companyInput,
      phone: contact.phoneInput,
      workforce: contact.workforceInput,
      increase: contact.increaseWorkforce,
      decrease: contact.decreaseWorkforce,
      industry: contact.industryTrigger,
      privacy: contact.privacyNote,
      submit: contact.submitButton,
      employers: contact.employersHeading,
    });
    await expect(contact.industryTrigger).toHaveText('Industry');
  });

  test('has SEO basics: canonical, description and Organization JSON-LD', async ({ page }) => {
    await new ContactPage(page).goto();
    await expectSeoBasics(page, '/contact/');
  });

  test('submitting the empty form shows an error and does not submit', async ({ page }) => {
    const writes = await blockFormSubmissions(page);
    const contact = new ContactPage(page);
    await contact.goto();

    await contact.submitButton.click();

    await expect(contact.errorMessage).toBeVisible();
    expect(await contact.invalidFieldNames()).toEqual(expect.arrayContaining(['employer-rep-name', 'phone-number']));
    expect(writes).toEqual([]);
    await expect(page).toHaveURL(/\/contact\/$/);
  });

  test('a short phone number is rejected', async ({ page }) => {
    const writes = await blockFormSubmissions(page);
    const contact = new ContactPage(page);
    await contact.goto();

    await contact.nameInput.fill('QA Automation');
    await contact.phoneInput.fill('12345');
    await contact.selectIndustry('Logistics');
    await contact.submitButton.click();

    await expect(contact.formError).toHaveText('Please enter a valid 10-digit mobile number.');
    expect(writes).toEqual([]);
  });

  test('industry dropdown lists the industries and stores the choice', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();

    await contact.industryTrigger.click();
    const options = (await contact.industryOptions.allTextContents()).map(s => s.trim());
    expect(options).toEqual(expect.arrayContaining(['E-commerce', 'Food Delivery', 'Quick Commerce', 'Logistics', 'Retail', 'Manufacturing', 'Other']));

    await contact.industryOptions.filter({ hasText: /^Manufacturing$/ }).click();

    await expect(contact.industryTrigger).toHaveText('Manufacturing');
    await expect(contact.industryValue).toHaveValue('Manufacturing');
    await expect(contact.industryOptions.filter({ hasText: /^Retail$/ })).toBeHidden();
  });

  test('changing the industry replaces the previous choice', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();

    await contact.selectIndustry('Retail');
    await contact.selectIndustry('Food Delivery');

    await expect(contact.industryTrigger).toHaveText('Food Delivery');
    await expect(contact.industryValue).toHaveValue('Food Delivery');
  });

  test('workforce stepper increments, decrements and never goes below 0', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();

    await contact.increaseWorkforce.click();
    await contact.increaseWorkforce.click();
    await expect(contact.workforceInput).toHaveValue('2');

    await contact.decreaseWorkforce.click();
    await expect(contact.workforceInput).toHaveValue('1');

    for (let i = 0; i < 3; i++) await contact.decreaseWorkforce.click();
    await expect(contact.workforceInput).toHaveValue('0');
  });

  test('workforce size rejects a negative number', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();

    await contact.workforceInput.fill('-5');

    expect(await contact.workforceInput.evaluate((i: HTMLInputElement) => i.checkValidity())).toBe(false);
  });

  test('spam honeypot field is off-screen, untabbable and empty', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();
    await expect(contact.honeypot).toHaveAttribute('tabindex', '-1');
    // Hidden by being pushed off-screen (left:-9999px), so a human never sees or tabs into it.
    const box = await contact.honeypot.boundingBox();
    expect(box === null || box.x + box.width <= 0 || box.width <= 2).toBe(true);
    await expect(contact.honeypot).toHaveValue('');
  });
});
