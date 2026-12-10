import { test, expect } from '../fixtures';
import { HomePage } from '../../src/pages/HomePage';
import { blockFormSubmissions, expectSeoBasics, externalLinkTargets } from '../../src/pages/components';

test.describe('Home page', () => {
  test('hero, Try Now form, stats, audience tabs, headlines and case studies are present', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.heroHeading).toHaveText(/Recruit With AI/i);
    await home.verifyAllWithHighlight({
      phoneInput: home.phoneInput,
      tryNow: home.tryNowButton,
      ...home.stats,
      audienceHeading: home.audienceHeading,
      ...home.audienceTabs,
      headlines: home.headlinesHeading,
      caseStudies: home.caseStudiesHeading,
    });
    expect(await home.caseStudyLinks.count()).toBeGreaterThanOrEqual(3);
    expect(await home.clientLogos.count()).toBeGreaterThanOrEqual(4);
  });

  test('has SEO basics: canonical, description and Organization JSON-LD', async ({ page }) => {
    await new HomePage(page).goto();
    await expectSeoBasics(page, '/');
    await expect(page).toHaveTitle(/Vahan/);
  });

  const audience = [
    ['corporates', /\/corporate\/$/],
    ['agencies', /\/recruitment-agencies\/$/],
    ['jobSeekers', /\/jobs\/$/],
  ] as const;

  for (const [tab, url] of audience) {
    test(`audience tab "${tab}" becomes active and its CTA opens ${url.source}`, async ({ page }) => {
      const home = new HomePage(page);
      await home.goto();
      // Start from a different tab so the switch is observable.
      await home.audienceTabs[tab === 'corporates' ? 'jobSeekers' : 'corporates'].click();

      await home.audienceTabs[tab].click();

      await expect(home.audienceTabs[tab].locator('..')).toHaveClass(/tab-active/);
      await expect(home.audienceCtas[tab]).toHaveCount(1);
      for (const other of audience.map(a => a[0]).filter(t => t !== tab)) {
        await expect(home.audienceCtas[other]).toHaveCount(0);
      }
      await home.audienceCtas[tab].click();
      await expect(page).toHaveURL(url);
    });
  }

  test('headline cards link to external articles in a new tab', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    expect(await home.headlineLinks.count()).toBeGreaterThanOrEqual(3);
    expect(await externalLinkTargets(home.headlineLinks)).toEqual([]);
  });

  test('every "Read the case study" link opens its case study', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    const hrefs = await home.caseStudyLinks.evaluateAll(as => as.map(a => a.getAttribute('href') ?? ''));

    for (const href of hrefs) {
      expect(href).toMatch(/^\/case-studies\/[a-z0-9-]+\/$/);
      const res = await page.request.get(href);
      expect(res.status(), href).toBe(200);
    }
    await home.caseStudyLinks.first().click();
    await expect(page).toHaveURL(new RegExp(`${hrefs[0]}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('bottom "Contact Us" CTA opens the contact page', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await home.bottomContactCta.first().click();

    await expect(page).toHaveURL(/\/contact\/$/);
  });

  test('Try Now with a short number shows a validation error and does not submit', async ({ page }) => {
    // Never send a valid number here — it triggers a real OTP / AI call.
    const writes = await blockFormSubmissions(page);
    const home = new HomePage(page);
    await home.goto();

    await home.phoneInput.fill('12345');
    await home.tryNowButton.click();

    await expect(home.formStatus).toContainText(/valid mobile number/i);
    expect(writes).toEqual([]);
  });

  test('Try Now with an empty number does not submit', async ({ page }) => {
    const writes = await blockFormSubmissions(page);
    const home = new HomePage(page);
    await home.goto();

    await home.tryNowButton.click();

    await expect(home.formStatus).toContainText(/valid mobile number/i);
    expect(writes).toEqual([]);
  });

  test('Try Now phone field rejects letters', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await home.phoneInput.pressSequentially('abc');

    await expect(home.phoneInput).toHaveValue('');
  });

  test('logo returns to home from another page', async ({ page }) => {
    await page.goto('/newsroom/');
    const home = new HomePage(page);

    await home.header.logo.click();

    await expect(page).toHaveURL(/vahan\.(ai|co)\/$/);
    await expect(home.heroHeading).toHaveText(/Recruit With AI/i);
  });
});
