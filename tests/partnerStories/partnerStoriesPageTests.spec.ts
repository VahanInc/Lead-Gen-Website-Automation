import { test, expect } from '../fixtures';
import { PartnerStoriesPage } from '../../src/pages/PartnerStoriesPage';
import { PARTNER_SIGNUP_URL } from '../../src/pages/RecruitmentAgenciesPage';
import { VideoLightbox, expectSeoBasics } from '../../src/pages/components';

test.describe('Recruitment Agency Stories (/partner-stories/)', () => {
  test('hero, story videos and partner CTA are present', async ({ page }) => {
    const ps = new PartnerStoriesPage(page);
    await ps.goto();

    await ps.verifyAllWithHighlight({
      hero: ps.heroHeading,
      firstStory: ps.storyCards.first(),
      becomePartner: ps.becomePartnerLink,
    });
    expect(await ps.storyCards.count()).toBeGreaterThanOrEqual(6);
    await expect(ps.becomePartnerLink).toHaveAttribute('href', PARTNER_SIGNUP_URL);
  });

  test('has SEO basics: canonical, description and Organization JSON-LD', async ({ page }) => {
    await new PartnerStoriesPage(page).goto();
    await expectSeoBasics(page, '/partner-stories/');
  });

  test('every story has a title, a thumbnail and a unique YouTube video', async ({ page }) => {
    const ps = new PartnerStoriesPage(page);
    await ps.goto();

    const cards = await ps.storyCards.evaluateAll(as =>
      as.map(a => ({
        href: a.getAttribute('href') ?? '',
        title: a.querySelector('p')?.textContent?.trim() ?? '',
        thumb: a.querySelector('img')?.getAttribute('alt') ?? '',
      })),
    );
    for (const c of cards) {
      expect(c.title, c.href).not.toBe('');
      expect(c.thumb, c.href).toBe(c.title);
      expect(VideoLightbox.videoId(c.href), c.href).toMatch(/^[\w-]{11}$/);
    }
    expect(new Set(cards.map(c => c.href)).size).toBe(cards.length);
  });

  test('clicking a story plays it in the lightbox instead of leaving the site', async ({ page, context }) => {
    const ps = new PartnerStoriesPage(page);
    await ps.goto();
    const card = ps.storyCards.nth(1);
    const id = VideoLightbox.videoId((await card.getAttribute('href')) ?? '');

    await card.click();

    await expect(ps.lightbox.dialog).toBeVisible();
    await expect(ps.lightbox.dialog).toHaveAttribute('aria-modal', 'true');
    await expect(ps.lightbox.iframe).toHaveAttribute('src', new RegExp(`youtube-nocookie\\.com/embed/${id}\\?.*autoplay=1`));
    await expect(page).toHaveURL(/\/partner-stories\/$/);
    expect(context.pages()).toHaveLength(1);
  });

  test('Escape closes the lightbox and stops the video', async ({ page }) => {
    const ps = new PartnerStoriesPage(page);
    await ps.goto();
    await ps.storyCards.nth(1).click();
    await expect(ps.lightbox.dialog).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(ps.lightbox.dialog).toBeHidden();
    await expect(page.locator('iframe[src*="youtube"]')).toHaveCount(0);
  });

  test('the × button closes the lightbox (mouse and keyboard)', async ({ page }) => {
    const ps = new PartnerStoriesPage(page);
    await ps.goto();

    await ps.storyCards.nth(2).click();
    await expect(ps.lightbox.closeButton).toBeVisible();
    // Real mouse click at the button's position (what a user does).
    const box = (await ps.lightbox.closeButton.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(ps.lightbox.dialog).toBeHidden();

    await ps.storyCards.nth(2).click();
    await ps.lightbox.closeButton.focus();
    await page.keyboard.press('Enter');
    await expect(ps.lightbox.dialog).toBeHidden();
  });

  test('clicking the backdrop closes the lightbox', async ({ page }) => {
    const ps = new PartnerStoriesPage(page);
    await ps.goto();
    await ps.storyCards.nth(2).click();
    await expect(ps.lightbox.dialog).toBeVisible();

    await page.mouse.click(15, (page.viewportSize()?.height ?? 800) / 2);

    await expect(ps.lightbox.dialog).toBeHidden();
  });

  test('opening a different story swaps the embedded video', async ({ page }) => {
    const ps = new PartnerStoriesPage(page);
    await ps.goto();

    for (const i of [3, 5]) {
      const id = VideoLightbox.videoId((await ps.storyCards.nth(i).getAttribute('href')) ?? '');
      await ps.storyCards.nth(i).click();
      await expect(ps.lightbox.iframe).toHaveAttribute('src', new RegExp(`/embed/${id}`));
      await page.keyboard.press('Escape');
      await expect(ps.lightbox.dialog).toBeHidden();
    }
  });
});
