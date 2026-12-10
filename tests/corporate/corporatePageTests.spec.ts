import { test, expect } from '../fixtures';
import { CorporatePage } from '../../src/pages/CorporatePage';
import { blockFormSubmissions, expectSeoBasics } from '../../src/pages/components';

test.describe('Corporate page (/corporate/)', () => {
  test('all sections are present', async ({ page }) => {
    const corp = new CorporatePage(page);
    await corp.goto();

    await corp.verifyAllWithHighlight({
      hero: corp.heroHeading,
      phone: corp.tryNow.phoneInput,
      tryNow: corp.tryNow.submitButton,
      ...corp.stats,
      pillarsHeading: corp.pillarsHeading,
      ...corp.pillars,
      agentsHeading: corp.agentsHeading,
      ...corp.agents,
      caseStudies: corp.caseStudiesHeading,
      somethingElse: corp.somethingElseHeading,
      agencyPartner: corp.agencyPartnerLink,
      findJobs: corp.findJobsLink,
      talkToHiringTeam: corp.talkToHiringTeamLink,
    });
    expect(await corp.caseStudyLinks.count()).toBeGreaterThanOrEqual(3);
  });

  test('has SEO basics: canonical, description and Organization JSON-LD', async ({ page }) => {
    await new CorporatePage(page).goto();
    await expectSeoBasics(page, '/corporate/');
    await expect(page).toHaveTitle(/Blue-Collar Hiring/);
  });

  test('"Talk To Our Hiring Team" opens the contact page', async ({ page }) => {
    const corp = new CorporatePage(page);
    await corp.goto();

    await corp.talkToHiringTeamLink.click();

    await expect(page).toHaveURL(/\/contact\/$/);
  });

  test('cross-links go to the agency and job-seeker pages', async ({ page }) => {
    const corp = new CorporatePage(page);
    await corp.goto();

    await corp.agencyPartnerLink.click();
    await expect(page).toHaveURL(/\/recruitment-agencies\/$/);

    await page.goBack();
    await corp.findJobsLink.click();
    await expect(page).toHaveURL(/\/jobs\/$/);
  });

  test('case study links open case study pages', async ({ page }) => {
    const corp = new CorporatePage(page);
    await corp.goto();
    const href = (await corp.caseStudyLinks.first().getAttribute('href')) ?? '';

    await corp.caseStudyLinks.first().click();

    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('Try Now with a short number shows a validation error and does not submit', async ({ page }) => {
    const writes = await blockFormSubmissions(page);
    const corp = new CorporatePage(page);
    await corp.goto();

    await corp.tryNow.phoneInput.fill('98765');
    await corp.tryNow.submitButton.click();

    await expect(corp.tryNow.status).toContainText(/valid mobile number/i);
    expect(writes).toEqual([]);
  });

  test('Try Now phone field rejects letters', async ({ page }) => {
    const corp = new CorporatePage(page);
    await corp.goto();

    await corp.tryNow.phoneInput.pressSequentially('abc');

    await expect(corp.tryNow.phoneInput).toHaveValue('');
  });
});
