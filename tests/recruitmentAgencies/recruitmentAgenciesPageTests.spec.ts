import { test, expect } from '../fixtures';
import { RecruitmentAgenciesPage, PARTNER_SIGNUP_URL } from '../../src/pages/RecruitmentAgenciesPage';
import { VideoLightbox, blockFormSubmissions, expectSeoBasics } from '../../src/pages/components';

test.describe('Recruitment Agencies page (/recruitment-agencies/)', () => {
  test('all sections are present', async ({ page }) => {
    const ra = new RecruitmentAgenciesPage(page);
    await ra.goto();

    await ra.verifyAllWithHighlight({
      hero: ra.heroHeading,
      phone: ra.tryNow.phoneInput,
      tryNow: ra.tryNow.submitButton,
      ...ra.stats,
      platform: ra.platformHeading,
      tabs: ra.capabilityTablist,
      benefits: ra.benefitsHeading,
      ...ra.benefits,
      stories: ra.storiesHeading,
      watchMore: ra.watchMoreStoriesLink,
      corporatesCard: ra.corporatesCard,
      jobSeekersCard: ra.jobSeekersCard,
      becomePartner: ra.becomePartnerLink,
    });
    await expect(ra.capabilityTabs).toHaveCount(6);
    expect(await ra.storyVideos.count()).toBeGreaterThanOrEqual(3);
  });

  test('has SEO basics: canonical, description and Organization JSON-LD', async ({ page }) => {
    await new RecruitmentAgenciesPage(page).goto();
    await expectSeoBasics(page, '/recruitment-agencies/');
  });

  test('clicking a capability tab selects it and swaps the product screenshot', async ({ page }) => {
    const ra = new RecruitmentAgenciesPage(page);
    await ra.goto();
    await ra.capabilityTablist.scrollIntoViewIfNeeded();

    const seen = new Set<string>();
    for (const i of [1, 3, 5]) {
      await ra.capabilityTabs.nth(i).click();
      await expect(ra.capabilityTabs.nth(i)).toHaveAttribute('aria-selected', 'true');
      await expect(ra.capabilityTablist.getByRole('tab', { selected: true })).toHaveCount(1);
      const before = seen.size;
      await expect.poll(async () => { seen.add(await ra.capabilityScreenshot()); return seen.size; }).toBe(before + 1);
    }
    expect(seen.size, 'each tab shows its own screenshot').toBe(3);
  });

  test('"Get Started" and "Become a Recruitment Agency Partner" go to partner sign-up', async ({ page }) => {
    const ra = new RecruitmentAgenciesPage(page);
    await ra.goto();

    const hrefs = [
      ...(await ra.getStartedLinks.evaluateAll(as => as.map(a => a.getAttribute('href')))),
      await ra.becomePartnerLink.getAttribute('href'),
    ];
    expect(hrefs.length).toBeGreaterThanOrEqual(3);
    for (const h of hrefs) expect(h).toBe(PARTNER_SIGNUP_URL);
  });

  test('partner sign-up page is reachable', async ({ request }) => {
    const res = await request.get(PARTNER_SIGNUP_URL);
    expect(res.status()).toBeLessThan(400);
  });

  test('story video opens in the lightbox with the matching YouTube embed', async ({ page }) => {
    const ra = new RecruitmentAgenciesPage(page);
    await ra.goto();
    const href = (await ra.storyVideos.first().getAttribute('href')) ?? '';

    await ra.storyVideos.first().click();

    await expect(ra.lightbox.dialog).toBeVisible();
    await expect(ra.lightbox.iframe).toHaveAttribute('src', new RegExp(`/embed/${VideoLightbox.videoId(href)}`));
    await expect(page).toHaveURL(/\/recruitment-agencies\/$/);
    await page.keyboard.press('Escape');
    await expect(ra.lightbox.dialog).toBeHidden();
  });

  test('"Watch More Stories" opens Recruitment Agency Stories', async ({ page }) => {
    const ra = new RecruitmentAgenciesPage(page);
    await ra.goto();

    await ra.watchMoreStoriesLink.click();

    await expect(page).toHaveURL(/\/partner-stories\/$/);
  });

  test('cross-link cards go to corporates and job seekers', async ({ page }) => {
    const ra = new RecruitmentAgenciesPage(page);
    await ra.goto();

    await ra.corporatesCard.click();
    await expect(page).toHaveURL(/\/corporate\/$/);
    await page.goBack();
    await ra.jobSeekersCard.click();
    await expect(page).toHaveURL(/\/jobs\/$/);
  });

  test('Try Now with a short number shows a validation error and does not submit', async ({ page }) => {
    const writes = await blockFormSubmissions(page);
    const ra = new RecruitmentAgenciesPage(page);
    await ra.goto();

    await ra.tryNow.phoneInput.fill('9876');
    await ra.tryNow.submitButton.click();

    await expect(ra.tryNow.status).toContainText(/valid mobile number/i);
    expect(writes).toEqual([]);
  });

  test('capability tabs support arrow-key navigation', async ({ page }) => {
    // Known issue (Dec 2026): role=tablist without the WAI-ARIA arrow-key pattern.
    test.fail();
    const ra = new RecruitmentAgenciesPage(page);
    await ra.goto();

    await ra.capabilityTabs.first().click();
    await page.keyboard.press('ArrowRight');

    await expect(ra.capabilityTabs.nth(1)).toHaveAttribute('aria-selected', 'true', { timeout: 2_000 });
    await expect(ra.capabilityTabs.nth(1)).toBeFocused();
  });
});
