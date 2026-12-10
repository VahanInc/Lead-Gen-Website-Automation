import { test, expect } from '../fixtures';
import { CareersPage } from '../../src/pages/CareersPage';
import { expectSeoBasics, externalLinkTargets } from '../../src/pages/components';

test.describe('Careers page (/careers/)', () => {
  test('all sections are present', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();

    await careers.verifyAllWithHighlight({
      hero: careers.heroHeading,
      viewOpenRoles: careers.viewOpenRolesLinks.first(),
      whyWeExist: careers.whyWeExistHeading,
      journey: careers.journeyHeading,
      values: careers.valuesHeading,
      openRoles: careers.openRolesHeading,
      department: careers.departmentFilter,
      roleType: careers.roleTypeFilter,
      location: careers.locationFilter,
      news: careers.newsHeading,
      investors: careers.investorsHeading,
      perks: careers.perksHeading,
      hrEmail: careers.hrEmailLink,
    });
    expect(await careers.roleApplyLinks.count()).toBeGreaterThanOrEqual(1);
    await expect(careers.slideTabs).toHaveCount(await careers.slides.count());
  });

  test('has SEO basics: canonical, description and Organization JSON-LD', async ({ page }) => {
    await new CareersPage(page).goto();
    await expectSeoBasics(page, '/careers/');
  });

  test('"View Open Roles" scrolls to the Open Roles section', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();

    await careers.viewOpenRolesLinks.first().click();

    await expect(page).toHaveURL(/#open-roles$/);
    await expect(careers.openRolesHeading).toBeInViewport();
  });

  test('every role card links to a role page that loads', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    const hrefs = await careers.visibleRoleHrefs();

    for (const href of hrefs) {
      expect(href).toMatch(/^\/careers\/[a-z0-9-]+\/$/);
      expect((await page.request.get(href)).status(), href).toBe(200);
    }
  });

  test('filter options come from the listed roles', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    const cards = (await careers.visibleRoleCards()).join(' | ');
    const options = async (sel: typeof careers.departmentFilter) =>
      (await sel.locator('option').allTextContents()).slice(1); // first option is the placeholder

    for (const dept of await options(careers.departmentFilter)) expect(cards).toContain(dept);
    for (const loc of await options(careers.locationFilter)) expect(cards).toContain(loc);
  });

  test('department filter shows only roles from that department', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    const all = await careers.visibleRoleHrefs();
    const dept = (await careers.departmentFilter.locator('option').allTextContents())[1];

    await careers.departmentFilter.selectOption(dept);

    await expect.poll(async () => (await careers.visibleRoleHrefs()).length).toBeGreaterThan(0);
    const cards = await careers.visibleRoleCards();
    for (const c of cards) expect(c.startsWith(dept)).toBe(true);
    if (all.length > 1) expect(cards.length).toBeLessThanOrEqual(all.length);
  });

  test('location filter shows only roles in that location', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    const loc = (await careers.locationFilter.locator('option').allTextContents())[1];

    await careers.locationFilter.selectOption(loc);

    await expect.poll(async () => (await careers.visibleRoleHrefs()).length).toBeGreaterThan(0);
    for (const c of await careers.visibleRoleCards()) expect(c).toContain(loc);
  });

  test('resetting filters to the placeholder shows every role again', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    const all = await careers.visibleRoleHrefs();

    await careers.departmentFilter.selectOption({ index: 1 });
    await careers.locationFilter.selectOption({ index: 1 });
    await careers.departmentFilter.selectOption({ index: 0 });
    await careers.locationFilter.selectOption({ index: 0 });

    await expect.poll(() => careers.visibleRoleHrefs()).toEqual(all);
  });

  test('a filter combination with zero matching roles shows the empty-state message', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    // Find a department × location pair with no roles.
    const depts = (await careers.departmentFilter.locator('option').allTextContents()).slice(1);
    const locs = (await careers.locationFilter.locator('option').allTextContents()).slice(1);
    let found = false;
    for (const d of depts) {
      for (const l of locs) {
        await careers.departmentFilter.selectOption(d);
        await careers.locationFilter.selectOption(l);
        if ((await careers.visibleRoleHrefs()).length === 0) { found = true; break; }
      }
      if (found) break;
    }
    test.skip(!found, 'every department × location pair has roles');

    await expect(careers.emptyRolesMessage).toBeVisible();
    await expect(careers.emptyRolesMessage).toContainText(/No roles match/i);

    await careers.departmentFilter.selectOption({ index: 0 });
    await careers.locationFilter.selectOption({ index: 0 });
    await expect(careers.emptyRolesMessage).toBeHidden();
  });

  test('founder story carousel: dot tabs switch the visible slide', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    await careers.whyWeExistHeading.scrollIntoViewIfNeeded();

    for (const i of [2, 4, 0]) {
      await careers.slideTabs.nth(i).click();
      await expect(careers.slideTabs.nth(i)).toHaveAttribute('aria-selected', 'true');
      await expect(careers.slides.nth(i)).not.toHaveAttribute('aria-hidden', 'true');
      const hidden = await careers.slides.evaluateAll(s => s.filter(x => x.getAttribute('aria-hidden') === 'true').length);
      expect(hidden).toBe((await careers.slides.count()) - 1);
    }
  });

  test('news carousel: Next/Previous move the cards and disable at the ends', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    await careers.newsHeading.scrollIntoViewIfNeeded();
    await expect(careers.previousStories).toBeDisabled();
    const start = await careers.newsCardsInView();

    await careers.nextStories.click();
    await expect.poll(() => careers.newsCardsInView()).not.toEqual(start);
    await expect(careers.previousStories).toBeEnabled();

    // The button state flips after the slide animation, so click with a short timeout until it disables.
    for (let i = 0; i < 10 && !(await careers.nextStories.isDisabled()); i++) {
      await careers.nextStories.click({ timeout: 2_000 }).catch(() => {});
      await page.waitForTimeout(400);
    }
    await expect(careers.nextStories).toBeDisabled();

    for (let i = 0; i < 10 && !(await careers.previousStories.isDisabled()); i++) {
      await careers.previousStories.click({ timeout: 2_000 }).catch(() => {});
      await page.waitForTimeout(400);
    }
    await expect(careers.previousStories).toBeDisabled();
    await expect.poll(() => careers.newsCardsInView()).toEqual(start);
  });

  test('news cards are external links that open in a new tab', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();

    expect(await careers.newsCards.count()).toBeGreaterThanOrEqual(3);
    expect(await externalLinkTargets(careers.newsCards)).toEqual([]);
  });

  test('HR email link is a mailto', async ({ page }) => {
    const careers = new CareersPage(page);
    await careers.goto();
    await expect(careers.hrEmailLink).toHaveAttribute('href', 'mailto:hr@vahan.ai');
  });
});
