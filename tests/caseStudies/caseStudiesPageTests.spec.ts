import { test, expect } from '../fixtures';
import { CaseStudiesPage, CaseStudyPage } from '../../src/pages/CaseStudiesPage';
import { expectSeoBasics } from '../../src/pages/components';

test.describe('Case Studies listing (/case-studies/)', () => {
  test('hero, stats, case study grid and CTA are present', async ({ page }) => {
    const cs = new CaseStudiesPage(page);
    await cs.goto();

    await cs.verifyAllWithHighlight({
      hero: cs.heroHeading,
      exploreAll: cs.exploreAllLink,
      ...cs.stats,
      browse: cs.browseHeading,
      getStarted: cs.getStartedLink,
    });
    expect(await cs.cards.count()).toBeGreaterThanOrEqual(3);
  });

  test('has SEO basics: canonical, description and Organization JSON-LD', async ({ page }) => {
    await new CaseStudiesPage(page).goto();
    await expectSeoBasics(page, '/case-studies/');
  });

  test('"Explore All Stories" scrolls to the case study grid', async ({ page }) => {
    const cs = new CaseStudiesPage(page);
    await cs.goto();

    await cs.exploreAllLink.click();

    await expect(page).toHaveURL(/#browse-case-studies$/);
    await expect(cs.browseHeading).toBeInViewport();
  });

  test('every card has an image, a title and a company · industry line', async ({ page }) => {
    const cs = new CaseStudiesPage(page);
    await cs.goto();

    const cards = await cs.cards.evaluateAll(as =>
      as.map(a => ({
        href: a.getAttribute('href') ?? '',
        img: [...a.querySelectorAll('img')].map(i => i.getAttribute('alt') ?? '').find(Boolean) ?? '',
        lines: [...a.querySelectorAll('p')].map(p => p.textContent?.trim() ?? ''),
      })),
    );
    for (const c of cards) {
      expect(c.href).toMatch(/^\/case-studies\/[a-z0-9-]+\/$/);
      expect(c.img, c.href).not.toBe('');
      expect(c.lines[0], c.href).not.toBe('');
      expect(c.lines[1], c.href).toMatch(new RegExp(`^${c.img} · \\S`));
    }
    expect(new Set(cards.map(c => c.href)).size).toBe(cards.length);
  });

  test('"Get Started" opens the contact page', async ({ page }) => {
    const cs = new CaseStudiesPage(page);
    await cs.goto();

    await cs.getStartedLink.click();

    await expect(page).toHaveURL(/\/contact\/$/);
  });
});

test.describe('Case study detail pages', () => {
  test('every case study page loads with its story, outcomes and related studies', async ({ page }) => {
    test.setTimeout(120_000);
    const cs = new CaseStudiesPage(page);
    await cs.goto();
    const hrefs = await cs.cardHrefs();

    for (const href of hrefs) {
      await test.step(href, async () => {
        const res = await page.goto(href, { waitUntil: 'domcontentloaded' });
        expect(res?.status()).toBe(200);
        const study = new CaseStudyPage(page);

        await expect(page.locator('h1')).toHaveCount(1);
        await expect(study.heading).toBeVisible();
        await expect(study.article).toBeVisible();
        expect(await study.articleHeadings.count()).toBeGreaterThanOrEqual(2);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${href}$`));
        await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^.{20,}$/s);

        const related = await study.relatedCards.evaluateAll(as => as.map(a => a.getAttribute('href')));
        expect(related.length).toBeGreaterThanOrEqual(1);
        expect(related, 'related list should not include the current study').not.toContain(href);
      });
    }
  });

  test('case study page shows overview, snapshot and outcome stats', async ({ page }) => {
    await page.goto('/case-studies/shahi-exports/');
    const study = new CaseStudyPage(page);

    await study.verifyAllWithHighlight({
      heading: study.heading,
      contactUs: study.contactUsLink,
      overview: study.companyOverview,
      snapshot: study.storySnapshot,
      article: study.article,
    });
    await expect(page.getByText(/reduction in time-to-hire/).first()).toBeVisible();
  });

  test('related case study card opens that case study', async ({ page }) => {
    await page.goto('/case-studies/shahi-exports/');
    const study = new CaseStudyPage(page);
    const href = (await study.relatedCards.first().getAttribute('href')) ?? '';

    await study.relatedCards.first().click();

    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test('"Contact Us" on a case study opens the contact page', async ({ page }) => {
    await page.goto('/case-studies/zomato-scale/');
    const study = new CaseStudyPage(page);

    await study.contactUsLink.click();

    await expect(page).toHaveURL(/\/contact\/$/);
  });

  test('unknown case study slug returns 404', async ({ request }) => {
    const res = await request.get('/case-studies/this-study-does-not-exist-qa/');
    expect(res.status()).toBe(404);
  });
});
