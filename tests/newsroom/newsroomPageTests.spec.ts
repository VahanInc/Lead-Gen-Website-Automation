import { test, expect } from '../fixtures';
import { NewsroomPage } from '../../src/pages/NewsroomPage';
import { expectSeoBasics, externalLinkTargets } from '../../src/pages/components';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Aug 2026" → 2026.7, "2025" → 2025.0 (year-only items sort at the start of their year). */
const toSortable = (d: string) => {
  const [a, b] = d.split(' ');
  return b ? +b + MONTHS.indexOf(a) / 12 : +a;
};

test.describe('Newsroom page (/newsroom/)', () => {
  test('all sections are present', async ({ page }) => {
    const news = new NewsroomPage(page);
    await news.goto();

    await news.verifyAllWithHighlight({
      hero: news.heroHeading,
      press: news.pressHeading,
      releases: news.releasesHeading,
      pager: news.releasesPager,
      mediaEmail: news.mediaEmailLink,
    });
    expect(await news.featuredInLogos.count()).toBeGreaterThanOrEqual(4);
    expect(await news.pressCards.count()).toBeGreaterThanOrEqual(10);
  });

  test('has SEO basics: canonical, description and Organization JSON-LD', async ({ page }) => {
    await new NewsroomPage(page).goto();
    await expectSeoBasics(page, '/newsroom/');
  });

  test('press articles open externally in a new tab', async ({ page }) => {
    const news = new NewsroomPage(page);
    await news.goto();

    const hrefs = await news.pressCards.evaluateAll(as => as.map(a => a.getAttribute('href') ?? ''));
    for (const h of hrefs) expect(h).toMatch(/^https:\/\//);
    expect(await externalLinkTargets(news.pressCards)).toEqual([]);
    expect(new Set(hrefs).size, 'no duplicate press articles').toBe(hrefs.length);
  });

  test('press articles are listed newest first', async ({ page }) => {
    const news = new NewsroomPage(page);
    await news.goto();

    const dates = (await news.pressDates()).map(toSortable);
    expect(dates.every(d => !Number.isNaN(d))).toBe(true);
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  test('press releases paginate: page 2 shows different releases, then back to page 1', async ({ page }) => {
    const news = new NewsroomPage(page);
    await news.goto();
    await news.releasesHeading.scrollIntoViewIfNeeded();
    await expect(news.currentPage).toHaveText('1');
    await expect(news.previousPage).toBeDisabled();
    const first = await news.visibleReleaseTitles();
    expect(first.length).toBeGreaterThan(0);

    await news.nextPage.click();
    await expect(news.currentPage).toHaveText('2');
    const second = await news.visibleReleaseTitles();
    expect(second.length).toBeGreaterThan(0);
    expect(second.filter(t => first.includes(t))).toEqual([]);
    await expect(news.previousPage).toBeEnabled();

    await news.releasesPager.getByRole('button', { name: 'Page 1' }).click();
    await expect(news.currentPage).toHaveText('1');
    expect(await news.visibleReleaseTitles()).toEqual(first);
  });

  test('Next is disabled on the last press-release page', async ({ page }) => {
    const news = new NewsroomPage(page);
    await news.goto();

    for (let i = 0; i < 10 && (await news.nextPage.isEnabled()); i++) await news.nextPage.click();

    await expect(news.nextPage).toBeDisabled();
    const pages = await news.releasesPager.getByRole('button', { name: /^Page \d+$/ }).count();
    await expect(news.currentPage).toHaveText(String(pages));
  });

  test('media inquiries email is a mailto', async ({ page }) => {
    const news = new NewsroomPage(page);
    await news.goto();
    await expect(news.mediaEmailLink).toHaveAttribute('href', 'mailto:info@vahan.ai');
  });
});
