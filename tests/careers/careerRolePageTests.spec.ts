import { test, expect } from '../fixtures';
import { CareersPage, CareerRolePage } from '../../src/pages/CareersPage';
import { blockFormSubmissions } from '../../src/pages/components';

/**
 * Role pages carry a real job application form that goes to HR. Every test here
 * runs behind blockFormSubmissions() and only submits invalid input.
 */
test.describe('Career role page (/careers/<role>/)', () => {
  let roleHref = '';
  let roleTitle = '';

  test.beforeEach(async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    roleHref = (await careers.visibleRoleHrefs())[0];
    const card = (await careers.visibleRoleCards())[0];
    await careers.roleApplyLinks.first().click();
    await page.waitForURL(`**${roleHref}`);
    // Card text is "<Department> <Title> <Locations · Type> Apply".
    roleTitle = card;
  });

  test('role details and application form are present', async ({ page }) => {
    const role = new CareerRolePage(page);
    const title = ((await role.heading.textContent()) ?? '').replace(/\.$/, '').trim();
    expect(roleTitle).toContain(title);

    await role.verifyAllWithHighlight({
      heading: role.heading,
      applyAnchor: role.applyAnchor,
      ...role.fields,
      submit: role.submitButton,
      viewAll: role.viewAllRolesLink,
    });
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${roleHref}$`));
    await expect(page).toHaveTitle(new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  });

  test('"Apply for this position" jumps to the form', async ({ page }) => {
    const role = new CareerRolePage(page);

    await role.applyAnchor.click();

    await expect(page).toHaveURL(/#apply$/);
    await expect(role.fields.firstName).toBeInViewport();
  });

  test('submitting an empty application is blocked and focuses the first required field', async ({ page }) => {
    const writes = await blockFormSubmissions(page);
    const role = new CareerRolePage(page);

    await role.submitButton.click();

    await expect(role.fields.firstName).toBeFocused();
    const invalid = await role.invalidFieldNames();
    expect(invalid).toEqual(expect.arrayContaining(['first', 'email', 'phone', 'resumeUrl']));
    expect(invalid).not.toContain('last');
    expect(writes).toEqual([]);
    await expect(page).toHaveURL(new RegExp(`${roleHref}$`));
  });

  test('an invalid email is rejected and focused', async ({ page }) => {
    const writes = await blockFormSubmissions(page);
    const role = new CareerRolePage(page);

    await role.fields.firstName.fill('QA');
    await role.fields.email.fill('not-an-email');
    await role.submitButton.click();

    await expect(role.fields.email).toBeFocused();
    expect(await role.invalidFieldNames()).toContain('email');
    expect(writes).toEqual([]);
  });

  test('resume field only accepts a URL', async ({ page }) => {
    const role = new CareerRolePage(page);

    await role.fields.resume.fill('my resume');
    expect(await role.fields.resume.evaluate((i: HTMLInputElement) => i.checkValidity())).toBe(false);

    await role.fields.resume.fill('https://drive.google.com/file/d/qa-test');
    expect(await role.fields.resume.evaluate((i: HTMLInputElement) => i.checkValidity())).toBe(true);
  });

  test('spam honeypot field is off-screen, untabbable and empty', async ({ page }) => {
    const role = new CareerRolePage(page);
    await expect(role.honeypot).toHaveAttribute('tabindex', '-1');
    // Hidden by being pushed off-screen (left:-9999px), so a human never sees or tabs into it.
    const box = await role.honeypot.boundingBox();
    expect(box === null || box.x + box.width <= 0 || box.width <= 2).toBe(true);
    await expect(role.honeypot).toHaveValue('');
  });

  test('a visible error message tells the user what is wrong after an invalid submit', async ({ page }) => {
    // Known issue (Dec 2026): form is novalidate and only moves focus — no message is shown.
    test.fail();
    await blockFormSubmissions(page);
    const role = new CareerRolePage(page);

    await role.submitButton.click();

    await expect(role.form.getByText(/required|please (enter|fill)|invalid/i).first()).toBeVisible({ timeout: 3_000 });
  });

  test('role page has JobPosting structured data for Google Jobs', async ({ page }) => {
    // Known issue (Dec 2026): only Organization JSON-LD — roles won't show in Google Jobs.
    test.fail();
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.map(s => JSON.parse(s)['@type'])).toContain('JobPosting');
  });

  test('"View All Open Roles" returns to the roles list', async ({ page }) => {
    const role = new CareerRolePage(page);

    await role.viewAllRolesLink.click();

    await expect(page).toHaveURL(/\/careers\/#open-roles$/);
  });

  test('unknown role slug returns 404', async ({ request }) => {
    const res = await request.get('/careers/this-role-does-not-exist-qa/');
    expect(res.status()).toBe(404);
  });
});
